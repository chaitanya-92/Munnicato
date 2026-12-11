import {test,expect} from '@playwright/test';
test('voice and video studios offer vocal capture profiles',async({page})=>{
 await page.route('**/api/status',r=>r.fulfill({json:{connected:true,oauthConfigured:true,user:{id:'vocal-qa',name:'Vocal QA'}}}));
 await page.route('**/api/settings',r=>r.fulfill({json:{}}));await page.route('**/api/recordings',r=>r.fulfill({json:[]}));
 await page.goto('/#voice');
 await expect(page.getByRole('heading',{name:'Voice Recorder',exact:true})).toBeVisible();
 await page.getByText('Audio quality · Clear speech',{exact:true}).click();
 await page.getByRole('combobox',{name:'Recording mode',exact:true}).click();
 await page.getByRole('option',{name:'Clean vocals',exact:true}).click();
 await expect(page.getByText('Audio quality · Clean vocals',{exact:true})).toBeVisible();
 await page.goto('/#studio');await expect(page.getByRole('heading',{name:'Video Recorder',exact:true})).toBeVisible();
 await page.getByText('Audio quality · Clear speech',{exact:true}).click();
 await page.getByRole('combobox',{name:'Recording mode',exact:true}).click();await page.getByRole('option',{name:'Natural vocals',exact:true}).click();
 await expect(page.getByText('Audio quality · Natural vocals',{exact:true})).toBeVisible();
});
