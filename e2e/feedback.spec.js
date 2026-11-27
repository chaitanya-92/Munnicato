import {test,expect} from '@playwright/test';
test('feedback uses shared dropdowns and saves a report',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.route('**/api/status',r=>r.fulfill({json:{connected:true,oauthConfigured:true,user:{id:'feedback-test',name:'Tester'}}}));
 await page.route('**/api/settings',r=>r.fulfill({json:{}}));
 await page.route('**/api/recordings',r=>r.fulfill({json:[]}));
 await page.route('**/api/activity',r=>r.fulfill({json:{ok:true}}));
 let entries=[];
 await page.route('**/api/feedback',r=>{
  if(r.request().method()==='POST'){const data=r.request().postDataJSON();expect(data.category).toBe('bug');expect(data.area).toBe('studio');const entry={...data,id:'test',status:'new',createdAt:new Date().toISOString()};entries=[entry];return r.fulfill({json:{entry}});}
  return r.fulfill({json:{entries}});
 });
 await page.goto('/#feedback');
 const type=page.getByRole('combobox',{name:'Feedback type'});
 await type.click();await expect(page.getByRole('listbox',{name:'Feedback type'})).toBeVisible();
 await page.getByRole('option',{name:'Bug report'}).click();
 await page.getByRole('combobox',{name:'Product area'}).click();
 await page.getByRole('option',{name:'Video Studio'}).click();
 await page.getByRole('textbox',{name:'Title',exact:true}).fill('Camera issue');
 await page.getByRole('textbox',{name:'Your feedback',exact:true}).fill('The camera preview freezes.');
 await page.getByRole('button',{name:'4 out of 5 stars'}).click();
 await page.getByRole('button',{name:'Submit feedback'}).click();
 await expect(page.getByText('Thank you! Your feedback has been received.')).toBeVisible();
 await expect(page.getByText('Camera issue',{exact:true})).toBeVisible();
 await expect(page.locator('body').evaluate(el=>el.scrollWidth<=innerWidth+1)).toBe(true);
});
