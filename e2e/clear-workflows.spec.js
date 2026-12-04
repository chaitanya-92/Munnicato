import {test,expect} from '@playwright/test';
async function openGuide(page){
 await page.getByRole('button',{name:'Open profile'}).click();
 await page.getByRole('menuitem',{name:'User guide & walkthrough'}).click();
}
const wordProgress=page=>page.locator('.muni-workspace-count').filter({hasText:'words today'}).locator('strong');
async function setup(page){
 await page.setViewportSize({width:390,height:844});
 await page.route('**/api/status',r=>r.fulfill({json:{connected:true,oauthConfigured:true,aiConfigured:false,user:{id:'1',name:'Test speaker'}}}));
 await page.route('**/api/settings',r=>r.fulfill({json:{}}));
 await page.route('**/api/recordings',r=>r.fulfill({json:[]}));
 await page.route('**/api/journey',r=>r.fulfill({json:{profile:null,day:null}}));
 await page.route('**/api/activity',r=>r.fulfill({json:{ok:true}}));
 let progress={questions:[],words:[],phrases:[],mouthMinutes:0};
 await page.route('**/api/daily-practice/**',r=>{
  if(r.request().method()==='PATCH'){const {id,done}=r.request().postDataJSON();progress={...progress,words:done?[...new Set([...progress.words,id])]:progress.words.filter(w=>w!==id)};return r.fulfill({json:{progress}});}
  return r.fulfill({json:{goals:{videos:4,questions:10,words:10,phrases:5,mouthMinutes:10},progress}});
 });
}
test('spotlight guide navigates actual features and restores access after skip',async({page})=>{
 await setup(page);await page.goto('/#studio');
 await openGuide(page);
 const dialog=page.getByRole('dialog',{name:'Munnicato walkthrough'});
 await expect(dialog.getByRole('heading',{name:'Start with your daily practice'})).toBeVisible();
 await expect(page.locator('.workspace-spotlight-tour')).toHaveAttribute('data-tour-state','ready');
 await expect(page.locator('.workspace-tour-outline')).toBeVisible();
 await expect(page.locator('#root')).toHaveAttribute('inert','');
 await dialog.getByRole('button',{name:'Next',exact:true}).click();
 await expect(page).toHaveURL(/#journey$/);
 await expect(dialog.getByRole('heading',{name:'Personalize your learning'})).toBeVisible();
 await expect(page.locator('.workspace-tour-outline')).toBeVisible();
 await dialog.getByRole('button',{name:'Next',exact:true}).click();
 await expect(page).toHaveURL(/#daily-plan$/);
 await expect(dialog.getByRole('heading',{name:'Build a daily habit'})).toBeVisible();
 await dialog.getByRole('button',{name:'Previous'}).click();
 await expect(page).toHaveURL(/#journey$/);
 await dialog.getByRole('button',{name:'Skip tour'}).click();
 await expect(dialog).toHaveCount(0);
 await expect(page.locator('#root')).not.toHaveAttribute('inert','');
});
test('studio shows one camera entry action before recording',async({page})=>{
 await setup(page);await page.goto('/#studio');
 await expect(page.getByRole('heading',{name:'Video Recorder'})).toBeVisible();
 await expect(page.getByRole('button',{name:'Enable camera',exact:true})).toHaveCount(1);
 await expect(page.getByRole('button',{name:'Start recording',exact:true})).toBeDisabled();
 await expect(page.getByRole('button',{name:'Stop recording',exact:true})).toBeDisabled();
 await expect(page.getByRole('button',{name:'Transcription information'})).toBeVisible();
});
test('vocabulary uses one daily goal and searchable library',async({page})=>{
 await setup(page);await page.goto('/#vocabulary');
 await expect(wordProgress(page)).toHaveText('0 / 10');
 await page.getByRole('button',{name:'Mark practiced',exact:true}).click();
 await expect(wordProgress(page)).toHaveText('1 / 10');
 await page.getByRole('button',{name:/Full library/}).click();
 await page.getByRole('searchbox',{name:'Search vocabulary'}).fill('communication');
 await expect(page.getByRole('heading',{name:'communication',exact:true})).toBeVisible();
 expect(await page.locator('body').evaluate(el=>el.scrollWidth<=window.innerWidth+1)).toBe(true);
});


test('vocabulary displays sourced meanings, examples and written pronunciation',async({page})=>{
 await setup(page);
 await page.route('**/api/dictionary/*',r=>r.fulfill({json:{phonetics:[{text:'/kəˌmjuːnɪˈkeɪʃən/',audio:null}],senses:[{part:'noun',definition:'The exchange of information.',example:'Clear communication helps a team.'}],license:'https://creativecommons.org/licenses/by-sa/3.0/'}}));
 await page.goto('/#vocabulary');
 const guide=page.getByRole('button',{name:'Quick guide',exact:true});
 await expect(guide).toHaveAttribute('aria-expanded','false');
 await guide.click();
 await expect(page.getByRole('region',{name:'How to learn a word'})).toBeVisible();
 await page.getByRole('button',{name:'Close guide',exact:true}).click();
 await expect(guide).toHaveAttribute('aria-expanded','false');
 await page.getByRole('button',{name:/Full library/}).click();
 await page.getByRole('searchbox',{name:'Search vocabulary'}).fill('communication');
 await expect(page.getByRole('heading',{name:'communication',exact:true})).toBeVisible();
 const more=page.getByRole('button',{name:'Find additional dictionary meanings'});
 if(await more.isVisible())await more.click();
 await page.getByText('IPA (technical pronunciation)',{exact:true}).click();
 const extra=page.getByRole('button',{name:/Show additional meanings/});
 if(await extra.isVisible())await extra.click();
 await expect(page.getByText('/kəˌmjuːnɪˈkeɪʃən/',{exact:true})).toBeVisible();
 await expect(page.getByText('The exchange of information.',{exact:true})).toBeVisible();
 await expect(page.getByText('“Clear communication helps a team.”',{exact:true})).toBeVisible();
});

 test('studio and recording routes never render global repeated hints',async({page})=>{
 await setup(page);await page.setViewportSize({width:1440,height:900});await page.goto('/#studio');
 await expect(page.getByRole('heading',{name:'Video Recorder'})).toBeVisible();
 await expect(page.locator('.muni-bottom-guide')).toHaveCount(0);
 for(const route of ['recordings','audio-recordings','studio']){
  await page.evaluate(route=>{window.location.hash=route},route);
  await expect(page).toHaveURL(new RegExp('#'+route+'$'));
  await expect(page.locator('[data-workspace-route="'+route+'"]').first()).toBeVisible();
  await expect(page.locator('.muni-bottom-guide')).toHaveCount(0);
 }
 await page.evaluate(()=>{window.location.hash='vocabulary'});
 const guide=page.getByRole('button',{name:'Quick guide',exact:true});
 await expect(guide).toHaveCount(1);
 await guide.click();
 await expect(page.getByRole('region',{name:'How to learn a word'})).toHaveCount(1);
 });

 test('word combinations use shared search and category controls independently of daily word progress',async({page})=>{
 await setup(page);await page.setViewportSize({width:390,height:844});await page.goto('/#vocabulary');
 await page.getByRole('button',{name:'Word combinations (100)',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Word Combinations',exact:true})).toBeVisible();
 await expect(wordProgress(page)).toHaveCount(0);
 await page.getByRole('combobox',{name:'Word combination category'}).click();
 await page.getByRole('option',{name:'Work & meetings',exact:true}).click();
 await expect(page.getByRole('combobox',{name:'Word combination category'})).toContainText('Work & meetings');
 await page.getByRole('searchbox',{name:'Search word combinations'}).fill('raise a concern');
 await expect(page.getByRole('heading',{name:'raise a concern',exact:true})).toBeVisible();
 await expect(page.locator('.combination-card')).toHaveCount(1);
 await expect(page.getByText("I'd like to raise a concern about the timeline.",{exact:true})).toBeVisible();
 await page.getByRole('button',{name:"Today's words",exact:true}).click();
 await expect(wordProgress(page)).toBeVisible();
 });

 test('conversation toolkit displays response practice and shared library filters',async({page})=>{
 await setup(page);await page.setViewportSize({width:390,height:844});await page.goto('/#vocabulary');
 await page.locator('[aria-label="Vocabulary view"]').getByRole('button',{name:'Conversation Toolkit',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Conversation Toolkit',exact:true})).toBeVisible();
 await page.getByRole('group',{name:'Conversation Toolkit view'}).getByRole('button',{name:'Full expression library',exact:true}).click();
 await expect(page).toHaveURL(/#conversation-library$/);
 await page.getByRole('combobox',{name:'Expression section'}).click();await page.getByRole('option',{name:'Quick responses',exact:true}).click();
 await expect(page).toHaveURL(/#conversation-responses$/);
 await expect(page.getByRole('combobox',{name:'Expression section'})).toContainText('Quick responses');
 await page.getByRole('searchbox',{name:'Search expressions'}).fill('Exactly!');
 await page.getByRole('button',{name:/^\d+ Exactly! Agreement$/}).click();
 await expect(page.getByRole('region',{name:'Selected lesson'}).getByRole('heading',{name:'Exactly!',exact:true})).toBeVisible();
 await page.getByRole('group',{name:'Conversation Toolkit view'}).getByRole('button',{name:'Response practice',exact:true}).click();
 await page.getByRole('group',{name:'Choose a response'}).getByRole('button',{name:'Exactly!',exact:true}).click();
 await expect(page.getByText('Correct — this matches the intended response.',{exact:true})).toBeVisible();
 });

for(const width of [390,1440])test('complete spotlight tour never advances past an unrendered page at '+width+'px',async({page})=>{
 test.setTimeout(90000);
 await setup(page);await page.setViewportSize({width,height:900});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/api/feedback',r=>r.fulfill({json:{entries:[]}}));
 await page.route('**/api/activity',r=>r.fulfill({json:{ok:true}}));
 await page.goto('/#studio');await openGuide(page);
 const layer=page.locator('.workspace-spotlight-tour'),dialog=page.getByRole('dialog',{name:'Munnicato walkthrough'});
 const routes=['daily-plan','journey','daily-plan','reading-academy','telephonic-conversations','growth-journal','studio','voice','recordings','inspirations','playground','insights','settings'];
 for(let i=0;i<routes.length;i++){
  await expect(dialog.getByText('Step '+(i+1)+' of 13',{exact:true})).toBeVisible();
  if(routes[i]){await expect(page).toHaveURL(new RegExp('#'+routes[i]+'$'));await expect(page.locator('[data-workspace-route="'+routes[i]+'"]')).toBeVisible();}
  await expect(layer).toHaveAttribute('data-tour-state','ready',{timeout:15000});
  await expect(layer.locator('.workspace-tour-outline')).toBeVisible();
  if(i<routes.length-1)await dialog.getByRole('button',{name:'Next',exact:true}).click();
 }
 await dialog.getByRole('button',{name:'Finish tour'}).click();await expect(layer).toHaveCount(0);
 await expect(page.locator('#root')).not.toHaveAttribute('inert','');expect(errors).toEqual([]);
});

test('slow route import keeps current workspace visible and prevents double advance',async({page})=>{
 await setup(page);await page.setViewportSize({width:1440,height:900});
 let releaseImport;const held=new Promise(resolve=>{releaseImport=resolve;});
 let requested=false;
 await page.route('**/src/views/EnglishAcademyView.jsx*',async route=>{requested=true;await held;await route.continue();});
 try{
  await page.goto('/#studio');await openGuide(page);
  const dialog=page.getByRole('dialog',{name:'Munnicato walkthrough'}),layer=page.locator('.workspace-spotlight-tour');
  await expect(layer).toHaveAttribute('data-tour-state','ready');
  const next=dialog.getByRole('button',{name:'Next',exact:true});
  await next.click();await expect(page).toHaveURL(/#journey$/);await expect(layer).toHaveAttribute('data-tour-state','ready');
  await next.click();await expect(page).toHaveURL(/#daily-plan$/);await expect(layer).toHaveAttribute('data-tour-state','ready');
  await expect.poll(()=>requested).toBe(true);await next.click();
  await expect(layer).toHaveAttribute('data-tour-state','loading');await expect(next).toBeDisabled();
  await expect(page).toHaveURL(/#daily-plan$/);await expect(page.locator('[data-workspace-route="daily-plan"]')).toBeVisible();
  releaseImport();
  await expect(page).toHaveURL(/#reading-academy$/);await expect(layer).toHaveAttribute('data-tour-state','ready',{timeout:15000});
  await expect(dialog.getByText('Step 4 of 13',{exact:true})).toBeVisible();
 }finally{releaseImport();}
});

test('spotlight leaves real sidebar and page content visible rather than painting a white screen',async({page})=>{
 await setup(page);await page.setViewportSize({width:1440,height:900});await page.goto('/#studio');
 await openGuide(page);
 const layer=page.locator('.workspace-spotlight-tour'),dialog=page.getByRole('dialog',{name:'Munnicato walkthrough'});
 async function assertTransparentSpotlight(){
  await expect(layer).toHaveAttribute('data-tour-state','ready',{timeout:15000});
  await expect(layer).not.toHaveAttribute('data-theme',/.+/);
  for(const selector of ['.workspace-spotlight-tour','.workspace-tour-mask','.workspace-tour-outline']){
   await expect(page.locator(selector)).toHaveCSS('background-color','rgba(0, 0, 0, 0)');
  }
  await expect(layer.locator('.workspace-tour-shade')).toHaveCount(4);
  const noCover=await page.evaluate(()=>{
   const r=document.querySelector('.workspace-tour-outline').getBoundingClientRect(),x=(r.left+r.right)/2,y=(r.top+r.bottom)/2;
   return [...document.querySelectorAll('.workspace-tour-shade')].every(el=>{const s=el.getBoundingClientRect();return x<s.left||x>=s.right||y<s.top||y>=s.bottom;});
  });
  expect(noCover).toBe(true);
 }
 await assertTransparentSpotlight();
 await dialog.getByRole('button',{name:'Next',exact:true}).click();await expect(page).toHaveURL(/#journey$/);await assertTransparentSpotlight();
 await expect(page.locator('.journey-header')).toBeVisible();
 await dialog.getByRole('button',{name:'Skip tour'}).click();await expect(layer).toHaveCount(0);
});

test('tour retains its card and mask panels while transitioning between real targets',async({page})=>{
 await setup(page);await page.setViewportSize({width:1440,height:900});await page.goto('/#studio');
 await openGuide(page);
 const layer=page.locator('.workspace-spotlight-tour'),dialog=page.getByRole('dialog',{name:'Munnicato walkthrough'});
 await expect(layer).toHaveAttribute('data-tour-state','ready');
 const cardHandle=await dialog.elementHandle(),panelHandle=await layer.locator('.workspace-tour-shade').first().elementHandle();
 await dialog.getByRole('button',{name:'Next',exact:true}).click();
 await expect(page).toHaveURL(/#journey$/);await expect(layer).toHaveAttribute('data-tour-state','ready',{timeout:15000});
 await expect(dialog.getByRole('heading',{name:'Personalize your learning'})).toBeVisible();
 expect(await cardHandle.evaluate(el=>el===document.querySelector('.workspace-tour-card'))).toBe(true);
 expect(await panelHandle.evaluate(el=>el===document.querySelector('.workspace-tour-shade'))).toBe(true);
 await expect(layer.locator('.workspace-tour-outline')).toHaveCSS('opacity','1');
 await dialog.getByRole('button',{name:'Previous'}).click();await expect(layer).toHaveAttribute('data-tour-step','overview');await expect(layer).toHaveAttribute('data-tour-state','ready',{timeout:15000});
 await dialog.getByRole('button',{name:'Skip tour'}).click();await expect(layer).toHaveCount(0);
});
