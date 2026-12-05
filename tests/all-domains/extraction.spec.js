import {test,expect} from '@playwright/test';
const entries=[['learning','/learn/vocabulary','VocabularyView'],['assessments','/assessments/daily-plan','LearningJourneyView'],['studio','/studio/studio','StudioView'],['games','/games/playground','PlaygroundView'],['administration','/admin','AdminView']];
test('six independently built applications share one gateway and have distinct view graphs',async({request})=>{
 const core=await request.get('/core-domain-modules.json');expect(core.ok()).toBe(true);
 const coreModules=(await core.json()).modules;
 const pages=new Set();
 for(const [domain,path,view] of entries){
  const prefix=path.split('/').slice(0,2).join('/');
  const report=await request.get(prefix+'/domain-modules.json');expect(report.ok()).toBe(true);
  const {domain:actual,modules}=await report.json();expect(actual).toBe(domain);expect(modules).toContain('views/'+view+'.jsx');
  expect(coreModules).not.toContain('views/'+view+'.jsx');
  expect(modules.some(p=>/^(App|Bootstrap)\.[jt]sx?$|config\/workspaceRoutes\.js/.test(p))).toBe(false);
  const page=await request.get(path);expect(page.ok()).toBe(true);
  const js=(await page.text()).match(/<script[^>]+src="([^"]+)"/)?.[1];
  expect(js).toContain(prefix+'/assets/');expect((await request.get(js)).headers()['content-type']).toMatch(/javascript/);pages.add(js);
 }
 expect(pages.size).toBe(5);
});
for(const [domain,path] of entries){
 test(domain+' requires verified session',async({page})=>{
  await page.route('**/api/status',r=>r.fulfill({json:{connected:false,oauthConfigured:true}}));
  await page.goto(path);await expect(page.getByRole('link',{name:'Continue with Google'})).toBeVisible();
 });
}
async function mock(page){
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.route('**/api/status',r=>r.fulfill({json:{connected:true,oauthConfigured:true,user:{id:'domain-qa',name:'QA'},aiConfigured:true,admin:false}}));
 await page.route('**/api/settings',r=>r.fulfill({json:{}}));
 await page.route('**/api/recordings',r=>r.fulfill({json:[]}));
 await page.route('**/api/activity',r=>r.fulfill({json:{ok:true}}));
 await page.route('**/api/question-academy',r=>r.fulfill({json:{questions:[],progress:{}}}));
 await page.route('**/api/playground/heartbeat',r=>r.fulfill({json:{credited:0}}));
}
test('Core links route to Learning, Studio and Assessments on the same origin',async({page})=>{
 await mock(page);
 await page.goto('/#reading-academy');
 await expect(page).toHaveURL('http://localhost:4180/learn/reading-academy');
 await expect(page.getByRole('heading',{name:'Reading & VARC Academy',exact:true})).toBeVisible();
 await page.locator('.sidebar-desktop').getByRole('button',{name:'Video Recorder',exact:true}).click();
 await expect(page).toHaveURL('http://localhost:4180/studio/studio');
 await expect(page.getByRole('heading',{name:'Video Recorder',exact:true})).toBeVisible();
 await page.locator('.sidebar-desktop').getByRole('button',{name:"Better Questions",exact:true}).click();
 await expect(page).toHaveURL('http://localhost:4180/assessments/questions');
 await expect(page.getByRole('heading',{name:'Better Questions',exact:true})).toBeVisible();
});
test('Studio consumes a verified single-use practice exercise without exposing it in URL',async({page})=>{
 await mock(page);
 await page.goto('/learn/reading-academy');
 await expect(page.getByRole('heading',{name:'Reading & VARC Academy',exact:true})).toBeVisible();
 await page.evaluate(()=>sessionStorage.setItem('munnicato:practice-handoff:v1',JSON.stringify({version:1,userId:'domain-qa',route:'studio',createdAt:Date.now(),exercise:{mode:'impromptu',prompt:'Explain a useful habit in your own words.'}})));
 await page.goto('/studio/studio');
 await expect(page.getByText('Explain a useful habit in your own words.',{exact:true})).toBeVisible();
 expect(await page.evaluate(()=>sessionStorage.getItem('munnicato:practice-handoff:v1'))).toBeNull();
 expect(page.url()).not.toContain('habit');
});

test('a real Learning practice action transfers the selected grammar exercise into Studio',async({page})=>{
 await mock(page);
 await page.route('**/api/daily-practice/*',r=>r.fulfill({json:{date:r.request().url().split('/').at(-1),goals:{},progress:{}}}));
 await page.goto('/learn/grammar-mistakes');
 await expect(page.getByRole('heading',{name:'Grammar',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Speak it',exact:true}).first().click();
 const dialog=page.getByRole('dialog',{name:'Choose recording format'});
 await expect(dialog).toBeVisible();
 const prompt=(await dialog.locator('p').filter({hasText:'Exercise:'}).innerText()).replace(/^Exercise:\s*/,'').trim();
 expect(prompt.length).toBeGreaterThan(10);
 await dialog.getByRole('button',{name:'Record video',exact:true}).click();
 await expect(page).toHaveURL('http://localhost:4180/studio/studio');
 await expect(page.locator('.muni-studio-topic-copy p')).toHaveText(prompt);
 expect(await page.evaluate(()=>sessionStorage.getItem('munnicato:practice-handoff:v1'))).toBeNull();
});
