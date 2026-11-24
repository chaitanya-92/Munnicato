import {test,expect} from '@playwright/test';
async function session(page){
 await page.route('**/api/status',route=>route.fulfill({json:{connected:true,oauthConfigured:true,user:{id:'control-test',name:'UI Tester'}}}));
 await page.route('**/api/settings',route=>route.fulfill({json:{enabled:false,words:true,phrases:true,questions:true,intervalSeconds:45,displaySeconds:12,presentation:'card',pauseDuringRecording:true}}));
 await page.route('**/api/recordings',route=>route.fulfill({json:[]}));
 await page.route('**/api/daily-learning/*',route=>route.fulfill({json:{practicedWords:[],questionPracticed:false}}));
 await page.route('**/api/question-academy**',route=>route.fulfill({json:{questions:[],progress:{}}}));
}
for(const width of [360,768,1440])test('recording filters stay visible and keyboard-operable at '+width,async({page})=>{
 await page.setViewportSize({width,height:800});await session(page);await page.goto('/#recordings');
 const sort=page.getByRole('combobox',{name:'Sort recordings'});await sort.focus();await page.keyboard.press('ArrowDown');
 const list=page.getByRole('listbox',{name:'Sort recordings'});await expect(list).toBeVisible();
 const box=await list.boundingBox();expect(box.x).toBeGreaterThanOrEqual(0);expect(box.x+box.width).toBeLessThanOrEqual(width+1);expect(box.y+box.height).toBeLessThanOrEqual(801);
 await page.keyboard.press('End');await page.keyboard.press('Enter');await expect(sort).toContainText('Longest');await expect(list).toHaveCount(0);await expect(sort).toBeFocused();
 await page.getByRole('combobox',{name:'Filter by feedback'}).click();await page.keyboard.press('Escape');await expect(page.locator('.muni-popover')).toHaveCount(0);
 await page.getByRole('button',{name:'Reset filters'}).click();await expect(sort).toContainText('Newest');
});
test('everyday questions are directly visible, filterable and launch a real practice choice',async({page})=>{
 await session(page);await page.goto('/#questions');await expect(page.getByText('What do you think about this?',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Question Tenses',exact:true}).click();await expect(page.getByRole('heading',{name:'What have you been doing?',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Everyday Questions',exact:true}).click();await page.getByRole('searchbox',{name:'Search everyday questions'}).fill('responsible');await expect(page.getByText('Who is responsible for this?',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Practise: Who is responsible for this?'}).click();const dialog=page.getByRole('dialog',{name:'Choose recording format'});await expect(dialog).toBeVisible();await expect(dialog).toContainText('Who is responsible for this?');await dialog.getByRole('button',{name:'Cancel'}).click();await expect(dialog).toHaveCount(0);
});
test('profile appearance shortcut opens the correct category',async({page})=>{
 await session(page);await page.goto('/#studio');await page.getByRole('button',{name:'Open profile'}).click();await page.getByRole('menuitem',{name:'Theme and appearance'}).click();await expect(page).toHaveURL(/#settings$/);await expect(page.getByRole('radio',{name:'Dark theme'})).toBeVisible();
});
