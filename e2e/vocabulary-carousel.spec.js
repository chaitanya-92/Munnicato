import { test, expect } from '@playwright/test';

async function mockSession(page) {
  let dailyWrites = 0;
  let preferencesWrites = 0;
  let state = { date: '2026-11-23', practicedWords: [], questionPracticed: false };

  await page.route('**/api/status', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        connected: true,
        oauthConfigured: true,
        user: { id: 'voc-smoke', name: 'Voc User', email: 'user@example.invalid' },
      }),
    }),
  );
  await page.route('**/api/recordings', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: '[]',
    }),
  );
  await page.route('**/api/settings', (route) => {
    if (route.request().method() === 'PUT') preferencesWrites += 1;
    return route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        enabled: false,
        words: true,
        phrases: true,
        questions: true,
        intervalSeconds: 45,
        displaySeconds: 12,
        presentation: 'card',
        pauseDuringRecording: true,
      }),
    });
  });
  await page.route('**/api/daily-learning/*', (route) => {
    if (route.request().method() === 'PUT') {
      dailyWrites += 1;
      state = { ...state, ...route.request().postDataJSON() };
    }
    return route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(state),
    });
  });
  await page.route('**/api/daily-practice/*',route=>{
    if(route.request().method()==='PATCH'){
      const body=route.request().postDataJSON();
      expect(body.kind).toBe('words');
      dailyWrites++;
      state.practicedWords=body.done?[...new Set([...state.practicedWords,body.id])]:state.practicedWords.filter(id=>id!==body.id);
    }
    return route.fulfill({json:{goals:{words:10},progress:{words:state.practicedWords,phrases:[],questions:[]}}});
  });
  return {
    dailyWrites: () => dailyWrites,
    preferencesWrites: () => preferencesWrites,
    getState: () => state,
  };
}

test('ten daily words are unique, stable and advance after a saved practice',async({page})=>{
  const api=await mockSession(page);await page.goto('/#vocabulary');
  const rows=page.locator('.vocab-word-rows [data-scroll-selection-row]'),detail=page.locator('.vocab-word-detail');
  await expect(rows).toHaveCount(10);const names=await rows.locator('strong').allTextContents();expect(new Set(names).size).toBe(10);
  await rows.nth(2).click();await expect(detail.locator('h2')).toHaveText(names[2]);expect(api.dailyWrites()).toBe(0);expect(api.preferencesWrites()).toBe(0);
  await page.reload();await expect(rows.locator('strong')).toHaveText(names);
  await rows.nth(2).click();await detail.getByRole('button',{name:'Mark practiced',exact:true}).click();await expect.poll(()=>api.dailyWrites()).toBe(1);
  await expect(detail.locator('h2')).toHaveText(names[3]);expect(api.getState().practicedWords).toEqual([names[2].toLowerCase()]);
  await page.reload();await rows.nth(2).click();await expect(detail.getByRole('button',{name:'Undo practice',exact:true})).toBeVisible();expect(api.dailyWrites()).toBe(1);
});

test('pronunciation delivery is explicitly saved locally in Voice settings',async({page})=>{
 const api=await mockSession(page);await page.addInitScript(()=>{
  Object.defineProperty(window.speechSynthesis,'getVoices',{configurable:true,value:()=>[{name:'Google US English',lang:'en-US',voiceURI:'google-us',localService:false}]});
 });
 await page.goto('/#settings');await page.getByRole('button',{name:'Voice',exact:true}).click();
 const voice=page.getByRole('combobox',{name:'Google voice'}),speed=page.getByRole('combobox',{name:'Speaking speed'});
 await expect(voice).toContainText('Automatic');await speed.click();await page.getByRole('option',{name:'Clear · slower',exact:true}).click();
 await expect(page.getByText('Unsaved voice preferences',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Save settings',exact:true}).click();await expect(page.getByText('Voice preferences saved. Applied to future playback.')).toBeVisible();
 expect(await page.evaluate(()=>localStorage.getItem('munnicato-pronunciation-delivery'))).toBe('clear');expect(api.preferencesWrites()).toBe(0);
 await page.reload();await page.getByRole('button',{name:'Voice',exact:true}).click();await expect(speed).toContainText('Clear');
});

test('legacy Conversation Atlas opens the current recorder and suggests distinct topics',async({page})=>{
 await mockSession(page);await page.goto('/#topics');await expect(page).toHaveURL(/#studio$/);
 const topic=page.getByRole('region',{name:'Speaking topic'});await topic.getByRole('button',{name:'Suggest topic',exact:true}).click();
 const previous=await topic.locator('p').innerText();await topic.getByRole('button',{name:'New topic',exact:true}).click();await expect(topic.locator('p')).not.toHaveText(previous);
 await expect(page.locator('.topics-idea-carousel')).toHaveCount(0);await topic.getByRole('button',{name:'Clear speaking topic'}).click();await expect(topic.getByRole('button',{name:'Suggest topic',exact:true})).toBeVisible();
});

test('every DaisyUI dropdown opens downward and constrains its own scrolling', async ({ page }) => {
  await mockSession(page);
  await page.goto('/#settings');
  const trigger = page.getByRole('combobox', { name: 'Popup frequency' });
  await trigger.scrollIntoViewIfNeeded();
  await trigger.click();
  const options = page.getByRole('listbox', { name: 'Popup frequency' });
  await expect(options).toBeVisible();
  const geometry = await options.evaluate((el) => ({
    listTop: el.getBoundingClientRect().top,
    triggerBottom: document
      .querySelector('[aria-label="Popup frequency"][role="combobox"]')
      .getBoundingClientRect().bottom,
    listBottom: el.getBoundingClientRect().bottom,
    viewportBottom: window.innerHeight,
    scroll: getComputedStyle(el).overflowY,
  }));
  expect(geometry.listTop).toBeGreaterThanOrEqual(geometry.triggerBottom);
  expect(geometry.listBottom).toBeLessThanOrEqual(geometry.viewportBottom + 2);
  expect(geometry.scroll).toBe('auto');
});

test('sidebar/navbar seam is removed in desktop shell', async ({ page }) => {
  await mockSession(page);
  await page.goto('/#studio');
  await expect(page.locator('#studio')).toBeVisible();
  const values = await page.evaluate(() => ({
    sidebarRight: getComputedStyle(document.querySelector('.sidebar-desktop')).borderRightWidth,
    brandBottom: getComputedStyle(document.querySelector('.sidebar-desktop .sidebar-header'))
      .borderBottomWidth,
    navbarBottom: getComputedStyle(document.querySelector('.workspace-topbar')).borderBottomWidth,
  }));
  expect(values).toEqual({ sidebarRight: '0px', brandBottom: '0px', navbarBottom: '0px' });
});

test('mark and undo affect only the selected daily word',async({page})=>{
 const api=await mockSession(page);await page.goto('/#vocabulary');
 const rows=page.locator('.vocab-word-rows [data-scroll-selection-row]'),detail=page.locator('.vocab-word-detail');
 await expect(rows).toHaveCount(10);const names=await rows.locator('strong').allTextContents();
 const mark=async i=>{await rows.nth(i).click();await expect(detail.locator('h2')).toHaveText(names[i]);await detail.getByRole('button',{name:'Mark practiced',exact:true}).click()};
 await mark(0);await expect.poll(()=>api.dailyWrites()).toBe(1);expect(api.getState().practicedWords).toEqual([names[0].toLowerCase()]);
 await rows.nth(2).click();await expect(detail.getByRole('button',{name:'Mark practiced',exact:true})).toBeEnabled();
 await mark(1);await expect.poll(()=>api.dailyWrites()).toBe(2);expect(api.getState().practicedWords).toEqual(names.slice(0,2).map(n=>n.toLowerCase()));
 await rows.nth(0).click();await detail.getByRole('button',{name:'Undo practice',exact:true}).click();await expect.poll(()=>api.dailyWrites()).toBe(3);
 expect(api.getState().practicedWords).toEqual([names[1].toLowerCase()]);await rows.nth(1).click();await expect(detail.getByRole('button',{name:'Undo practice',exact:true})).toBeVisible();
});

test('pronunciation dropdown includes only Google English voices, never novelty voices', async ({
  page,
}) => {
  await mockSession(page);
  await page.addInitScript(() => {
    const voices = [
      { name: 'Cellos', lang: 'en-US', voiceURI: 'voice-cello', localService: true },
      { name: 'Boing', lang: 'en-US', voiceURI: 'voice-boing', localService: true },
      {
        name: 'Google US English',
        lang: 'en-US',
        voiceURI: 'voice-google-us',
        localService: false,
      },
      {
        name: 'Google UK English Female',
        lang: 'en-GB',
        voiceURI: 'voice-google-uk',
        localService: false,
      },
      { name: 'Google español', lang: 'es-ES', voiceURI: 'voice-google-es', localService: false },
    ];
    Object.defineProperty(window.speechSynthesis, 'getVoices', {
      configurable: true,
      value: () => voices,
    });
  });
  await page.goto('/#settings');
  await page.getByRole('button',{name:'Voice',exact:true}).click();
  const picker = page.getByRole('combobox', { name: 'Google voice' });
  await expect(picker).toContainText('Automatic');
  await picker.click();
  const options = page.getByRole('listbox', { name: 'Google voice' });
  await expect(options.getByRole('option', { name: /Google US English/ })).toBeVisible();
  await expect(options.getByRole('option', { name: /Google UK English Female/ })).toBeVisible();
  await expect(options.getByRole('option')).toHaveCount(5);
  await expect(options).not.toContainText('Cellos');
  await expect(options).not.toContainText('Boing');
  await expect(options).not.toContainText('es-ES');
});
