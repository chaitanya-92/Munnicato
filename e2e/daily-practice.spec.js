import { test, expect } from '@playwright/test';
test('daily practice shows full libraries, counts qualifying videos and saves personalized goals', async ({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.route('**/api/status',route=>route.fulfill({json:{connected:true,oauthConfigured:true,user:{id:'daily-test',name:'Daily tester'}}}));
  await page.route('**/api/settings',route=>route.fulfill({json:{}}));
  await page.route('**/api/recordings',route=>route.fulfill({json:[{id:'a',kind:'video',duration:300,createdAt:new Date().toISOString()},{id:'b',kind:'audio',duration:300,createdAt:new Date().toISOString()}]}));
  let goals={videos:4,questions:10,words:10,phrases:5,mouthMinutes:10,grammar:5};
  let progress={questions:[],words:[],phrases:[],mouthMinutes:0};
  await page.route('**/api/daily-practice/**',async route=>{
    const method=route.request().method();
    if(method==='PUT'){goals=route.request().postDataJSON();return route.fulfill({json:{goals}});}
    if(method==='PATCH'){const {kind,id,done,minutes}=route.request().postDataJSON();if(kind==='mouth')progress.mouthMinutes=minutes;else progress[kind]=done?[...new Set([...progress[kind],id])]:progress[kind].filter(x=>x!==id);return route.fulfill({json:{progress}});}
    return route.fulfill({json:{goals,progress}});
  });
  await page.goto('/#daily-extras');
  const count=label=>page.locator('.daily-progress-card').filter({hasText:label}).locator('.muni-workspace-count strong');
  await expect(page.getByRole('heading',{name:'Extra Practice',exact:true})).toBeVisible();
  await expect(count('Five-minute videos')).toHaveText('1 / 4');
  await page.getByRole('button',{name:/Start vocabulary/}).click();
  await expect(page.getByRole('button',{name:/Mark learned/})).toHaveCount(10);
  await page.getByRole('button',{name:/Mark learned/}).first().click();
  await expect(count('Vocabulary')).toHaveText('1 / 10');
  await page.getByRole('button',{name:'Customize goals'}).click();
  await page.getByLabel('Words to learn').fill('15');
  await page.getByRole('button',{name:'Save goals'}).click();
  await expect(count('Vocabulary')).toHaveText('1 / 15');
  await page.getByRole('button',{name:'Full library'}).click();
  await page.getByRole('textbox',{name:'Search vocabulary'}).fill('communication');
  await expect(page.getByRole('heading',{name:'communication',exact:true})).toBeVisible();
  expect(await page.locator('body').evaluate(el=>el.scrollWidth<=window.innerWidth+1)).toBe(true);
});
