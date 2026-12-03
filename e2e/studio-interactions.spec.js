import {test,expect} from '@playwright/test';
const goals={videos:4,questions:10,words:10,phrases:5,mouthMinutes:10,grammar:5};
const progress={words:[],phrases:[],questions:[],mouthMinutes:0,grammarAnswers:{},trainingStages:[]};
async function setup(page,intensity=70){
 await page.setViewportSize({width:1440,height:900});
 await page.addInitScript(n=>localStorage.setItem('munnicato-motion-intensity',String(n)),intensity);
 await page.route('**/api/status',r=>r.fulfill({json:{connected:true,oauthConfigured:true,user:{id:'motion-qa',name:'Motion QA',email:'qa@example.invalid'}}}));
 await page.route('**/api/settings',r=>r.fulfill({json:{enabled:false}}));
 await page.route('**/api/recordings',r=>r.fulfill({json:[]}));
 await page.route('**/api/daily-practice/**',r=>r.fulfill({json:{goals,progress}}));
}
test('vocabulary selection changes detail without moving the page heading or tabs',async({page})=>{
 await setup(page);
 await page.goto('/#vocabulary');
 const heading=page.getByRole('heading',{name:'Vocabulary',exact:true});
 const tabs=page.getByRole('group',{name:'Vocabulary view'});
 await expect(heading).toBeVisible();
 const title=page.locator('.vocab-word-title h2');
 const first=await title.textContent();
 const rows=page.locator('.vocab-word-rows button');
 await expect(rows).toHaveCount(10);
 await expect(page.locator('.vocab-detail-content')).toBeVisible();
 await page.waitForFunction(()=>document.querySelector('.workspace-page-frame')?.getAnimations().length===0);
 const before=await heading.boundingBox(),beforeTabs=await tabs.boundingBox();
 const next=rows.filter({hasNotText:first}).first();
 await next.click();
 await expect(title).not.toHaveText(first);
 const after=await heading.boundingBox(),afterTabs=await tabs.boundingBox();
 expect(Math.abs(after.y-before.y)).toBeLessThanOrEqual(2);
 expect(Math.abs(afterTabs.y-beforeTabs.y)).toBeLessThanOrEqual(2);
});
for(const setting of ['zero','system']){
 test('reduced motion disables nonessential lesson motion: '+setting,async({page})=>{
  await setup(page,setting==='zero'?0:70);
  if(setting==='system')await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/#vocabulary');
  const detail=page.locator('.vocab-detail-content');
  await expect(detail).toBeVisible();
  await expect(detail).toHaveCSS('animation-name','none');
  if(setting==='zero')await expect(page.locator('.workspace-shell')).toHaveAttribute('data-studio-motion','off');
  await page.getByRole('button',{name:'Recall meaning',exact:true}).click();
  await expect(page.getByText('Recall before reviewing')).toBeVisible();
 });
}

test('vocabulary stays usable with no browser voices or a failed voice list',async({page})=>{
 await setup(page);
 await page.addInitScript(()=>{Object.defineProperty(window.speechSynthesis,'getVoices',{configurable:true,value:()=>{throw new Error('Voice service unavailable');}});});
 await page.goto('/#vocabulary');
 await expect(page.getByRole('heading',{name:'Vocabulary',exact:true})).toBeVisible();
 await expect(page.locator('.vocab-word-rows button')).toHaveCount(10);
 await expect(page.locator('[data-workspace-route-error]')).toHaveCount(0);
 await page.getByRole('button',{name:/Full library/}).click();
 await expect(page.locator('.vocab-word-title h2')).toBeVisible();
});
