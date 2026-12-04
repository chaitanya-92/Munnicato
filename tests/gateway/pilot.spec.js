import {test,expect} from '@playwright/test';
const stats={activeSeconds:360,practiceDays:1,gamesPlayed:2,gamePoints:100,overall:200};
test('gateway serves Games assets through the same origin as Core',async({request})=>{
 const html=await request.get('/games/playground');
 expect(html.ok()).toBe(true);
 const body=await html.text();
 const asset=body.match(/<script[^>]+src="([^"]+)"/)?.[1];
 expect(asset).toMatch(/^\/games\/assets\//);
 const js=await request.get(asset);
 expect(js.ok()).toBe(true);
 expect(js.headers()['content-type']).toMatch(/javascript/);
 const manifest=await request.get('/games/domain-modules.json');
 expect((await manifest.json()).domain).toBe('games');
 const core=await request.get('/');
 expect(core.ok()).toBe(true);
 expect(await core.text()).not.toBe(body);
});
test('core and games navigate both ways through one origin',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/api/status',r=>r.fulfill({json:{connected:true,oauthConfigured:true,user:{id:'gateway-qa',name:'QA'}}}));
 await page.route('**/api/settings',r=>r.fulfill({json:{}}));
 await page.route('**/api/recordings',r=>r.fulfill({json:[]}));
 await page.route('**/api/activity',r=>r.fulfill({json:{ok:true}}));
 await page.route('**/api/playground/me',r=>r.fulfill({json:{stats,weekStats:stats,public:false,alias:'',history:[],recent:[]}}));
 await page.route('**/api/playground/heartbeat',r=>r.fulfill({json:{credited:0}}));
 await page.goto('/#playground-listening');
 await expect(page).toHaveURL('http://localhost:4173/games/playground-listening');
 await expect(page.getByRole('heading',{name:'Performance Lab',exact:true})).toBeVisible();
 await expect(page.locator('.pg-game-card').first()).toBeVisible();
 await page.locator('.sidebar-desktop').getByRole('button',{name:'Video Recorder',exact:true}).click();
 await expect(page).toHaveURL('http://localhost:4173/#studio');
 await expect(page.getByRole('heading',{name:'Video Recorder',exact:true})).toBeVisible();
 await page.locator('.sidebar-desktop').getByRole('button',{name:'Playground',exact:true}).click();
 await expect(page).toHaveURL('http://localhost:4173/games/playground');
 await expect(page.getByRole('heading',{name:'Performance Lab',exact:true})).toBeVisible();
 expect(errors).toEqual([]);
});
test('game cards contain their descriptions and metadata at desktop and mobile sizes',async({page})=>{
 await page.route('**/api/status',r=>r.fulfill({json:{connected:true,oauthConfigured:true,user:{id:'layout-qa',name:'QA'}}}));
 await page.route('**/api/playground/me',r=>r.fulfill({json:{stats,weekStats:stats,public:false,alias:'',history:[],recent:[]}}));
 await page.route('**/api/playground/heartbeat',r=>r.fulfill({json:{credited:0}}));
 await page.emulateMedia({reducedMotion:'reduce'});
 for(const width of [1440,390]){
  await page.setViewportSize({width,height:800});
  await page.goto('/games/playground-listening');
  const cards=page.locator('.pg-game-card');
  await expect(cards).toHaveCount(5);
  const clipped=await cards.evaluateAll(nodes=>nodes.filter(card=>{
   const rect=card.getBoundingClientRect();
   return [...card.querySelectorAll('strong,p,.pg-muted')].some(el=>el.getBoundingClientRect().bottom>rect.bottom+1);
  }).map(card=>card.textContent));
  expect(clipped).toEqual([]);
 }
});
