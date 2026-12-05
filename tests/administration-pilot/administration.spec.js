import {test,expect} from '@playwright/test';
test('Administration owns only its private view bundle',async({request})=>{
 const response=await request.get('/admin/domain-modules.json');
 expect(response.ok()).toBe(true);
 const manifest=await response.json();
 expect(manifest.domain).toBe('administration');
 expect(manifest.modules.filter(p=>p.startsWith('views/'))).toEqual(['views/AdminView.jsx']);
 expect(manifest.modules.some(p=>/^(App|Bootstrap)\.|workspaceRoutes\.js|vocabulary-enriched/i.test(p))).toBe(false);
});
for(const status of [{connected:false,oauthConfigured:true},{connected:true,admin:false,oauthConfigured:true,user:{id:'regular',name:'User'}},{connected:true,admin:true}]){
 test('private admin APIs stay closed for '+JSON.stringify(status),async({page})=>{
  let requests=0;
  await page.route('**/api/status',r=>r.fulfill({json:status}));
  await page.route('**/api/admin/**',r=>{requests++;return r.fulfill({status:403,json:{error:'Forbidden'}});});
  await page.goto('/admin/');
  const name=!status.connected?'Administrator sign in':status.admin?'Unable to connect':'Administrator access required';
  await expect(page.getByRole('heading',{name,exact:true})).toBeVisible();
  expect(requests).toBe(0);
 });
}
async function owner(page){
 await page.route('**/api/status',r=>r.fulfill({json:{connected:true,admin:true,oauthConfigured:true,user:{id:'owner',name:'Owner'}}}));
 await page.route('**/api/admin/overview',r=>r.fulfill({json:{total:2,active15m:1,active24h:1,active7d:2,active30d:2,new7d:2,suspended:0,recordings:4,asOf:new Date().toISOString()}}));
 await page.route('**/api/admin/users/search',r=>r.fulfill({json:{users:[{id:'2',name:'Test user',email:'user@example.com',suspended:false,manageable:true}],nextCursor:null}}));
 await page.route('**/api/admin/audit',r=>r.fulfill({json:{entries:[]}}));
}
test('confirmed admin mutation retains the backend security header',async({page})=>{
 await owner(page);
 let changes=0;
 await page.route('**/api/admin/users/2/access',r=>{changes++;expect(r.request().method()).toBe('PATCH');expect(r.request().headers()['x-munnicato-admin']).toBe('1');expect(r.request().postDataJSON()).toEqual({suspended:true,reason:'Account misuse review'});return r.fulfill({json:{ok:true}});});
 await page.goto('/admin/');
 await expect(page.getByRole('heading',{name:'Administration',exact:true})).toBeVisible();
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
test('a stale privileged session fails closed when server rejects admin access',async({page})=>{
 await owner(page);
 await page.route('**/api/admin/overview',r=>r.fulfill({status:403,json:{error:'Administrator access required'}}));
 await page.goto('/admin/');
 await expect(page.getByRole('heading',{name:'Administrator access required',exact:true})).toBeVisible();
 await expect(page.getByRole('button',{name:'Suspend',exact:true})).toHaveCount(0);
});
