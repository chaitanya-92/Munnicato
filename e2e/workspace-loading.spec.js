import {test,expect} from '@playwright/test';
const goals={videos:4,questions:10,words:10,phrases:5,mouthMinutes:10,grammar:5};
const progress={words:[],phrases:[],questions:[],mouthMinutes:0,grammarAnswers:{},trainingStages:[]};

test('grammar keeps its heading and tabs stable while progress loads',async({page})=>{
 await page.setViewportSize({width:1440,height:780});
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.route('**/api/status',r=>r.fulfill({json:{connected:true,oauthConfigured:true,user:{id:'layout-test',name:'Layout tester'}}}));
 await page.route('**/api/settings',r=>r.fulfill({json:{enabled:false}}));
 await page.route('**/api/recordings',r=>r.fulfill({json:[]}));
 let release;
 const gate=new Promise(resolve=>{release=resolve;});
 await page.route('**/api/daily-practice/**',async r=>{await gate;await r.fulfill({json:{goals,progress}});});
 try{
 await page.goto('/#grammar');
 const heading=page.getByRole('heading',{name:'Grammar',exact:true});
 const tabs=page.getByRole('group',{name:'Grammar learning view'});
 await expect(page.getByText('Loading your grammar progress')).toBeVisible();
 await expect(heading).toBeVisible();
 const before=await heading.boundingBox(),beforeTabs=await tabs.boundingBox();
 release();
 await expect(page.getByRole('group',{name:'Choose the correct sentence'})).toBeVisible();
 const after=await heading.boundingBox(),afterTabs=await tabs.boundingBox();
 expect(Math.abs(before.y-after.y)).toBeLessThanOrEqual(2);
 expect(Math.abs(beforeTabs.y-afterTabs.y)).toBeLessThanOrEqual(2);
 }finally{release();}
});
