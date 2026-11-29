import {test,expect} from '@playwright/test';
async function setup(page){
 await page.route('**/api/status',r=>r.fulfill({json:{connected:true,oauthConfigured:true,user:{id:'journey-test',name:'Learner'}}}));
 await page.route('**/api/settings',r=>r.fulfill({json:{}}));await page.route('**/api/activity',r=>r.fulfill({json:{ok:true}}));await page.route('**/api/recordings',r=>r.fulfill({json:[]}));
}
test('new journey offers self-placement and assessment; standalone academies have drills',async({page})=>{
 await setup(page);await page.setViewportSize({width:390,height:844});
 await page.route('**/api/journey',r=>r.fulfill({json:{profile:null,day:null}}));
 await page.route('**/api/journey/placement',r=>r.fulfill({json:{questions:[{id:'q1',question:'Choose a word',options:['help','go','stay']}]}}));
 await page.goto('/#journey');await expect(page.getByRole('heading',{name:'My Learning Journey'})).toBeVisible();
 await page.getByRole('button',{name:'Start placement screening'}).click();await expect(page.getByText('Choose a word',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'A. help',exact:true}).click();await expect(page.getByRole('button',{name:'Begin Day 1'})).toBeEnabled();
 await page.route('**/api/journey/academy/body',r=>r.fulfill({json:{items:[{id:'body-posture',title:'Comfortable posture',band:0,instruction:'Sit comfortably.',action:'Practice an introduction.',review:'What changed?'}],profile:null,progress:{}}}));
 await page.goto('/#body-language');await expect(page.getByRole('heading',{name:'Body Language Studio'})).toBeVisible();await expect(page.getByRole('button',{name:'Record this practice'})).toBeVisible();
 await page.route('**/api/journey/academy/presentation',r=>r.fulfill({json:{items:[{id:'present-opening',title:'Clear opening',band:0,instruction:'Explain your topic.',action:'Rehearse a talk.',review:'Was it clear?'}],profile:null,progress:{}}}));
 await page.goto('/#presentations');await expect(page.getByRole('heading',{name:'Presentation Skills',exact:true})).toBeVisible();await expect(page.getByRole('textbox',{name:'Opening and audience'})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);
});
