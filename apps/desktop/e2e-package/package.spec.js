import {test,expect} from '@playwright/test';
test('compiled offline bundle loads all core pages with external network denied',async({page},info)=>{
 const external=[],errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',r=>{const u=new URL(r.request().url());if(['http:','https:'].includes(u.protocol)&&u.hostname!=='127.0.0.1'){external.push(u.origin);return r.abort();}return r.continue();});
 await page.goto('/');await expect(page.locator('.training-lesson-card h2')).toBeVisible();
 const nav=page.getByRole('navigation',{name:'Offline modules'});
 for(const name of ['Daily practice','Learning journey','Favourites','Vocabulary & expressions','Grammar practice','Grammar academy','Reading & comprehension','Questions Academy','Telephonic conversations','Conversation practice','Listening academy','Pronunciation studio','Vocal delivery','Body language','Presentation skills','Speaking inspirations','Video recorder','Voice recorder','Local recordings','Revision & skill lab','Growth journal','Practice analytics','References','Settings & data']){
  await nav.getByRole('button',{name,exact:true}).click();
  await expect(page.locator('.offline-page-frame h1,.offline-page-frame h2').first()).toBeVisible();
  await expect(page.locator('.offline-loading')).toHaveCount(0);await expect(page.locator('.offline-recovery')).toHaveCount(0);
  if(['Daily practice','Grammar academy','Video recorder','Settings & data'].includes(name)){await info.attach(name+'.png',{body:await page.screenshot({animations:'disabled'}),contentType:'image/png'});}
 }
 expect(external).toEqual([]);expect(errors).toEqual([]);
});
