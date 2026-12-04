import {test,expect} from '@playwright/test';
async function session(page, records=[]) {
  await page.route('**/api/status',route=>route.fulfill({json:{connected:true,oauthConfigured:true,user:{id:'premium',name:'Premium Tester'}}}));
  await page.route('**/api/settings',route=>route.fulfill({json:{enabled:false}}));
  await page.route('**/api/recordings',route=>route.fulfill({json:records}));
  await page.route('**/api/daily-learning/*',route=>route.fulfill({json:{practicedWords:[],questionPracticed:false}}));
}
test('settings categories and isolated preview do not enable reminders',async({page})=>{
  await session(page);await page.goto('/#settings');await page.getByRole('button',{name:'Show sample pop-up'}).click();await expect(page.getByRole('region',{name:'Learning Companion sample'})).toBeVisible();await expect(page.locator('.learning-nudge-overlay')).toHaveCount(0);await page.getByRole('button',{name:'Learning content',exact:true}).click();await expect(page.getByRole('switch',{name:'Vocabulary words'})).toBeVisible();await expect(page.getByRole('combobox',{name:'Popup frequency'})).toHaveCount(0);
});
test('empty insights displays baseline without synthetic graph',async({page})=>{
  await session(page);await page.goto('/#insights');await expect(page.getByRole('button',{name:'Record first baseline'})).toBeVisible();await expect(page.locator('.insight-chart-area svg')).toHaveCount(0);
});
test('speaking topic suggestions are controllable in Studio',async({page})=>{
 await session(page);await page.goto('/#studio');const topic=page.getByRole('region',{name:'Speaking topic'});await topic.getByRole('button',{name:'Suggest topic',exact:true}).click();const first=await topic.locator('p').innerText();await topic.getByRole('button',{name:'New topic',exact:true}).click();await expect(topic.locator('p')).not.toHaveText(first);await topic.getByRole('button',{name:'Clear speaking topic'}).click();await expect(topic.getByRole('button',{name:'Suggest topic',exact:true})).toBeEnabled();await expect(page.getByRole('button',{name:'Start recording',exact:true})).toBeDisabled();
});
