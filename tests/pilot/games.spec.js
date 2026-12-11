import {test,expect} from '@playwright/test';
import {GAMES} from '../../src/config/playground.js';
import {curateGames} from '../../src/features/playground/professionalCatalog.ts';

const catalog=curateGames(GAMES);
const stats={activeSeconds:360,practiceDays:1,gamesPlayed:2,gamePoints:100,overall:200};
async function mockAccount(page){
 await page.route('**/api/status',r=>r.fulfill({json:{connected:true,oauthConfigured:true,user:{id:'isolated-games-qa',name:'QA'}}}));
 await page.route('**/api/playground/me',r=>r.fulfill({json:{stats,weekStats:stats,public:false,alias:'',today:'2026-12-03',history:[],recent:[]}}));
 await page.route('**/api/playground/heartbeat',r=>r.fulfill({json:{credited:0}}));
 await page.route('**/api/playground/ranks?**',r=>r.fulfill({json:{rows:[{alias:'Learner',value:200,you:false}]}}));
}
test('Games production build contains only its owned page modules',async({request})=>{
 const response=await request.get('/games/domain-modules.json');
 expect(response.ok()).toBeTruthy();
 const manifest=await response.json();
 expect(manifest.domain).toBe('games');
 expect(manifest.modules).toContain('views/PlaygroundView.jsx');
 expect(manifest.modules).toContain('views/PlaygroundActivityView.jsx');
 expect(manifest.modules.filter(p=>p.startsWith('views/')).sort()).toEqual(['views/PlaygroundActivityView.jsx','views/PlaygroundView.jsx']);
 expect(manifest.modules.some(p=>/^(App|Bootstrap)\.|workspaceRoutes\.js|vocabulary-enriched/i.test(p))).toBe(false);
});
test('unverified session cannot render private Games routes',async({page})=>{
 await page.route('**/api/status',r=>r.fulfill({json:{connected:false,oauthConfigured:true}}));
 await page.goto('/games/playground');
 await expect(page.getByRole('link',{name:'Continue with Google'})).toHaveAttribute('href','/auth/google?next=playground');
 await expect(page.locator('.pg-game-card')).toHaveCount(0);
});
test('isolated Games supports deep links, browser history, quiz and navigation guard',async({page})=>{
 const runtimeErrors=[],unrelated=[];
 page.on('pageerror',e=>runtimeErrors.push(e.message));
 page.on('request',req=>{if(/\/api\/(recordings|daily-practice|daily-learning|learning-journey)(?:\/|$)/.test(new URL(req.url()).pathname))unrelated.push(req.url());});
 await mockAccount(page);
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.route('**/api/playground/start',r=>{
   expect(r.request().postDataJSON().game).toBe('sentence-surgeon');
   return r.fulfill({json:{id:'isolated-round',engine:'quiz',questions:Array.from({length:5},(_,i)=>({prompt:'Question '+(i+1),choices:['Correct','Incorrect']}))}});
 });
 await page.route('**/api/playground/round/isolated-round/finish',r=>{
   expect(r.request().postDataJSON().answers).toEqual([0,0,0,0,0]);
   return r.fulfill({json:{points:100,rankedPoints:100,counted:true,results:Array.from({length:5},()=>({ok:true,correct:0,why:'Correct answer.'}))}});
 });
 await page.goto('/games/playground');
 await expect(page.locator('.pg-game-card')).toHaveCount(catalog.length);
 await expect(page.getByRole('banner',{name:'Workspace header'})).toBeVisible();
 await page.getByRole('tab',{name:'Grammar & reasoning',exact:true}).click();
 await expect(page).toHaveURL(/\/games\/playground-reasoning$/);
 await expect(page.locator('.pg-game-card')).toHaveCount(catalog.filter(g=>g.category==='reasoning').length);
 await page.reload();
 await expect(page.locator('.pg-game-card')).toHaveCount(catalog.filter(g=>g.category==='reasoning').length);
 await page.getByRole('button',{name:/Sentence Refinement/}).click();
 await expect(page.getByRole('button',{name:'A. Correct',exact:true})).toBeVisible();
 await page.locator('.sidebar-desktop').getByRole('button',{name:'Vocabulary',exact:true}).click();
 await expect(page).toHaveURL(/\/games\/playground-reasoning$/);
 await expect(page.getByRole('alert')).toContainText('Finish or discard');
 for(let i=0;i<5;i++){
  await page.getByRole('button',{name:'A. Correct',exact:true}).click();
  await page.getByRole('button',{name:i===4?'Finish & review':'Next',exact:true}).click();
 }
 await expect(page.getByText('Session complete',{exact:true})).toBeVisible();
 await page.locator('.pg-page').getByRole('button',{name:'Leaderboards',exact:true}).click();
 await expect(page).toHaveURL(/\/games\/leaderboards$/);
 await expect(page.getByText('Learner',{exact:true})).toBeVisible();
 await expect(page.getByRole('checkbox',{name:/Show my results/})).not.toBeChecked();
 await page.goBack();
 await expect(page).toHaveURL(/\/games\/playground-reasoning$/);
 await expect(page.locator('.pg-game-card')).toHaveCount(catalog.filter(g=>g.category==='reasoning').length);
 expect(runtimeErrors).toEqual([]);
 expect(unrelated).toEqual([]);
});
test('unsaved leaderboard privacy changes block departure until canceled',async({page})=>{
 await mockAccount(page);
 await page.goto('/games/leaderboards');
 await page.getByRole('checkbox',{name:/Show my results/}).check();
 await page.getByRole('button',{name:'Performance Lab',exact:true}).click();
 await expect(page).toHaveURL(/\/games\/leaderboards$/);
 await expect(page.getByRole('alert')).toContainText('Finish or discard');
 await page.getByRole('button',{name:'Cancel changes',exact:true}).click();
 await expect(page.getByRole('checkbox',{name:/Show my results/})).not.toBeChecked();
 await page.getByRole('button',{name:'Performance Lab',exact:true}).click();
 await expect(page).toHaveURL(/\/games\/playground$/);
});

test('CET games open independently and RC worked lesson and passage survive navigation',async({page})=>{
 await mockAccount(page);await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/games/playground');
 await page.getByRole('button',{name:'Open CET Arcade'}).click();await expect(page.getByRole('heading',{name:'CET English Arcade',exact:true})).toBeVisible();
 await expect(page.getByText(/51 low-priority/)).toBeVisible();await page.getByRole('button',{name:'Start daily mission'}).click();await expect(page.getByRole('button',{name:'Skip question'})).toBeVisible();
 await page.getByRole('button',{name:'Playground',exact:true}).click();await page.getByRole('button',{name:'Open RC Master'}).click();await expect(page.getByRole('heading',{name:'RC Master',exact:true})).toBeVisible();
 for(let i=1;i<=3;i++)await page.getByRole('button',{name:'Decode paragraph '+i,exact:true}).click();
 await page.getByRole('button',{name:'Find the evidence'}).click();await expect(page.getByRole('heading',{name:/Which paragraph most directly/})).toBeVisible();
 await page.getByRole('button',{name:'Practise with guidance'}).click();await expect(page.getByRole('button',{name:'Submit passage'})).toBeVisible();await page.getByRole('button',{name:'Show solving hint'}).click();await expect(page.getByRole('button',{name:'Hide hint'})).toBeVisible();
 await page.getByRole('button',{name:'Playground',exact:true}).click();await page.getByRole('button',{name:'Open RC Master'}).click();await expect(page.getByRole('button',{name:'Submit passage'})).toBeVisible();
});

test('CET section has direct category links and RC remains separate',async({page})=>{
 await mockAccount(page);await page.goto('/games/cet-grammar');
 await expect(page.getByRole('heading',{name:'CET English Arcade',exact:true})).toBeVisible();
 await expect(page.locator('.cet-topic-grid').getByRole('button',{name:'Grammar & tenses',exact:true})).toHaveAttribute('aria-pressed','true');
 await page.reload();await expect(page.locator('.cet-topic-grid').getByRole('button',{name:'Grammar & tenses',exact:true})).toHaveAttribute('aria-pressed','true');
 await page.locator('.sidebar-desktop').getByRole('button',{name:'Para Jumbles',exact:true}).click();
 await expect(page).toHaveURL(/\/games\/cet-para-jumbles$/);await expect(page.locator('.cet-topic-grid').getByRole('button',{name:'Para jumbles',exact:true})).toHaveAttribute('aria-pressed','true');
 await page.locator('.sidebar-desktop').getByRole('button',{name:'RC Master',exact:true}).click();await expect(page).toHaveURL(/\/games\/rc-master$/);await expect(page.getByRole('heading',{name:'RC Master',exact:true})).toBeVisible();
});

test('CET and RC desktop practice panels scroll to lower controls by wheel and keyboard',async({page})=>{
 await mockAccount(page);await page.setViewportSize({width:1440,height:800});await page.emulateMedia({reducedMotion:'reduce'});
 for(const [route,selector] of [['cet-vocabulary','.cet-scroll'],['rc-master','.rc-scroll']]){
  await page.goto('/games/'+route);
  const region=page.locator(selector);await expect(region).toBeVisible();
  await expect.poll(()=>region.evaluate(el=>el.scrollHeight-el.clientHeight)).toBeGreaterThan(100);
  await region.hover();await page.mouse.wheel(0,600);
  await expect.poll(()=>region.evaluate(el=>el.scrollTop)).toBeGreaterThan(0);
  await region.focus();await page.keyboard.press('End');
  await expect.poll(()=>region.evaluate(el=>Math.abs(el.scrollHeight-el.clientHeight-el.scrollTop))).toBeLessThan(3);
  await expect(page.locator('.pg-page h1')).toBeInViewport();
  await expect(page.locator('.workspace-topbar')).toBeInViewport();
  expect(await page.evaluate(()=>window.scrollY)).toBe(0);
 }
});
