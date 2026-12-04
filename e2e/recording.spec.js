import { test, expect } from '@playwright/test';

test('mobile sidebar opens, selects a view, and closes without covering content', async ({
  page,
}) => {
  const failures = [];
  page.on('pageerror', (error) => failures.push(error.message));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#studio');
  await expect(page.getByRole('button', { name: 'Open navigation sidebar' })).toBeVisible();
  await page.getByRole('button', { name: 'Open navigation sidebar' }).click();
  const mobileNav = page.getByRole('complementary', { name: 'Mobile navigation' });
  await expect(mobileNav).toBeVisible();
  await expect
    .poll(() => mobileNav.evaluate((node) => Math.round(node.getBoundingClientRect().left)))
    .toBe(0);
  await mobileNav.getByRole('button', { name: /Better Questions/i }).click();
  await expect(page.getByRole('heading', { name: 'Better Questions', exact:true })).toBeVisible();
  await expect(mobileNav).toHaveCount(0);
  await page.getByRole('button', { name: 'Open navigation sidebar' }).click();
  await page.getByRole('button', { name: 'Close sidebar' }).click();
  await expect(mobileNav).toHaveCount(0);
  expect(failures).toEqual([]);
});

test('video recording waits for permission, finalization, review and retake', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/#studio');
  const studio = page.locator('#studio');
  const start = studio.getByRole('button', { name: /Start recording/i });
  const stop = studio.getByRole('button', { name: /Stop recording/i });
  await expect(start).toBeDisabled();
  await expect(stop).toBeDisabled();
  await expect(studio.getByRole('button',{name:'Enable camera',exact:true})).toBeVisible();
  await studio.getByRole('button', { name: 'Enable camera' }).click();
  await expect(studio.getByRole('button',{name:'Start recording',exact:true})).toBeEnabled({timeout:15000});
  await expect(start).toBeEnabled();
  await start.click();
  await expect(start).toBeDisabled();
  await expect(studio.getByText('Recording', { exact: false }).first()).toBeVisible();
  await expect(stop).toBeEnabled();
  await page.waitForTimeout(1300);
  await stop.click();
  await expect(stop).toHaveCount(0);
  await expect(studio.getByLabel('Review your recorded video')).toBeVisible({
    timeout: 15000,
  });
  await expect(studio.getByLabel('Review your recorded video')).toBeVisible();
  expect(await studio.getByLabel('Review your recorded video').evaluate(el=>el.controls)).toBe(false);
  await expect(start).toHaveCount(0);
  await expect(stop).toHaveCount(0);
  await expect(studio.getByRole('button', { name: 'Edit video' })).toBeEnabled();
  await expect(studio.getByRole('button', { name: 'Save to Google Drive' })).toBeDisabled();
  await studio.getByRole('button', { name: 'Retake' }).click();
  await expect(studio.getByRole('button',{name:'Enable camera',exact:true})).toBeVisible();
  await expect(start).toBeDisabled();
  await expect(stop).toBeDisabled();
  expect(errors).toEqual([]);
});

test('voice recording finishes and can be discarded without leaving the site', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/#voice');
  await page.getByRole('group',{name:'Capture controls'}).getByRole('button',{name:'Start voice recording',exact:true}).click();
  await expect(page.getByRole('group',{name:'Capture controls'}).getByRole('button',{name:'Stop recording',exact:true})).toBeEnabled({timeout:15000});
  await page.waitForTimeout(800);
  await page.getByRole('button', { name: 'Stop recording', exact:true }).click();
  await expect(page.getByRole('heading',{name:'Listen before you save.'})).toBeVisible({ timeout: 15000 });
  await expect(page.getByRole('slider',{name:'Seek within the voice recording'})).toBeVisible();
  await expect(page.getByRole('button',{name:'Play recording'})).toBeEnabled();
  await page.getByRole('button', { name: 'Retake' }).click();
  await expect(page.getByRole('group',{name:'Capture controls'}).getByRole('button',{name:'Start voice recording',exact:true})).toBeVisible();
  expect(errors).toEqual([]);
});

test('recorded video can be uploaded through the authenticated UI and opened in the library', async ({
  page,
}) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const id = '8a9232ab-a3f2-4f49-81eb-e77dbb8df119';
  let uploaded = false;
  await page.route('**/api/status', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ connected: true, oauthConfigured: true, user: { name: 'Test User' } }),
    }),
  );
  await page.route('**/api/recordings', (route) => {
    if (route.request().method() !== 'POST') {
      return route.fulfill({ status: 200, contentType: 'application/json', body: '[]' });
    }
    uploaded = Boolean(route.request().postDataBuffer()?.length);
    return route.fulfill({
      status: 201,
      contentType: 'application/json',
      body: JSON.stringify({
        id,
        kind: 'video',
        mime: 'video/webm',
        title: 'Free practice',
        mode: 'free',
        prompt: 'Practice speaking',
        duration: 2,
        createdAt: new Date().toISOString(),
        driveUrl: 'https://drive.google.com/file/d/example/view',
        metrics: null,
        analysis: null,
        analysisError: 'Saved without AI analysis',
      }),
    });
  });
  await page.goto('/#studio');
  const studio = page.locator('#studio');
  await studio.getByRole('button', { name: 'Enable camera' }).click();
  await expect(studio.getByRole('button',{name:'Start recording',exact:true})).toBeEnabled({timeout:15000});
  await studio.getByRole('button', { name: /Start recording/i }).click();
  await page.waitForTimeout(1000);
  await studio.getByRole('button', { name: /Stop recording/i }).click();
  await expect(studio.getByLabel('Review your recorded video')).toBeVisible({
    timeout: 15000,
  });
  const consent=studio.getByRole('checkbox',{name:/I agree to required transcription/});
  await expect(consent).not.toBeChecked();
  await expect(studio.getByRole('button',{name:'Save to Google Drive'})).toBeDisabled();
  await consent.check();
  await studio.getByRole('button', { name: 'Save to Google Drive' }).click();
  await expect(page).toHaveURL(/#recordings$/);
  await expect(page.getByText('Free practice').first()).toBeVisible();
  expect(uploaded).toBe(true);
  expect(errors).toEqual([]);
});

test('voice stop control has readable text, no dark ring and keyboard focus visibility', async ({
  page,
}) => {
  await page.goto('/#voice');
  await page.getByRole('group',{name:'Capture controls'}).getByRole('button',{name:'Start voice recording',exact:true}).click();
  const stop = page.getByRole('button', { name: 'Stop recording', exact:true });
  await expect(stop).toBeVisible({ timeout: 15000 });
  await expect(stop).toBeEnabled();
  await expect(stop).toHaveClass(/btn-outline/);
  const colors = await stop.evaluate((node) => {
    const style = getComputedStyle(node);
    return { color: style.color, background: style.backgroundColor, outline: style.outlineStyle };
  });
  const contrast=await stop.evaluate(el=>{const rgb=v=>v.match(/[\d.]+/g).map(Number);const lum=v=>rgb(v).slice(0,3).map(c=>c/255).map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4).reduce((n,c,i)=>n+c*[.2126,.7152,.0722][i],0);let bg=el;while(bg&&getComputedStyle(bg).backgroundColor==='rgba(0, 0, 0, 0)')bg=bg.parentElement;const l=[lum(getComputedStyle(el).color),lum(getComputedStyle(bg||document.body).backgroundColor)].sort((a,b)=>b-a);return(l[0]+.05)/(l[1]+.05);});
  expect(contrast).toBeGreaterThanOrEqual(4.5);
  expect(colors.outline).toBe('none');
  await stop.focus();await page.keyboard.press('Tab');await page.keyboard.press('Shift+Tab');await expect(stop).toBeFocused();
  const outline = await stop.evaluate((node) => getComputedStyle(node).outlineColor);
  expect(outline).not.toBe('rgb(0, 0, 0)');
  await stop.click();
  await expect(page.getByRole('heading',{name:'Listen before you save.'})).toBeVisible({ timeout: 15000 });
});

test('studio icon controls are disabled until camera permission and show their labels via tooltips', async ({
  page,
}) => {
  await page.goto('/#studio');
  const studio = page.locator('#studio');
  const start = studio.getByRole('button', { name: 'Start recording' });
  const stop = studio.getByRole('button', { name: 'Stop recording', exact:true });
  await expect(start).toBeDisabled();
  await expect(stop).toBeDisabled();
  await expect(studio.getByText('Enable camera first',{exact:true})).toBeVisible();
  await expect(start).toHaveAccessibleName('Start recording');
  await expect(stop).toBeDisabled();
  await studio.getByRole('button', { name: 'Enable camera' }).click();
  await expect(studio.getByRole('button',{name:'Start recording',exact:true})).toBeEnabled({timeout:15000});
  await expect(start).toBeEnabled();
  await expect(stop).toBeDisabled();
  await start.click();
  await expect(start).toBeDisabled();
  await expect(stop).toBeEnabled();
  await page.waitForTimeout(500);
  await stop.click();
  await expect(stop).toHaveCount(0);
});

test('profile opens on avatar click, shows account information and closes on escape', async ({
  page,
}) => {
  await page.route('**/api/status', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        connected: true,
        oauthConfigured: true,
        user: {
          name: 'Sample User',
          email: 'sample@example.com',
        },
      }),
    }),
  );
  await page.route('**/api/recordings', (route) =>
    route.fulfill({
      status: 503,
      contentType: 'application/json',
      body: JSON.stringify({ error: 'Storage unavailable' }),
    }),
  );
  await page.goto('/#studio');
  await expect(page.getByText('Signed in, but recordings could not load')).toHaveCount(0);
  await page.getByRole('button', { name: 'Open profile' }).click();
  await expect(page.getByRole('menu', { name: 'Profile' })).toBeVisible();
  await expect(page.getByText('sample@example.com')).toBeVisible();
  await expect(page.getByRole('menuitem', { name: 'Sign out' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('menu', { name: 'Profile' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Video Recordings',exact:true }).click();
  await expect(page.getByText(/Unable to load recordings/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Retry', exact: true })).toBeVisible();
});

test('editor flips only footage, shows filter previews and allows moving a free crop', async ({
  page,
}) => {
  await page.goto('/#studio');
  const studio = page.locator('#studio');
  await studio.getByRole('button', { name: 'Enable camera' }).click();
  await expect(studio.getByRole('button',{name:'Start recording',exact:true})).toBeEnabled({timeout:15000});
  await studio.getByRole('button', { name: 'Start recording' }).click();
  await page.waitForTimeout(1200);
  await studio.getByRole('button', { name: 'Stop recording', exact:true }).click();
  await expect(studio.getByRole('button', { name: 'Edit video' })).toBeEnabled({ timeout: 15000 });
  await studio.getByRole('button', { name: 'Edit video' }).click();
  const editor = page.getByRole('dialog', { name: 'Video editor' });
  await expect(editor.getByRole('heading', { name: 'Video editing workspace' })).toBeVisible();
  await expect(editor.getByRole('button', { name: 'Save changes' })).toBeEnabled();
  await expect(editor.getByRole('slider', { name: 'Seek video' })).toBeVisible();
  await expect(editor.locator('.video-filter-card')).toHaveCount(5);
  const preview = editor.locator('.video-editor-image');
  const playback = editor.getByRole('group',{name:'Video playback controls'});
  const originalControlTransform = await playback.evaluate((el) => getComputedStyle(el).transform);
  await editor.getByRole('button',{name:'Flip',exact:true}).click();
  await editor.getByRole('button', { name: 'Horizontal' }).click();
  await expect
    .poll(() => preview.evaluate((el) => getComputedStyle(el).transform))
    .not.toBe('none');
  expect(await playback.evaluate((el) => getComputedStyle(el).transform)).toBe(
    originalControlTransform,
  );
  await editor.getByRole('button', { name: 'Vertical' }).click();
  await editor.getByRole('button',{name:'Filters',exact:true}).click();
  await editor.getByRole('button', { name: 'Warm sepia' }).click();
  await expect(editor.getByRole('button', { name: 'Warm sepia' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await editor.getByRole('button', { name: 'Crop', exact: true }).click();
  await editor.getByRole('combobox',{name:'Crop',exact:true}).click();
  await expect(editor.getByRole('listbox', { name: 'Crop' })).toBeVisible();
  await editor.getByRole('option', { name: /Free crop/ }).click();
  const crop = editor.locator('.video-crop-selection');
  await expect(crop).toHaveClass(/is-free/);
  const before = await crop.evaluate((el) => el.style.left);
  const bounds = await crop.boundingBox();
  await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
  await page.mouse.down();
  await page.mouse.move(bounds.x + bounds.width / 2 + 25, bounds.y + bounds.height / 2 + 12, {
    steps: 4,
  });
  await page.mouse.up();
  expect(await crop.evaluate((el) => el.style.left)).not.toBe(before);
  await editor.getByRole('button', { name: 'Save changes' }).click();
  await expect(editor.getByText(/Saving changes/).first()).toBeVisible({ timeout: 10000 });
  await expect(editor).toHaveCount(0, { timeout: 25000 });
  await expect(studio.getByLabel('Review your recorded video')).toBeVisible();
  await expect(studio.getByRole('button', { name: 'Save to Google Drive' })).toBeDisabled();
});

test('studio actions use pointer cursors and keep camera preview bounded', async ({ page }) => {
  await page.setViewportSize({ width: 1525, height: 900 });
  await page.goto('/#studio');
  const studio = page.locator('#studio');
  const start = studio.getByRole('button', { name: 'Start recording' });
  const stop = studio.getByRole('button', { name: 'Stop recording', exact:true });
  await expect(start).toBeDisabled();
  await expect(stop).toBeDisabled();
  const previewWidth = await studio
    .locator('.studio-preview')
    .evaluate((node) => node.getBoundingClientRect().width);
  expect(previewWidth).toBeLessThanOrEqual(1081);
  await studio.getByRole('button', { name: 'Enable camera' }).click();
  await expect(start).toBeEnabled();
  expect(await start.evaluate((node) => getComputedStyle(node).cursor)).toBe('pointer');
  expect(await stop.evaluate((node) => getComputedStyle(node).cursor)).toBe('not-allowed');
  await start.click();
  await expect(start).toBeDisabled();
  await expect(stop).toBeEnabled();
  expect(await stop.evaluate((node) => getComputedStyle(node).cursor)).toBe('pointer');
  // Give MediaRecorder enough time to emit a complete first video chunk.
  await page.waitForTimeout(1500);
  await stop.click();
  await expect(studio.getByRole('button', { name: 'Retake' })).toBeVisible({ timeout: 15000 });
  await expect(start).toHaveCount(0);
  await expect(stop).toHaveCount(0);
});

test('record and stop controls remain anchored when recording starts', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/#studio');
  const studio = page.locator('#studio');
  await studio.getByRole('button', { name: 'Enable camera' }).click();
  const start = studio.getByRole('button', { name: 'Start recording' });
  const stop = studio.getByRole('button', { name: 'Stop recording', exact:true });
  await expect(start).toBeEnabled();
  await page.evaluate(()=>document.fonts.ready.then(()=>undefined));
  await start.click({trial:true});
  const before = await Promise.all([start.boundingBox(), stop.boundingBox()]);
  await start.click();
  await expect(stop).toBeEnabled();
  const after = await Promise.all([start.boundingBox(), stop.boundingBox()]);
  for (let i = 0; i < 2; i++) {
    expect(Math.abs(after[i].x - before[i].x)).toBeLessThanOrEqual(1);
    expect(Math.abs(after[i].y - before[i].y)).toBeLessThanOrEqual(1);
  }
  // Allow the synthetic MediaRecorder to produce a first playable chunk.
  await page.waitForTimeout(1500);
  await stop.click();
  await expect(stop).toHaveCount(0);
});

test('workspace renders a consistent light theme without shell border seams', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/#studio');
  await expect(page.locator('#studio')).toBeVisible();
  const surfaces = await page.evaluate(() => {
    const computed = (selector) => getComputedStyle(document.querySelector(selector));
    return {
      scheme: computed('html').colorScheme,
      sidebarBorder: computed('.sidebar-desktop').borderRightWidth,
      headerBorder: computed('.workspace-topbar').borderBottomWidth,
      cardBackground: computed('#studio .muni-studio-preview-card').backgroundColor,
      pageBackground: computed('#home').backgroundColor,
    };
  });
  expect(surfaces.sidebarBorder).toBe('0px');
  expect(surfaces.headerBorder).toBe('0px');
  // Both workspace canvas and media card use the light palette.
  for (const color of [surfaces.cardBackground, surfaces.pageBackground]) {
    const channels = color
      .match(/[0-9]+/g)
      .map(Number)
      .slice(0, 3);
    expect(Math.min(...channels)).toBeGreaterThan(175);
  }
});

test('video editor fits within viewport with bounded playback, filters and persistent save actions', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/#studio');
  const studio = page.locator('#studio');
  await studio.getByRole('button', { name: 'Enable camera' }).click();
  await expect(studio.getByRole('button', { name: 'Start recording' })).toBeEnabled();
  await studio.getByRole('button', { name: 'Start recording' }).click();
  await page.waitForTimeout(900);
  await studio.getByRole('button', { name: 'Stop recording', exact:true }).click();
  await studio.getByRole('button', { name: 'Edit video' }).click();
  const editor = page.getByRole('dialog', { name: 'Video editor' });
  await expect(editor.getByRole('button', { name: 'Save changes' })).toBeVisible();
  const colors = await editor.evaluate((node) => {
    const rgb = (selector) => getComputedStyle(node.querySelector(selector)).backgroundColor;
    const bounds = node.querySelector('.video-editor-footer').getBoundingClientRect();
    const playback = node.querySelector('.muni-video-controls').getBoundingClientRect();
    return {
      modal: rgb('.video-editor-modal'),
      playback: rgb('.muni-video-controls'),
      filter: rgb('.video-filter-card'),
      footer: rgb('.video-editor-footer'),
      footerBottom: bounds.bottom,
      playbackBottom: playback.bottom,
      viewport: window.innerHeight,
    };
  });
  await expect(editor).toHaveAttribute('data-theme','munnicato-light');
  const ratios=await editor.evaluate(root=>{
    const canvas=document.createElement('canvas');canvas.width=canvas.height=1;const ctx=canvas.getContext('2d',{willReadFrequently:true});
    const rgba=value=>{ctx.clearRect(0,0,1,1);ctx.fillStyle='#000';ctx.fillStyle=value;ctx.fillRect(0,0,1,1);return [...ctx.getImageData(0,0,1,1).data];};
    const blend=(fg,bg)=>fg.slice(0,3).map((c,i)=>c*fg[3]/255+bg[i]*(1-fg[3]/255));
    const lum=rgb=>rgb.map(x=>x/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4).reduce((sum,x,i)=>sum+x*[.2126,.7152,.0722][i],0);
    return ['.video-editor-heading h2','.video-editor-footer .btn-primary'].map(selector=>{
      const el=root.querySelector(selector),layers=[];for(let p=el;p;p=p.parentElement)layers.push(rgba(getComputedStyle(p).backgroundColor));
      const bg=layers.reverse().reduce((b,f)=>blend(f,b),[255,255,255]);const fg=blend(rgba(getComputedStyle(el).color),bg);const l=[lum(bg),lum(fg)].sort((a,b)=>b-a);return {selector,ratio:(l[0]+.05)/(l[1]+.05)};
    });
  });
  for(const item of ratios)expect(item.ratio,item.selector+' text contrast').toBeGreaterThanOrEqual(4.5);
  expect(colors.footerBottom).toBeLessThanOrEqual(colors.viewport);
  expect(colors.playbackBottom).toBeLessThan(colors.footerBottom);
  const cropTrigger = editor.getByRole('combobox', { name: 'Crop', exact: true });
  await cropTrigger.click();
  const cropOptions = editor.getByRole('listbox', { name: 'Crop' });
  await expect(cropOptions.getByRole('option')).toHaveCount(5);
  const animation = await cropOptions
    .getByRole('option')
    .nth(1)
    .evaluate((node) => ({
      name: getComputedStyle(node).animationName,
      delay: getComputedStyle(node).animationDelay,
      cursor: getComputedStyle(node).cursor,
    }));
  await expect(cropOptions.getByRole('option',{name:/Square/})).toBeVisible();
  expect(animation.cursor).toBe('pointer');
  await page.keyboard.press('Escape');
  await expect(cropOptions).toHaveCount(0);
});
