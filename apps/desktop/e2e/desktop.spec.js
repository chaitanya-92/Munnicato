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

test('reminder calendar and time picker save a future daily start date',async({page})=>{
 await page.goto('/');
 await page.getByRole('navigation',{name:'Offline modules'}).getByRole('button',{name:'Settings & data'}).click();
 const trigger=page.locator('.preferences-schedule-trigger');
 await expect(trigger).toBeEnabled();
 await trigger.click();
 const panel=page.getByRole('region',{name:'Choose practice reminder date and time'});
 await expect(panel).toBeVisible();
 await panel.getByRole('button',{name:'Next month'}).click();
 const day=panel.locator('.preferences-calendar-grid button:not(:disabled)').first();
 const date=await day.getAttribute('aria-label');
 await day.click();
 await panel.getByRole('combobox',{name:'Reminder hour',exact:true}).click();
 await page.getByRole('option',{name:'05',exact:true}).click();
 await panel.getByRole('combobox',{name:'Reminder minute',exact:true}).click();
 await page.getByRole('option',{name:'30',exact:true}).click();
 await panel.getByRole('combobox',{name:'AM or PM',exact:true}).click();
 await page.getByRole('option',{name:'AM',exact:true}).click();
 await panel.getByRole('button',{name:'Apply',exact:true}).click();
 await expect(page.getByText('Preferences saved',{exact:true})).toBeVisible();
 await expect(trigger).toContainText('5:30 AM');
 await page.reload();
 await page.getByRole('navigation',{name:'Offline modules'}).getByRole('button',{name:'Settings & data'}).click();
 await expect(trigger).toContainText('5:30 AM');
 await trigger.click();
 await expect(panel.getByRole('button',{name:date,exact:true})).toHaveAttribute('aria-pressed','true');
 await panel.getByRole('combobox',{name:'Reminder hour',exact:true}).click();
 await page.getByRole('option',{name:'06',exact:true}).click();
 await panel.getByRole('button',{name:'Cancel',exact:true}).click();
 await expect(trigger).toContainText('5:30 AM');
});
test('practice reminder respects the start date and local time',async({page})=>{
 await page.goto('/');
 const cases=await page.evaluate(async()=>{
   const {practiceReminderDue}=await import('/src/reminderSchedule.ts');
   const prefs={reminders:true,startDate:'2027-01-02',hour:5,minute:30};
   return [
    practiceReminderDue(prefs,new Date(2027,0,1,20),null),
    practiceReminderDue(prefs,new Date(2027,0,2,5,29),null),
    practiceReminderDue(prefs,new Date(2027,0,2,5,30),null),
    practiceReminderDue(prefs,new Date(2027,0,2,6),'2027-01-02'),
    practiceReminderDue({...prefs,startDate:''},new Date(2027,0,1,6),null)
   ];
 });
 expect(cases).toEqual([false,false,true,false,true]);
});

test('studio uses shared dropdowns with keyboard navigation and bounded menus',async({page})=>{
 await page.goto('/');
 const nav=page.getByRole('navigation',{name:'Offline modules'});
 for(const name of ['Video recorder','Voice recorder']){
  await nav.getByRole('button',{name,exact:true}).click();
  const duration=page.getByRole('combobox',{name:'Session duration'});
  await expect(duration).toHaveText('5 minutes');
  await duration.click();
  const list=page.getByRole('listbox',{name:'Session duration'});
  await expect(list).toBeVisible();
  const bounds=await list.boundingBox(),viewport=page.viewportSize();
  expect(bounds.y).toBeGreaterThanOrEqual(0);expect(bounds.y+bounds.height).toBeLessThanOrEqual(viewport.height+1);
  await duration.press('End');await duration.press('Enter');
  await expect(duration).toHaveText('10 minutes');
  await duration.click();await duration.press('Escape');await expect(list).toHaveCount(0);
  await page.getByRole('combobox',{name:'Microphone',exact:true}).click();
  await page.getByRole('option',{name:'System default',exact:true}).click();
  if(name==='Video recorder'){await page.getByRole('combobox',{name:'Camera',exact:true}).click();await page.getByRole('option',{name:'System default',exact:true}).click();}
  await expect(page.locator('.offline-recording-studio select')).toHaveCount(0);
 }
});

test('both studios show full topic text, support shuffle and custom editing',async({page})=>{
 await page.goto('/');
 const nav=page.getByRole('navigation',{name:'Offline modules'});
 const longTopic='Explain how a conversation can become more meaningful when both people listen carefully, ask thoughtful follow-up questions, and respond with genuine curiosity instead of preparing their next answer.';
 for(const name of ['Voice recorder','Video recorder']){
  await nav.getByRole('button',{name,exact:true}).click();
  const topic=page.getByRole('region',{name:'Speaking topic',exact:true});
  await expect(topic).toBeVisible();
  const text=topic.locator('.studio-topic-text');
  const before=await text.textContent();
  await topic.getByRole('button',{name:'Suggest topic',exact:true}).click();
  await expect(text).not.toHaveText(before);
  await topic.getByRole('button',{name:'Edit topic',exact:true}).click();
  await topic.getByRole('textbox',{name:'Custom speaking topic'}).fill(longTopic);
  await topic.getByRole('button',{name:'Apply topic'}).click();
  await expect(text).toHaveText(longTopic);
  expect(await text.evaluate(el=>el.scrollWidth<=el.clientWidth+1&&el.scrollHeight<=el.clientHeight+1)).toBe(true);
  const box=await text.boundingBox(),preview=await page.locator('.offline-preview').boundingBox();
  expect(box.y+box.height).toBeLessThan(preview.y);
  await page.setViewportSize({width:850,height:650});
  expect(await text.evaluate(el=>el.scrollWidth<=el.clientWidth+1&&el.scrollHeight<=el.clientHeight+1)).toBe(true);
  await page.setViewportSize({width:1280,height:850});
 }
});
test('assigned daily practice topic is preserved in recorder',async({page})=>{
 await page.goto('/');
 await page.locator('.training-step').filter({hasText:'Five-minute recording'}).click();
 const expected=await page.locator('.training-body .training-example').first().textContent();
 await page.getByRole('button',{name:'Open video studio'}).click();
 const topic=page.getByRole('region',{name:'Speaking topic',exact:true});
 await expect(topic.locator('.studio-topic-text')).toHaveText(expected);
 await expect(topic.getByText('Assigned speaking topic')).toBeVisible();
 await expect(topic.getByRole('button',{name:'Suggest topic'})).toHaveCount(0);
});

test('telephone lessons and delivery academies have usable independent scroll areas',async({page})=>{
 await page.setViewportSize({width:1280,height:850});await page.goto('/');
 const nav=page.getByRole('navigation',{name:'Offline modules'});
 await nav.getByRole('button',{name:'Telephonic conversations',exact:true}).click();
 const browser=page.locator('.telephone-page .lesson-browser'),body=browser.locator('.lesson-browser-body');
 await expect(browser).toBeVisible();expect((await browser.boundingBox()).height).toBeGreaterThan(440);
 expect((await body.boundingBox()).height).toBeGreaterThan(300);
 await expect(body.getByText('What to say',{exact:true})).toBeVisible();
 await body.evaluate(el=>el.scrollTop=el.scrollHeight);
 await browser.getByRole('button',{name:'Next lesson'}).click();
 expect(await body.evaluate(el=>el.scrollTop)).toBe(0);
 await nav.getByRole('button',{name:'Pronunciation studio',exact:true}).click();
 await expect(page.locator('.pron-clear-grid')).toBeVisible();
 expect((await page.locator('.pron-clear-grid').boundingBox()).height).toBeGreaterThan(400);
 await nav.getByRole('button',{name:'Presentation skills',exact:true}).click();
 await expect(page.locator('.academy-list')).toBeVisible();
 await page.getByRole('searchbox',{name:'Search practice'}).fill('Audience outcome before slides');
 await page.locator('.academy-list').getByRole('button',{name:'Audience outcome before slides'}).click();
 await expect(page.getByRole('heading',{name:'Worked example'})).toBeVisible();
});

test('daily vocabulary and expressions show five contextual examples and individual audio controls',async({page})=>{
 await page.goto('/');
 await expect(page.getByRole('heading',{name:"Today's practice"})).toBeVisible();
 for(const label of ['Vocabulary','Expressions']){
  await page.locator('.training-step').filter({hasText:label}).click();
  const region=page.getByRole('region',{name:'Real-life sentence examples'});
  await expect(region.locator('.muni-context-row')).toHaveCount(5);
  await expect(region.getByRole('button')).toHaveCount(5);
  for(const context of ['Everyday life','Professional','Telephone','Social conversation','Practical learning'])await expect(region.getByText(context,{exact:false})).toHaveCount(1);
  await region.locator('.muni-context-row').last().scrollIntoViewIfNeeded();
  await expect(page.getByRole('button',{name:'Save & continue'})).toBeVisible();
 }
 await page.getByRole('navigation',{name:'Offline modules'}).getByRole('button',{name:'Vocabulary & expressions',exact:true}).click();
 await expect(page.getByRole('region',{name:'Real-life sentence examples'}).locator('.muni-context-row')).toHaveCount(5);
 await page.getByRole('button',{name:'Conversation Toolkit',exact:true}).click();
 await expect(page.getByRole('region',{name:'Real-life sentence examples'}).locator('.muni-context-row')).toHaveCount(5);
});

test('favourites persist and reopen across daily practice and grammar academy',async({page})=>{await page.goto('/');const nav=page.getByRole('navigation',{name:'Offline modules'});await expect(page.locator('.training-lesson-card h2')).toBeVisible();const word=await page.locator('.training-lesson-card h2').textContent();await page.getByRole('button',{name:'Add to favourites: '+word,exact:true}).click();await expect(page.getByRole('button',{name:'Remove from favourites: '+word,exact:true})).toBeEnabled();await nav.getByRole('button',{name:'Grammar academy',exact:true}).click();const lecture=await page.locator('.academy-lesson h2').textContent();await page.getByRole('button',{name:'Add to favourites: '+lecture,exact:true}).click();await expect(page.getByRole('button',{name:'Remove from favourites: '+lecture,exact:true})).toBeEnabled();await page.reload();await nav.getByRole('button',{name:'Favourites',exact:true}).click();await expect(page.getByRole('heading',{name:'Favourites',exact:true})).toBeVisible();const saved=page.getByRole('complementary',{name:'Saved lessons'});await saved.getByRole('button').filter({hasText:lecture}).click();await expect(page.locator('.favourite-detail-inner h2')).toHaveText(lecture);await page.getByRole('button',{name:'Remove from favourites: '+lecture,exact:true}).click();await expect(saved.getByRole('button').filter({hasText:lecture})).toHaveCount(0);await expect(page.locator('.favourite-detail-inner h2')).toHaveText(word);});

test('recorder provides actionable guidance after media permission denial',async({page})=>{await page.addInitScript(()=>{Object.defineProperty(navigator,'mediaDevices',{configurable:true,value:{enumerateDevices:async()=>[],getUserMedia:async()=>{throw new DOMException('Denied','NotAllowedError');}}});});await page.goto('/');await page.getByRole('navigation',{name:'Offline modules'}).getByRole('button',{name:'Voice recorder',exact:true}).click();await page.getByRole('button',{name:'Enable microphone',exact:true}).click();await expect(page.getByRole('alert')).toContainText('Permission denied');await expect(page.getByRole('button',{name:'Enable microphone',exact:true})).toBeEnabled();await expect(page.getByRole('button',{name:'Start recording'})).toBeDisabled();});

test('daily recap shows the assigned learning with category filters and an accessible footer',async({page})=>{await page.setViewportSize({width:1280,height:850});await page.goto('/');await page.getByRole('button',{name:/Daily recap Final revision/}).click();await expect(page.getByRole('heading',{name:"Today's learning recap"})).toBeVisible();await expect(page.locator('.recap-group')).toHaveCount(5);await page.getByRole('group',{name:'Recap categories'}).getByRole('button',{name:'Vocabulary',exact:true}).click();await expect(page.locator('.recap-row')).toHaveCount(10);await page.getByRole('button',{name:'Recall first',exact:true}).click();await expect(page.getByText('Reveal meaning and example',{exact:true})).toHaveCount(10);const finish=page.getByRole('button',{name:'Finish recap'});await expect(finish).toBeDisabled();const bounds=await finish.boundingBox();expect(bounds.y+bounds.height).toBeLessThanOrEqual(850);await page.reload();await expect(page.getByRole('heading',{name:"Today's learning recap"})).toBeVisible();});
