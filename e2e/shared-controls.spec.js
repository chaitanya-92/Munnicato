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
 await session(page);await page.goto('/#studio');await page.getByRole('button',{name:'Open profile'}).click();await page.getByRole('menuitem',{name:'Workspace appearance'}).click();await expect(page).toHaveURL(/#settings$/);await expect(page.getByRole('switch',{name:'Show tooltips'})).toBeVisible();await expect(page.locator('.theme-palette-preview')).toHaveCount(1);
});

test('dropdown has a single moving highlight while selection remains committed only on activation',async({page})=>{
 await session(page);await page.goto('/#recordings');
 const trigger=page.getByRole('combobox',{name:'Sort recordings'});
 await trigger.click();
 const list=page.getByRole('listbox',{name:'Sort recordings'});
 const newest=list.getByRole('option',{name:'Newest'});
 const oldest=list.getByRole('option',{name:'Oldest'});
 await expect(newest).toHaveAttribute('aria-selected','true');
 await expect(list.locator('.motion-pill-active')).toHaveCount(1);
 await oldest.hover();
 await expect(oldest).toHaveAttribute('data-motion-hover','true');await expect(list.locator('.muni-dropdown-moving-hover')).toHaveCount(1);await expect(newest.locator('.motion-pill-active')).toHaveCount(1);
 await expect(newest).toHaveAttribute('aria-selected','true');
 await expect(trigger).toContainText('Newest');
 await page.keyboard.press('End');
 await expect(list.getByRole('option',{name:'Longest'})).toHaveAttribute('data-active','true');
 await page.keyboard.press('Enter');
 await expect(trigger).toContainText('Longest');
 await expect(list).toHaveCount(0);
});
test('question tabs share a moving selected indicator without hover navigation',async({page})=>{
 await session(page);await page.goto('/#questions');
 const nav=page.getByRole('navigation',{name:'Question Academy views'});
 const everyday=nav.getByRole('button',{name:'Everyday Questions'});
 const tenses=nav.getByRole('button',{name:'Question Tenses'});
 await expect(everyday.locator('.motion-pill-active')).toHaveCount(1);
 await tenses.hover();
 await expect(tenses).toHaveAttribute('data-motion-hover','true');await expect(nav.locator('.muni-tab-moving-hover')).toHaveCount(1);
 await expect(everyday).toHaveAttribute('aria-current','page');
 await tenses.click();
 await expect(nav.locator('.motion-pill-active')).toHaveCount(1);
 await expect(tenses.locator('.motion-pill-active')).toHaveCount(1);
 await expect(tenses).toHaveAttribute('aria-current','page');
});
test('reduced motion keeps dropdown selection functional',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await session(page);await page.goto('/#recordings');
 const trigger=page.getByRole('combobox',{name:'Sort recordings'});
 await trigger.click();
 await page.getByRole('option',{name:'Oldest'}).click();
 await expect(trigger).toContainText('Oldest');
});

for(const [route,label,clearLabel] of [
 ['recordings','Search recordings','Clear search'],
 ['audio-recordings','Search recordings','Clear search'],
 ['questions','Search everyday questions','Clear question search'],
 ['coach','Search coaching exercises','Clear exercise search'],
 ['vocabulary-library','Search vocabulary','Clear search'],
]) test('common search clears and restores focus on '+route,async({page})=>{
 await session(page);await page.goto('/#'+route);
 const input=page.getByRole('searchbox',{name:label});
 await input.fill('example');
 const clear=page.locator('.muni-search-field').filter({has:input}).getByRole('button',{name:clearLabel,exact:true});
 await clear.click();
 await expect(input).toHaveValue('');
 await expect(input).toBeFocused();
});
