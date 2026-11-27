import {test,expect} from '@playwright/test';
test('refresh waits for verified session without flashing sign-in',async({page})=>{
 let release;const wait=new Promise(resolve=>{release=resolve;});
 await page.route('**/api/status',async r=>{await wait;return r.fulfill({json:{connected:true,oauthConfigured:true,user:{id:'session-test',name:'Tester'}}});});
 await page.route('**/api/settings',r=>r.fulfill({json:{}}));
 await page.route('**/api/activity',r=>r.fulfill({json:{ok:true}}));
 await page.route('**/api/daily-practice/**',r=>r.fulfill({json:{goals:{grammar:5},progress:{grammarAnswers:{}}}}));
 await page.goto('/#grammar',{waitUntil:'domcontentloaded'});
 try{await expect(page.getByText('Preparing your workspace',{exact:true})).toBeVisible();await expect(page.getByText('INVITE-ONLY WORKSPACE',{exact:true})).toHaveCount(0);await expect(page.getByRole('heading',{name:'Daily Grammar',exact:true})).toHaveCount(0);}finally{release();}
 await expect(page.getByRole('heading',{name:'Daily Grammar',exact:true})).toBeVisible();
 await expect(page).toHaveURL(/#grammar$/);
});
