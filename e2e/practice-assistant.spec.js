import { test, expect } from '@playwright/test';
test('mobile visitor can explore every walkthrough step and enter the workspace',async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.route('**/api/status',route=>route.fulfill({json:{connected:false,oauthConfigured:true,accessMode:'public'}}));
  await page.goto('/#welcome');
  await expect(page.getByRole('region',{name:'Munnicato overview'})).toBeVisible();
  await page.getByRole('button',{name:'Take a quick tour'}).click();
  const tour=page.getByRole('dialog',{name:'Munnicato walkthrough'});
  await expect(tour).toBeVisible();
  const titles=['Start in Daily Practice','Personalize your learning','Explore extra practice','Record yourself','Review how you speak','Study a speaker technique','Track your progress'];
  for(let i=0;i<titles.length;i++){
    await expect(tour.getByRole('heading',{name:titles[i],exact:true})).toBeVisible();
    await expect(tour.getByText('Step '+(i+1)+' of '+titles.length,{exact:false})).toBeVisible();
    if(i<titles.length-1)await tour.locator('.practice-ai-footer').getByRole('button',{name:'Next',exact:true}).click();
  }
  await tour.getByRole('button',{name:'Finish tour'}).click();
  await expect(tour).toHaveCount(0);
  await expect(page.getByRole('region',{name:'Munnicato overview'})).toBeVisible();
});
