import {test,expect} from '@playwright/test';

test.beforeEach(async({page})=>{
 await page.setViewportSize({width:1440,height:900});
 await page.route('**/api/status',route=>route.fulfill({json:{connected:true,oauthConfigured:true,user:{id:'motion-test',name:'Motion Test',email:'motion@example.invalid'}}}));
 await page.route('**/api/recordings',route=>route.fulfill({json:[]}));
 await page.route('**/api/settings',route=>route.fulfill({json:{enabled:false}}));
 await page.route('**/api/daily-practice/**',route=>route.fulfill({json:{goals:{videos:4,questions:10,words:10,phrases:5,mouthMinutes:10,grammar:5},progress:{words:[],phrases:[],questions:[],grammarAnswers:{},mouthMinutes:0,trainingStages:[]}}}));
});

test('vocabulary tabs share one moving hover and preserve selection',async({page})=>{
 await page.goto('/#vocabulary');
 const group=page.getByRole('group',{name:'Vocabulary view'});
 const today=group.getByRole('button',{name:"Today's words"});
 const library=group.getByRole('button',{name:/Full library/});
 await expect(today).toHaveAttribute('aria-pressed','true');
 await library.hover();
 await expect(group.locator('.muni-tab-moving-hover')).toHaveCount(1);
 await expect(library).toHaveAttribute('data-motion-hover','true');
 await library.click();
 await expect(library).toHaveAttribute('aria-pressed','true');
 await expect(group.locator('.motion-pill-active')).toHaveCount(1);
});

test('grammar dropdown retains keyboard selection and shared hover surface',async({page})=>{
 await page.goto('/#grammar-mistakes');
 const trigger=page.getByRole('combobox',{name:'Grammar category'});
 await trigger.click();
 const list=page.getByRole('listbox',{name:'Grammar category'});
 await expect(list).toBeVisible();
 await expect(list.locator('.muni-dropdown-moving-hover')).toHaveCount(1);
 await trigger.press('ArrowDown');
 await expect(list.locator('[data-motion-hover=true]')).toHaveCount(1);
 await trigger.press('Enter');
 await expect(list).toHaveCount(0);
});

for(const reduced of [false,true])test('nested conversation tabs retain one active route per row and clear hover after click: '+reduced,async({page})=>{
 if(reduced)await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('/#conversation-toolkit');
 const outer=page.getByRole('group',{name:'Vocabulary view',exact:true});
 const inner=page.getByRole('group',{name:'Conversation Toolkit view',exact:true});
 const active=()=>inner.locator('button[aria-pressed=true]');
 await expect(outer.getByRole('button',{name:'Conversation Toolkit',exact:true})).toHaveAttribute('aria-pressed','true');
 await expect(active()).toHaveText("Today's phrases");
 const alternatives=inner.getByRole('button',{name:'Phrase alternatives',exact:true});
 await alternatives.hover();
 await expect(alternatives).toHaveAttribute('data-motion-hover','true');
 await expect(active()).toHaveText("Today's phrases");
 await alternatives.click();
 await expect(page).toHaveURL(/#conversation-alternatives$/);
 await expect(active()).toHaveText('Phrase alternatives');
 await expect(inner.locator('.motion-pill-active')).toHaveCount(1);
 await expect(inner.locator('[data-motion-hover=true]')).toHaveCount(0);
 await expect(inner.locator('.muni-tab-moving-hover')).toHaveCSS('opacity','0');
 await inner.getByRole('button',{name:'Response practice',exact:true}).click();
 await expect(page).toHaveURL(/#conversation-quiz$/);
 await expect(page.getByText('Quick response practice',{exact:true})).toBeVisible();
 await inner.getByRole('button',{name:'Full expression library',exact:true}).click();
 await expect(page).toHaveURL(/#conversation-library$/);
 await expect(active()).toHaveText('Full expression library');
 await page.goBack();
 await expect(active()).toHaveText('Response practice');
 await expect(outer.locator('.motion-pill-active')).toHaveCount(1);
 await inner.getByRole('button',{name:"Today's phrases",exact:true}).focus();
 await expect(inner.locator('[data-motion-hover=true]')).toHaveCount(0);
 await inner.getByRole('button',{name:"Today's phrases",exact:true}).press('Enter');
 await expect(page).toHaveURL(/#conversation-toolkit$/);
 await expect(active()).toHaveText("Today's phrases");
});

test('active tab fill belongs to the selected button, not its animated projection',async({page})=>{
 await page.goto('/#conversation-toolkit');
 const group=page.getByRole('group',{name:'Conversation Toolkit view',exact:true});
 const today=group.getByRole('button',{name:"Today's phrases",exact:true}),other=group.getByRole('button',{name:'Phrase alternatives',exact:true});
 await expect(today).toHaveAttribute('data-selected','true');
 await expect(today).toHaveCSS('color','rgb(255, 255, 255)');
 await other.click();
 await expect(other).toHaveAttribute('data-selected','true');
 await expect(other).toHaveCSS('color','rgb(255, 255, 255)');
 await expect(today).toHaveAttribute('data-selected','false');
 await expect(today).toHaveCSS('background-color','rgba(0, 0, 0, 0)');
 await expect(group.locator('button[data-selected=true]')).toHaveCount(1);
});
