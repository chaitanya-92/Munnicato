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
 const body=page.getByRole('region',{name:'CET practice content'});await expect(body).toBeVisible();
 await expect.poll(()=>body.evaluate(el=>el.scrollHeight-el.clientHeight)).toBeGreaterThan(100);
 await body.hover();await page.mouse.wheel(0,600);
 await expect.poll(()=>body.evaluate(el=>el.scrollTop)).toBeGreaterThan(0);
 await body.focus();await page.keyboard.press('End');
 await expect(page.getByRole('button',{name:'Import permitted PYQs privately'})).toBeInViewport();
 await expect(page.getByRole('heading',{name:'CET English Arcade',exact:true})).toBeInViewport();
});
test('CET mobile layout reaches lower controls without horizontal overflow',async({page})=>{
 await page.setViewportSize({width:390,height:844});await mockAccount(page);await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('/#cet-vocabulary');
 const button=page.getByRole('button',{name:'Import permitted PYQs privately'});await expect(button).toBeVisible();
 await button.scrollIntoViewIfNeeded();await expect(button).toBeInViewport();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(391);
});
