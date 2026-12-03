import {test,expect} from '@playwright/test';
import {buildTrainingDay,normalizeProfile} from '../src/config/learningJourney.js';
import {publicTraining} from '../src/config/dailyTraining.js';
import {LEARNING_CATALOG} from '../server/learning-catalog.js';
for(const viewport of [{width:1440,height:760},{width:390,height:844}])test('quick dictionary opens beside selected learning text, '+viewport.width,async({page})=>{
 await page.setViewportSize(viewport);await page.emulateMedia({reducedMotion:'reduce'});
 const profile=normalizeProfile({level:'B1',communication:'developing',goals:['general'],focuses:['language'],minutes:60});
 const assignment=buildTrainingDay(profile,1,LEARNING_CATALOG),day={...assignment,training:publicTraining(assignment)};
 await page.route('**/api/status',r=>r.fulfill({json:{connected:true,oauthConfigured:true,user:{id:'word-qa',name:'QA'}}}));
 await page.route('**/api/settings',r=>r.fulfill({json:{}}));await page.route('**/api/recordings',r=>r.fulfill({json:[]}));
 await page.route('**/api/journey',r=>r.fulfill({json:{profile,day,canAdvance:false}}));
 await page.route('**/word-dictionary/v1/*.json',r=>r.fulfill({json:{}}));
 let calls=0;
 await page.route('**/api/word-lookup/serendipitous',r=>{calls++;return r.fulfill({json:{phonetics:[{text:'/ˌsɛrənˈdɪpɪtəs/'}],senses:[{part:'noun',definition:'Occurring by a happy chance.',example:'It was a serendipitous meeting.'},{part:'verb',definition:'Unexpectedly fortunate.'}],license:null}});});
 await page.goto('/#daily-plan');
 const title=page.getByRole('heading',{name:'The power of listening',exact:true});
 await title.evaluate(el=>{el.textContent='serendipitous';});
 await title.scrollIntoViewIfNeeded();
 await title.evaluate(el=>{const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let node;while(node=walker.nextNode()){const i=node.textContent.toLowerCase().indexOf('serendipitous');if(i>=0){const range=document.createRange();range.setStart(node,i);range.setEnd(node,i+13);window.getSelection().removeAllRanges();window.getSelection().addRange(range);break;}}});
 const popup=page.getByRole('region',{name:'Dictionary for serendipitous'});
 await expect(popup.getByText('Occurring by a happy chance.')).toBeVisible();
 await expect(popup.getByRole('link',{name:'Search Google'})).toHaveAttribute('href',/google\.com\/search\?q=serendipitous/);
 await popup.getByRole('button',{name:'More meanings'}).click();await expect(popup.getByText('Unexpectedly fortunate.')).toBeVisible();
 const rect=await popup.boundingBox();expect(rect.x).toBeGreaterThanOrEqual(0);expect(rect.x+rect.width).toBeLessThanOrEqual(viewport.width+1);
 await page.keyboard.press('Escape');await expect(popup).toHaveCount(0);expect(calls).toBe(1);
});

test('inspiration meaning works even if dictionary API fails',async({page})=>{
 await page.setViewportSize({width:1440,height:900});await page.emulateMedia({reducedMotion:'reduce'});
 await page.route('**/api/status',r=>r.fulfill({json:{connected:true,oauthConfigured:true,user:{id:'local-word-qa',name:'QA'}}}));
 await page.route('**/api/settings',r=>r.fulfill({json:{}}));await page.route('**/api/recordings',r=>r.fulfill({json:[]}));
 await page.route('**/api/journey',r=>r.fulfill({json:{profile:null,day:null}}));
 await page.route('**/api/word-lookup/**',r=>r.fulfill({status:503,json:{error:'Offline'}}));
 await page.goto('/#overview');
 const title=page.getByText('Speaking inspiration',{exact:true}).first();
 await title.scrollIntoViewIfNeeded();
 await title.evaluate(el=>{const node=el.firstChild;const i=node.textContent.toLowerCase().indexOf('inspiration');const r=document.createRange();r.setStart(node,i);r.setEnd(node,i+11);window.getSelection().removeAllRanges();window.getSelection().addRange(r);});
 const popup=page.getByRole('region',{name:'Dictionary for inspiration'});
 await expect(popup.getByText('Someone or something that encourages you to do or create something.')).toBeVisible();
 await expect(popup.getByText('Her confidence was an inspiration to me.',{exact:false})).toBeVisible();
});

test('compelling shows definition and pronunciation even with the live API unavailable',async({page})=>{
 await page.setViewportSize({width:1440,height:900});await page.emulateMedia({reducedMotion:'reduce'});
 const profile=normalizeProfile({level:'B1',communication:'developing',goals:['general'],focuses:['language'],minutes:60});
 const assignment=buildTrainingDay(profile,1,LEARNING_CATALOG),day={...assignment,training:publicTraining(assignment)};
 await page.route('**/api/status',r=>r.fulfill({json:{connected:true,oauthConfigured:true,user:{id:'compelling-qa',name:'QA'}}}));
 await page.route('**/api/settings',r=>r.fulfill({json:{}}));await page.route('**/api/recordings',r=>r.fulfill({json:[]}));
 await page.route('**/api/journey',r=>r.fulfill({json:{profile,day,canAdvance:false}}));
 await page.route('**/api/word-lookup/**',r=>r.fulfill({status:503,json:{error:'Offline'}}));
 await page.goto('/#daily-plan');
 const title=page.getByRole('heading',{name:'The power of listening',exact:true});
 await title.scrollIntoViewIfNeeded();
 await title.evaluate(el=>{el.textContent='compelling';const range=document.createRange();range.selectNodeContents(el);window.getSelection().removeAllRanges();window.getSelection().addRange(range);});
 const popup=page.getByRole('region',{name:'Dictionary for compelling'});
 await expect(popup.getByText('Powerfully convincing or interesting')).toBeVisible();
 await expect(popup.locator('.sounds-like-stress')).toHaveText('PEL');
 await expect(popup.getByRole('button',{name:'Hear pronunciation of compelling'})).toBeVisible();
});
