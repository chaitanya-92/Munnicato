import {test,expect} from '@playwright/test';
import {growthSchedule} from '../src/config/growthJournal.js';
test('journal uses shared tabs, saves private entries, revisits and deletes them',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('munnicato-motion-intensity','0'));
 await page.route('**/api/status',r=>r.fulfill({json:{connected:true,oauthConfigured:true,user:{id:'growth-test',name:'QA',email:'qa@example.invalid'}}}));
 await page.route('**/api/settings',r=>r.fulfill({json:{enabled:false}}));
 await page.route('**/api/recordings',r=>r.fulfill({json:[]}));
 let entries=[],personalization=false;
 const assignment=growthSchedule(1,{level:'B1'});
 await page.route('**/api/growth/daily',r=>r.fulfill({json:{profile:{level:'B1',currentDay:1},assignment,personalization,current:entries.find(e=>e.id==='daily-1')||null}}));
 await page.route('**/api/growth/entries',r=>r.fulfill({json:{entries,nextCursor:null}}));
 await page.route('**/api/growth/preferences',async r=>{personalization=r.request().postDataJSON().personalization;await r.fulfill({json:{personalization}});});
 await page.route('**/api/growth/entries/*',async r=>{
  const id=r.request().url().split('/').at(-1),method=r.request().method();
  if(method==='DELETE'){entries=entries.filter(e=>e.id!==id);return r.fulfill({json:{deleted:true}});}
  const body=r.request().postDataJSON(),now=new Date().toISOString(),old=entries.find(e=>e.id===id);
  const entry={...body,id,createdAt:old?.createdAt||now,updatedAt:now,assignment:body.kind==='daily'?assignment:null,techniqueId:body.kind==='daily'?assignment.techniqueId:body.techniqueId||null};
  entries=[entry,...entries.filter(e=>e.id!==id)];return r.fulfill({json:{entry}});
 });
 await page.goto('/#growth-journal');
 await expect(page.getByRole('heading',{name:'The Growth Journal',exact:true})).toBeVisible();
 await expect(page.getByRole('switch',{name:'Personalize challenges using previous self-ratings'})).not.toBeChecked();
 await page.getByRole('tab',{name:'My Journal',exact:true}).click();
 await page.getByRole('textbox',{name:'What went well or was difficult today?'}).fill('I asked a clear follow-up question.');
 await page.getByRole('button',{name:'Save privately'}).click();
 await expect(page.getByRole('status').filter({hasText:'Saved privately.'})).toBeVisible();
 await page.reload();
 await page.getByRole('tab',{name:'Growth History'}).click();
 await expect(page.getByRole('textbox',{name:'What went well or was difficult today?'})).toHaveValue('I asked a clear follow-up question.');
 await page.getByRole('button',{name:'Delete entry'}).click();
 await page.getByRole('button',{name:'Delete permanently'}).click();
 await expect(page.getByText('Saved reflections, challenges and assessments will appear here.')).toBeVisible();
});
