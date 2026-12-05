import {test,expect} from '@playwright/test';
test('desktop starts and exposes essential practice without games or cloud login',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/');
 await expect(page.getByRole('heading',{name:"Today's practice"})).toBeVisible();
 const nav=page.getByRole('navigation',{name:'Offline modules'});
 await expect(nav.getByRole('button',{name:'Video recorder',exact:true})).toBeVisible();
 await expect(nav.getByRole('button',{name:/games|leaderboard/i})).toHaveCount(0);
 await expect(page.getByText('Unable to open the workspace.')).toHaveCount(0);
 expect(errors).toEqual([]);
});
test('sidebar, subroutes, studio and local library render without a blank screen',async({page})=>{
 await page.goto('/');
 const nav=page.getByRole('navigation',{name:'Offline modules'});
 await expect(page.getByRole('heading',{name:"Today's practice"})).toBeVisible();
 await page.getByRole('button',{name:'Collapse sidebar'}).click();
 await expect(page.getByRole('button',{name:'Expand sidebar'})).toBeVisible();
 await page.getByRole('button',{name:'Expand sidebar'}).click();
 await page.getByRole('textbox',{name:'Search practice modules'}).fill('vocabulary');
 await expect(nav.getByRole('button',{name:'Vocabulary & expressions'})).toBeVisible();
 await page.getByRole('textbox',{name:'Search practice modules'}).clear();
 await nav.getByRole('button',{name:'Video recorder',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Video studio'})).toBeVisible();
 await expect(page.getByRole('button',{name:'Start recording'})).toBeDisabled();
 await nav.getByRole('button',{name:'Local recordings',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Local recordings'})).toBeVisible();
 await nav.getByRole('button',{name:'Grammar practice',exact:true}).click();
 await expect(page.getByRole('heading',{name:/Grammar/}).first()).toBeVisible();
 await expect(page.getByText('This practice page could not open')).toHaveCount(0);
});

test('shared selection highlights cannot paint over the desktop window',async({page})=>{
 await page.goto('/');
 const nav=page.getByRole('navigation',{name:'Offline modules'});
 await nav.getByRole('button',{name:'Vocabulary & expressions',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Vocabulary',exact:true})).toBeVisible();
 const rows=page.locator('.vocab-word-rows [data-scroll-selection-row]');
 await expect(rows.first()).toBeVisible();
 await expect(rows.first().locator('strong')).not.toHaveText('');
 await rows.nth(1).click();
 await expect(rows.nth(1)).toHaveAttribute('data-selected','true');
 await rows.nth(2).hover();
 await expect(page.locator('.offline-topbar')).toBeVisible();
 const escaped=await page.locator('.motion-pill-indicator').evaluateAll(nodes=>nodes.filter(n=>{const s=getComputedStyle(n),r=n.getBoundingClientRect();return s.display!=='none'&&s.visibility!=='hidden'&&r.width>0&&r.height>0;}).length);
 expect(escaped).toBe(0);
 await page.getByRole('button',{name:/Full library/}).click();
 await expect(page.getByRole('searchbox',{name:'Search vocabulary'})).toBeVisible();
 await nav.getByRole('button',{name:'Daily practice',exact:true}).click();
 await expect(page.getByRole('heading',{name:"Today's practice"})).toBeVisible();
});
test('each core route renders content and leaves the navigation usable',async({page})=>{
 await page.goto('/');
 const nav=page.getByRole('navigation',{name:'Offline modules'});
 const modules=['Vocabulary & expressions','Grammar practice','Grammar academy','Reading & comprehension','Questions Academy','Telephonic conversations','Conversation practice','Listening academy','Pronunciation studio','Vocal delivery','Body language','Presentation skills','Speaking inspirations','Growth journal','References','Voice recorder','Video recorder','Local recordings','Learning journey'];
 for(const name of modules){
   await nav.getByRole('button',{name,exact:true}).click();
   await expect(page.locator('.offline-breadcrumb strong')).toHaveText(name);
   await expect(page.locator('.offline-page-frame').locator('h1,h2').first()).toBeVisible({timeout:15000});
   await expect(page.getByText('This practice page could not open')).toHaveCount(0);
   await expect(page.locator('.offline-topbar')).toBeVisible();
 }
});
test('learning journey uses selectable level and time cards',async({page})=>{
 await page.goto('/');
 await page.getByRole('navigation',{name:'Offline modules'}).getByRole('button',{name:'Learning journey'}).click();
 await expect(page.getByRole('heading',{name:'12-week communication journey'})).toBeVisible();
 const level=page.getByRole('group',{name:'Learning level'}).getByRole('button',{name:'B2 Upper intermediate'});
 await level.click();await expect(level).toHaveAttribute('aria-pressed','true');
 await page.getByRole('group',{name:'Daily minutes'}).getByRole('button',{name:'45 min Compact'}).click();
 await page.getByRole('button',{name:'Start my learning journey'}).click();
 await expect(page.getByRole('heading',{name:/Day 1 —/})).toBeVisible();
});

test('academy uses the available desktop height and keeps lesson navigation reachable',async({page})=>{
 await page.setViewportSize({width:1280,height:850});
 await page.goto('/');
 const nav=page.getByRole('navigation',{name:'Offline modules'});
 for(const name of ['Grammar academy','Reading & comprehension']){
   await nav.getByRole('button',{name,exact:true}).click();
   const browser=page.locator('.lesson-browser');
   await expect(browser).toBeVisible();
   const box=await browser.boundingBox();
   expect(box.height).toBeGreaterThan(440);
   const detail=page.locator('.lesson-browser-body');
   expect((await detail.boundingBox()).height).toBeGreaterThan(300);
   const footer=page.locator('.lesson-browser-detail .lesson-browser-nav');
   await expect(footer.getByRole('button',{name:'Next lesson'})).toBeVisible();
   await detail.evaluate(el=>{el.scrollTop=el.scrollHeight;});
   await footer.getByRole('button',{name:'Next lesson'}).click();
   await expect(footer.locator('span')).toHaveText(/^2 \/ /);
   expect(await detail.evaluate(el=>el.scrollTop)).toBe(0);
 }
});
test('compact window and reduced motion preserve readable lessons',async({page})=>{
 await page.setViewportSize({width:800,height:600});
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('/');
 await page.getByRole('navigation',{name:'Offline modules'}).getByRole('button',{name:'Grammar academy',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Grammar Academy'})).toBeVisible();
 await expect(page.locator('.academy-lesson h2')).toBeVisible();
 await expect(page.locator('.lesson-browser-detail').getByRole('button',{name:'Next lesson'})).toBeEnabled();
});

test('daily curriculum provides actual lessons and requires evidence',async({page})=>{
 await page.goto('/');
 await expect(page.getByRole('heading',{name:"Today's practice"})).toBeVisible();
 await expect(page.locator('.training-lesson-card h2')).toBeVisible();
 await expect(page.getByRole('button',{name:'Save & continue'})).toBeDisabled();
 await expect(page.locator('.training-item-nav button')).toHaveCount(10);
 await page.getByRole('textbox',{name:'Your own sentence'}).fill('I can explain the idea clearly.');
 await page.getByRole('button',{name:'I recalled it'}).click();
 await page.reload();
 await expect(page.getByRole('textbox',{name:'Your own sentence'})).toHaveValue('I can explain the idea clearly.');
 await page.keyboard.press('Control+k');
 await expect(page.getByRole('dialog',{name:'Go to a module'})).toBeVisible();
});

test('maintenance preferences remain opt-in and persist',async({page})=>{
 await page.goto('/');
 await page.getByRole('navigation',{name:'Offline modules'}).getByRole('button',{name:'Settings & data'}).click();
 await expect(page.getByRole('heading',{name:'Settings & data'})).toBeVisible();
 const backup=page.getByRole('checkbox',{name:'Daily automatic local backup'});
 await expect(backup).toBeEnabled();
 await expect(backup).not.toBeChecked();
 await backup.check();
 await expect(page.getByText('Preferences saved',{exact:true})).toBeVisible();
 await page.reload();
 await page.getByRole('navigation',{name:'Offline modules'}).getByRole('button',{name:'Settings & data'}).click();
 await expect(backup).toBeChecked();
});

test('settings preferences are compact and responsive without clipping',async({page})=>{
 await page.setViewportSize({width:1280,height:850});await page.goto('/');
 await page.getByRole('navigation',{name:'Offline modules'}).getByRole('button',{name:'Settings & data'}).click();
 await expect(page.getByRole('heading',{name:'Settings & data'})).toBeVisible();
 const card=page.getByRole('region',{name:'Backup & restore'});
 await expect(card).toBeVisible();
 await expect(page.getByRole('region',{name:'Practice reminders'})).toBeVisible();
 const a=await card.boundingBox(),b=await page.getByRole('region',{name:'Practice reminders'}).boundingBox();
 expect(Math.abs(a.y-b.y)).toBeLessThan(5);
 expect(await page.locator('.preferences-page').evaluate(e=>e.scrollWidth<=e.clientWidth+1)).toBe(true);
 await page.setViewportSize({width:800,height:600});
 await expect(page.getByRole('heading',{name:'Settings & data'})).toBeVisible();
 expect(await page.locator('.preferences-page').evaluate(e=>e.scrollWidth<=e.clientWidth+1)).toBe(true);
});
