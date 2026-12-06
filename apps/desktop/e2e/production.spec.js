import {test,expect} from '@playwright/test';
test('compiled curriculum audit includes real dictionary and inspiration profiles',async({page},info)=>{
 await page.goto('/');
 const report=await page.evaluate(async()=>{const {auditCurriculum}=await import('/src/curriculumAudit.js');return auditCurriculum();});
 await info.attach('curriculum-audit.json',{body:JSON.stringify(report,null,2),contentType:'application/json'});
 console.log(JSON.stringify(report));
 expect(report.checked).toBeGreaterThanOrEqual(252);
 expect(report.standalone.counts.telephone).toBeGreaterThanOrEqual(180);
 expect(report.standalone.counts['new worked examples']).toBe(18);
 expect(report.failures).toEqual([]);
});
test('exact item resumption, focus mode and revision workflow persist',async({page})=>{
 await page.goto('/');
 const nav=page.getByRole('navigation',{name:'Offline modules'});
 const items=page.locator('.training-item-nav button');
 await expect(items).toHaveCount(10);
 await items.nth(3).click();
 const word=await page.locator('.training-lesson-card h2').textContent();
 await page.getByRole('textbox',{name:'Your own sentence'}).fill('I will apply this in a real conversation.');
 await expect(page.getByText('Saved locally',{exact:true})).toBeVisible();
 await page.reload();
 await expect(page.locator('.training-lesson-card h2')).toHaveText(word);
 await expect(items.nth(3)).toHaveAttribute('aria-pressed','true');
 await page.getByRole('button',{name:'Focus mode',exact:true}).click();
 await expect(nav).not.toBeVisible();
 await page.keyboard.press('Escape');
 await expect(nav).toBeVisible();
 await nav.getByRole('button',{name:'Revision & skill lab'}).click();
 await expect(page.getByRole('heading',{name:'Revision & skill lab'})).toBeVisible();
 await page.getByRole('button',{name:'Speaking & listening',exact:true}).click();
 await page.getByRole('button',{name:/Remember three introductions/}).click();
 await page.getByRole('button',{name:'Hide prompt',exact:true}).click();
 await page.getByRole('textbox',{name:'Your response or reflection'}).fill('Maya cycles and works in design.');
 await page.getByRole('button',{name:'Save practice reflection'}).click();
 await expect(page.getByText('Saved locally.',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Self-assessment',exact:true}).click();
 await expect(page.getByRole('button',{name:'Save self-assessment'})).toBeDisabled();
});
test('core learning can run without any external network',async({page})=>{
 const external=[];await page.route('**/*',route=>{const u=new URL(route.request().url());if(['http:','https:'].includes(u.protocol)&&u.hostname!=='127.0.0.1'&&u.hostname!=='localhost'){external.push(u.origin);return route.abort();}return route.continue();});
 await page.goto('/');
 const nav=page.getByRole('navigation',{name:'Offline modules'});
 for(const name of ['Vocabulary & expressions','Grammar academy','Reading & comprehension','Telephonic conversations','Listening academy','Revision & skill lab','Video recorder','Local recordings','Daily practice']){
  await nav.getByRole('button',{name,exact:true}).click();
  await expect(page.locator('.offline-page-frame h1,.offline-page-frame h2').first()).toBeVisible();
  await expect(page.getByText('This practice page could not open')).toHaveCount(0);
 }
 expect(external).toEqual([]);
});
