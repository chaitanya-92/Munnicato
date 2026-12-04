import {test,expect} from '@playwright/test';
import {GAMES} from '../src/config/playground.js';
import {curateGames} from '../src/features/playground/professionalCatalog.ts';
const catalog=curateGames(GAMES);
const stats={activeSeconds:360,practiceDays:1,gamesPlayed:2,gamePoints:100,overall:200};
test('playground opens all games, filters and completes a quiz; leaderboard remains opt-in',async({page})=>{
 await page.setViewportSize({width:1440,height:850});await page.emulateMedia({reducedMotion:'reduce'});
 await page.route('**/api/status',r=>r.fulfill({json:{connected:true,oauthConfigured:true,user:{id:'games-qa',name:'QA'}}}));
 await page.route('**/api/settings',r=>r.fulfill({json:{}}));await page.route('**/api/recordings',r=>r.fulfill({json:[]}));
 await page.route('**/api/playground/me',r=>r.fulfill({json:{stats,weekStats:stats,public:false,alias:'',today:'2026-12-03',history:[],recent:[]}}));
 await page.route('**/api/playground/heartbeat',r=>r.fulfill({json:{credited:0}}));
 await page.route('**/api/playground/start',r=>{expect(r.request().postDataJSON().game).toBe('sentence-surgeon');return r.fulfill({json:{id:'qa-round',engine:'quiz',questions:Array.from({length:5},(_,i)=>({prompt:'Question '+(i+1),choices:['Correct','Incorrect']}))}});});
 await page.route('**/api/playground/round/qa-round/finish',r=>{expect(r.request().postDataJSON().answers).toEqual([0,0,0,0,0]);return r.fulfill({json:{points:100,rankedPoints:100,counted:true,results:Array.from({length:5},()=>({ok:true,correct:0,why:'Correct answer.'}))}});});
 await page.route('**/api/playground/ranks?**',r=>r.fulfill({json:{rows:[{alias:'Learner',value:200,you:false}]}}));
 await page.goto('/#playground');await expect(page.locator('.pg-game-card')).toHaveCount(catalog.length);
 await page.getByRole('tab',{name:'Grammar & reasoning',exact:true}).click();await expect(page.locator('.pg-game-card')).toHaveCount(catalog.filter(game=>game.category==='reasoning').length);
 await page.getByRole('button',{name:/Sentence Refinement/}).click();
 for(let i=0;i<5;i++){await page.getByRole('button',{name:'A. Correct',exact:true}).click();await page.getByRole('button',{name:i===4?'Finish & review':'Next',exact:true}).click();}
 await expect(page.getByText('Session complete',{exact:true})).toBeVisible();
 await page.locator('.pg-page').getByRole('button',{name:'Leaderboards',exact:true}).click();await expect(page.getByText('Learner',{exact:true})).toBeVisible();
 await expect(page.getByRole('checkbox',{name:/Show my results/})).not.toBeChecked();
});
