import {test,expect} from '@playwright/test';
test('search opens a nested learning module and preserves it across reload',async({page})=>{
 await page.setViewportSize({width:1440,height:900});
 await page.route('**/api/status',r=>r.fulfill({json:{connected:true,oauthConfigured:true,user:{id:'nav-test',name:'Tester'}}}));
 await page.route('**/api/settings',r=>r.fulfill({json:{}}));await page.route('**/api/activity',r=>r.fulfill({json:{ok:true}}));await page.route('**/api/recordings',r=>r.fulfill({json:[]}));
 await page.route('**/api/daily-practice/**',r=>r.fulfill({json:{goals:{phrases:5},progress:{phrases:[],words:[]}}}));
 await page.goto('/#vocabulary');
 const nav=page.getByRole('navigation',{name:'Main navigation'});
 await page.getByRole('searchbox',{name:'Search navigation'}).fill('exactly');
 await nav.getByRole('button',{name:'Quick Responses & Reactions',exact:true}).click();
 await expect(page).toHaveURL(/#conversation-responses$/);
 await expect(page.getByRole('combobox',{name:'Expression section'})).toContainText('Quick responses');
 await page.reload();await expect(page.getByRole('combobox',{name:'Expression section'})).toContainText('Quick responses');
 await page.getByRole('button',{name:'Response practice',exact:true}).last().click();
 await expect(page).toHaveURL(/#conversation-quiz$/);
 await page.goBack();await expect(page.getByRole('combobox',{name:'Expression section'})).toContainText('Quick responses');
});
