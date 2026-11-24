import {test,expect} from '@playwright/test';
test('ordinary account cannot open administration through direct navigation',async({page})=>{
 await page.route('**/api/status',route=>route.fulfill({json:{connected:true,oauthConfigured:true,admin:false,user:{id:'100',name:'Ordinary user',email:'user@example.com'}}}));
 let adminRequests=0;
 await page.route('**/api/admin/**',route=>{adminRequests++;return route.fulfill({status:403,json:{error:'Administrator access required.'}});});
 await page.goto('/#admin');
 await expect(page.getByRole('heading',{name:'Administrator access required'})).toBeVisible();
 expect(adminRequests).toBe(0);
});
test('owner UI displays counts and requires confirmation before suspension',async({page})=>{
 await page.route('**/api/status',route=>route.fulfill({json:{connected:true,oauthConfigured:true,admin:true,user:{id:'1',name:'Owner',email:'owner@example.com'}}}));
 await page.route('**/api/admin/overview',route=>route.fulfill({json:{total:2,active15m:1,active24h:1,active7d:2,active30d:2,new7d:2,suspended:0,recordings:4,asOf:new Date().toISOString()}}));
 await page.route('**/api/admin/users/search',route=>route.fulfill({json:{users:[{id:'2',name:'Test user',email:'user@example.com',suspended:false,manageable:true}],nextCursor:null}}));
 await page.route('**/api/admin/audit',route=>route.fulfill({json:{entries:[]}}));
 let changes=0;
 await page.route('**/api/admin/users/2/access',route=>{changes++;expect(route.request().headers()['x-munnicato-admin']).toBe('1');return route.fulfill({json:{ok:true}});});
 await page.goto('/#admin');
 await expect(page.getByRole('heading',{name:'Administration'})).toBeVisible();
 await page.getByRole('button',{name:'Suspend',exact:true}).click();
 const dialog=page.getByRole('dialog',{name:'Suspend account'});
 await expect(dialog.getByRole('button',{name:'Suspend access'})).toBeDisabled();
 await dialog.getByRole('button',{name:'Cancel'}).click();
 expect(changes).toBe(0);
 await page.getByRole('button',{name:'Suspend',exact:true}).click();
 await dialog.getByRole('textbox').fill('Account misuse review');
 await dialog.getByRole('button',{name:'Suspend access'}).click();
 await expect(dialog).toHaveCount(0);
 expect(changes).toBe(1);
});
