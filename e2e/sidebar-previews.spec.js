import {test,expect} from '@playwright/test';
async function setup(page){await page.route('**/api/status',r=>r.fulfill({json:{connected:true,oauthConfigured:true,user:{id:'preview-test',name:'Tester'}}}));await page.route('**/api/settings',r=>r.fulfill({json:{}}));await page.route('**/api/recordings',r=>r.fulfill({json:[]}));await page.route('**/api/activity',r=>r.fulfill({json:{ok:true}}));}
test('one preview changes without navigating on hover',async({page})=>{
 await setup(page);await page.setViewportSize({width:1440,height:900});await page.goto('/#studio');
 const nav=page.locator('#desktop-workspace-navigation').getByRole('navigation',{name:'Main navigation'}),card=page.locator('.sidebar-feature-preview');
 await nav.getByRole('button',{name:'Voice Recorder',exact:true}).hover();await expect(card).toHaveAttribute('data-preview-for','voice');await expect(card).toContainText('Voice recording');await expect(page).toHaveURL(/#studio$/);
 await nav.getByRole('button',{name:'Vocabulary',exact:true}).hover();await expect(card).toHaveAttribute('data-preview-for','vocabulary');await expect(card).toHaveCount(1);await expect(card).toHaveCSS('pointer-events','none');
 await page.mouse.move(1000,100);await expect(card).toHaveCount(0);
 await nav.getByRole('button',{name:'Expand Vocabulary',exact:true}).click();await nav.getByRole('button',{name:'Word Combinations',exact:true}).hover();
 await expect(card).toHaveAttribute('data-preview-for','word-combinations');await expect(card).toContainText("raise a concern");
 const bounds=await card.boundingBox();expect(bounds.x+bounds.width).toBeLessThanOrEqual(1440);expect(bounds.y+bounds.height).toBeLessThanOrEqual(900);
 await nav.getByRole('button',{name:'Word Combinations',exact:true}).click();await expect(card).toHaveCount(0);await expect(page).toHaveURL(/#word-combinations$/);
});
test('tour and narrow layouts suppress previews',async({page})=>{
 await setup(page);await page.setViewportSize({width:1440,height:900});await page.goto('/#studio');
 await page.locator('#desktop-workspace-navigation').getByRole('button',{name:'Voice Recorder',exact:true}).hover();await expect(page.locator('.sidebar-feature-preview')).toBeVisible();
 await page.getByRole('button',{name:'Open profile'}).click();await page.getByRole('menuitem',{name:'User guide & walkthrough'}).click();await expect(page.locator('.sidebar-feature-preview')).not.toBeVisible();
 await page.getByRole('button',{name:'Skip tour'}).click();await page.setViewportSize({width:390,height:844});await expect(page.locator('.sidebar-feature-preview')).not.toBeVisible();
});
