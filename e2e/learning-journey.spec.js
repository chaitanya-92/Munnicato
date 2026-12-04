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
 await page.getByRole('button',{name:'A. help',exact:true}).click();await expect(page.getByRole('button',{name:'Continue to goals'})).toBeEnabled();await page.getByRole('button',{name:'Continue to goals'}).click();await expect(page.getByRole('button',{name:'Create plan & start Day 1'})).toBeEnabled();
 await page.route('**/api/journey/academy/body',r=>r.fulfill({json:{items:[{id:'body-posture',title:'Comfortable posture',band:0,instruction:'Sit comfortably.',action:'Practice an introduction.',review:'What changed?'}],profile:null,progress:{}}}));
 await page.goto('/#body-language');await expect(page.getByRole('heading',{name:'Body Language Studio'})).toBeVisible();await page.getByRole('button',{name:'Start guided practice'}).click();await expect(page.getByRole('button',{name:'Record this practice'})).toBeVisible();
 await page.route('**/api/journey/academy/presentation',r=>r.fulfill({json:{items:[{id:'present-opening',title:'Clear opening',band:0,instruction:'Explain your topic.',action:'Rehearse a talk.',review:'Was it clear?'}],profile:null,progress:{}}}));
 await page.goto('/#presentations');await expect(page.getByRole('heading',{name:'Presentation Skills',exact:true})).toBeVisible();await page.getByRole('button',{name:'Start guided practice'}).click();await expect(page.getByRole('textbox',{name:'Opening and audience'})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);
});

for(const size of [{width:1440,height:720},{width:1280,height:800},{width:390,height:844}]){
 test('journey viewport keeps all plan sections reachable at '+size.width+'x'+size.height,async({page})=>{
  await setup(page);await page.setViewportSize(size);await page.emulateMedia({reducedMotion:'reduce'});
  const profile={level:'B1',communication:'developing',goal:'general',goals:['general'],focus:'language',focuses:['language'],minutes:60,timezone:'Asia/Kolkata'};
  const day={number:1,week:1,cycle:1,theme:'The power of listening',bandLabel:'Intermediate',level:'B1',curriculumVersion:2,minutes:{vocabulary:8,expressions:7,grammar:7,questions:6,articulation:7,listening:6,guided:8,record:6,review:5},progress:{}};
  await page.route('**/api/journey',r=>r.fulfill({json:{profile,day,canAdvance:false}}));
  await page.route('**/api/journey/history',r=>r.fulfill({json:{days:Array.from({length:12},(_,i)=>({number:i+1,theme:'Practice '+(i+1),completedAt:'2026-11-01',grammarFirstCorrect:true,listeningFirstCorrect:null}))}}));
  await page.goto('/#journey');
  const grid=page.locator('.journey-plan-grid');await expect(grid).toBeVisible();
  await expect(grid.locator(':scope > .journey-panel')).toHaveCount(3);
  await expect(grid.getByRole('heading',{name:'Your training preferences'})).toBeVisible();
  const shell=page.locator('.workspace-shell');
  expect(await shell.evaluate(el=>Math.abs(el.getBoundingClientRect().height-window.innerHeight))).toBeLessThanOrEqual(2);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  if(size.width>=1000){
   const bounds=await grid.evaluate(el=>{const main=document.getElementById('home').getBoundingClientRect();return Array.from(el.children).map(c=>{const r=c.getBoundingClientRect();return {inside:r.bottom<=main.bottom+1&&r.top>=main.top-1};});});
   expect(bounds.every(x=>x.inside)).toBe(true);
  }
  await grid.getByRole('button',{name:'View recent training days'}).click();
  await expect(grid.getByText('Day 12 · Practice 12')).toBeAttached();
  await grid.getByText('Day 12 · Practice 12').scrollIntoViewIfNeeded();
  await expect(grid.getByText('Day 12 · Practice 12')).toBeInViewport();
  await grid.getByRole('button',{name:"Open today's practice"}).scrollIntoViewIfNeeded();
  await expect(grid.getByRole('button',{name:"Open today's practice"})).toBeInViewport();
  await grid.getByRole('button',{name:"Open today's practice"}).click();
  await expect(page).toHaveURL(/#daily-plan$/);
 });
}
