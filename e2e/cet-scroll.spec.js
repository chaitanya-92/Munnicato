import {test,expect} from '@playwright/test';
async function mockAccount(page){
 await page.route('**/api/status',r=>r.fulfill({json:{connected:true,oauthConfigured:true,user:{id:'cet-scroll-qa',name:'QA'}}}));
 await page.route('**/api/settings',r=>r.fulfill({json:{}}));
 await page.route('**/api/activity',r=>r.fulfill({json:{ok:true}}));
 await page.route('**/api/recordings',r=>r.fulfill({json:[]}));
 await page.route('**/api/playground/me',r=>r.fulfill({json:{stats:{gamesPlayed:0},history:[],recent:[]}}));
 await page.route('**/api/playground/heartbeat',r=>r.fulfill({json:{credited:0}}));
}
test('CET category can scroll to challenge and source controls in the core web app',async({page})=>{
 await page.setViewportSize({width:1440,height:800});await mockAccount(page);await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('/#cet-vocabulary');
 const body=page.locator('#home');await expect(body).toBeVisible();
 await expect.poll(()=>body.evaluate(el=>el.scrollHeight-el.clientHeight)).toBeGreaterThan(100);
 await body.hover();await page.mouse.wheel(0,600);
 await expect.poll(()=>body.evaluate(el=>el.scrollTop)).toBeGreaterThan(0);
 await body.focus();await page.keyboard.press('End');
 await expect(page.getByRole('button',{name:'Import permitted PYQs privately'})).toBeInViewport();
 await expect(page.locator('.workspace-topbar')).toBeInViewport();
 expect(await page.evaluate(()=>window.scrollY)).toBe(0);
});
test('CET mobile layout reaches lower controls without horizontal overflow',async({page})=>{
 await page.setViewportSize({width:390,height:844});await mockAccount(page);await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('/#cet-vocabulary');
 const button=page.getByRole('button',{name:'Import permitted PYQs privately'});await expect(button).toBeVisible();
 await button.scrollIntoViewIfNeeded();await expect(button).toBeInViewport();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(391);
});

for(const width of [390,1024,1440]){
 test('shared workspace scroll reaches every game dashboard and navigation at '+width,async({page})=>{
  await mockAccount(page);await page.setViewportSize({width,height:650});await page.emulateMedia({reducedMotion:'reduce'});
  for(const route of ['playground','cet-arcade','cet-grammar','cet-sentence-correction','cet-vocabulary','cet-para-jumbles','cet-fill-in-the-blanks','rc-master']){
   await page.goto('/#'+route);await expect(page.locator('.pg-page')).toBeVisible();
   const content=page.locator('#home');await expect.poll(()=>content.evaluate(el=>el.scrollHeight-el.clientHeight)).toBeGreaterThan(20);
   await content.hover();await page.mouse.wheel(0,600);await expect.poll(()=>content.evaluate(el=>el.scrollTop)).toBeGreaterThan(0);
   await content.focus();await page.keyboard.press('End');await expect.poll(()=>content.evaluate(el=>Math.abs(el.scrollHeight-el.clientHeight-el.scrollTop))).toBeLessThan(4);
   await expect(page.locator('.workspace-topbar')).toBeInViewport();expect(await page.evaluate(()=>window.scrollY)).toBe(0);
  }
  if(width>=1024){const nav=page.locator('.sidebar-desktop .sidebar-tree-navigation');await nav.hover();await page.mouse.wheel(0,700);await expect.poll(()=>nav.evaluate(el=>el.scrollTop)).toBeGreaterThan(0);}
 });
}
