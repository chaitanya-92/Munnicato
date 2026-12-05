import {test,expect} from '@playwright/test';
test('measure real workspace readiness and module navigation',async({page},testInfo)=>{
 const ms=()=>performance.now(),samples=[];
 const start=ms();await page.goto('/');
 await expect(page.locator('.training-lesson-card h2')).toBeVisible({timeout:30000});
 const startupMs=Math.round(ms()-start);
 const nav=page.getByRole('navigation',{name:'Offline modules'});
 for(const name of ['Vocabulary & expressions','Grammar academy','Reading & comprehension','Video recorder','Local recordings','Daily practice']){
   const before=ms();await nav.getByRole('button',{name,exact:true}).click();
   await expect(page.locator('.offline-page-frame h1,.offline-page-frame h2').first()).toBeVisible();
   await expect(page.locator('.offline-loading')).toHaveCount(0);
   samples.push({name,ms:Math.round(ms()-before)});
 }
 const result={environment:'WebKit browser harness; not native cold startup',startupMs,moduleNavigationMs:samples};
 console.log(JSON.stringify(result));await testInfo.attach('desktop-benchmark.json',{body:JSON.stringify(result,null,2),contentType:'application/json'});
 expect(startupMs).toBeLessThan(30000);
});
