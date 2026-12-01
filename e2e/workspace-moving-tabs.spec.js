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
