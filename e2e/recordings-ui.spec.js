import { test, expect } from '@playwright/test';

const record = {
  id: '8a9232ab-a3f2-4f49-81eb-e77dbb8df119',
  kind: 'video',
  mime: 'video/webm',
  title: 'Free practice',
  mode: 'free',
  prompt: 'Speak about anything on your mind.',
  duration: 2,
  createdAt: '2026-11-22T12:30:00.000Z',
  driveUrl: 'https://drive.google.com/file/d/example/view',
  metrics: null,
  analysis: null,
  analysisError: 'Recording saved without AI analysis, as requested.',
};

async function mockLibrary(page) {
  await page.route('**/api/status', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        connected: true,
        oauthConfigured: true,
        user: { name: 'Example User', email: 'example@example.com' },
      }),
    }),
  );
  await page.route('**/api/recordings', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify([record]),
    }),
  );
  await page.route('**/api/recordings/*/media', (route) =>
    route.fulfill({
      status: 503,
      contentType: 'application/json',
      body: JSON.stringify({ error: 'Simulated media failure' }),
    }),
  );
}

test('corrupt saved recordings show playback error and retry instead of silently staying at zero', async ({
  page,
}) => {
  await mockLibrary(page);
  // The HTTP retry contract is exercised separately below. Feed a corrupt
  // Blob to the real HTMLVideoElement to test the browser's decoder/error
  // event independently of Chromium's intercepted range-request behavior.
  let mediaRequests=0;
  await page.route('**/api/recordings/'+record.id+'/media',route=>{
    mediaRequests++;
    return route.fulfill({status:503,contentType:'application/json',json:{error:'Temporary media outage'}});
  });
  await page.goto('/#recordings');
  await page.getByRole('button', { name: 'View recording Free practice',exact:true }).click();
  const details = page.getByRole('dialog', { name: 'Recording details',exact:true });
  await expect(details).toBeVisible();
  await details.getByRole('tab',{name:'Original',exact:true}).click();
  const video=details.locator('video.recording-video');
  await expect(video).toHaveCount(1);
  const mediaUrl='/api/recordings/'+record.id+'/media';
  await expect(video).toHaveAttribute('src',mediaUrl);
  await expect.poll(()=>mediaRequests).toBeGreaterThan(0);

  const decodeCorruptMedia=async()=>{
    await video.evaluate(async element=>{
      const url=URL.createObjectURL(new Blob(['not a valid WebM recording'],{type:'video/webm'}));
      try{
        await new Promise((resolve,reject)=>{
          const timeout=setTimeout(()=>{element.removeEventListener('error',onError);reject(new Error('Browser did not reject corrupt media'));},5000);
          function onError(){clearTimeout(timeout);resolve();}
          element.addEventListener('error',onError,{once:true});
          element.src=url;
          element.load();
        });
      }finally{URL.revokeObjectURL(url);}
    });
    await expect.poll(()=>video.evaluate(el=>el.error?.code)).toBeGreaterThan(0);
    await expect(details.locator('.recording-preview-error')).toBeVisible({timeout:5000});
    await expect(details.locator('.recording-preview-error')).toContainText(/could not be opened|could not be decoded|recording stream was unavailable|preview unavailable/i);
  };
  await decodeCorruptMedia();
  const retry=details.getByRole('button',{name:'Retry',exact:true});
  await expect(retry).toBeVisible();
  const previousRequests=mediaRequests;
  await retry.click();
  await expect(video).toHaveAttribute('src',mediaUrl);
  await expect.poll(()=>mediaRequests).toBeGreaterThan(previousRequests);
  await decodeCorruptMedia();
  await expect(
    details
      .locator('.recording-details-header')
      .getByRole('button', { name: 'Close recording details' }),
  ).toBeVisible();
});

test('temporary media outage offers recovery even if the browser retries the stream', async ({page}) => {
  // The slow-preview policy intentionally waits 20 seconds for Drive before
  // offering recovery. Allow enough time to verify that policy without sleeps.
  test.setTimeout(45000);
  await mockLibrary(page);
  let attempts=0;
  await page.route('**/api/recordings/'+record.id+'/media',route=>{
    attempts++;
    return route.fulfill({status:503,contentType:'application/json',json:{error:'Temporary media outage'}});
  });
  await page.goto('/#recordings');
  await page.getByRole('button',{name:'View recording Free practice',exact:true}).click();
  const details=page.getByRole('dialog',{name:'Recording details'});
  await details.getByRole('tab',{name:'Original',exact:true}).click();
  await expect.poll(()=>attempts).toBeGreaterThan(0);
  const recovery=details.getByRole('button',{name:'Retry',exact:true}).or(details.getByRole('button',{name:'Retry preview',exact:true}));
  await expect(recovery).toBeVisible({timeout:25000});
  const before=attempts;
  await recovery.click();
  await expect.poll(()=>attempts).toBeGreaterThan(before);
  await expect(details.getByRole('button',{name:'Close recording details',exact:true})).toBeVisible();
});

test('recording deletion requires confirmation and cancel does not delete', async ({ page }) => {
  await mockLibrary(page);
  let deleted = false;
  await page.route('**/api/recordings/*', (route) => {
    if (route.request().method() === 'DELETE') {
      deleted = true;
      return route.fulfill({ status: 200, body: '{"ok":true}', contentType: 'application/json' });
    }
    return route.continue();
  });
  await page.goto('/#recordings');
  await page.getByRole('button', { name: 'View recording Free practice' }).click();
  await page
    .getByRole('dialog', { name: 'Recording details' })
    .getByRole('button', { name: 'Delete recording' })
    .click();
  const confirm = page.getByRole('dialog', { name: 'Delete recording confirmation' });
  await expect(confirm).toBeVisible();
  await expect(confirm.getByText('Free practice')).toBeVisible();
  const modalColors = await confirm.evaluate((node) => {
    const selectors = [
      '.delete-confirm-modal',
      '.delete-confirm-actions',
      '.delete-confirm-cancel',
      '.delete-confirm-action',
    ];
    const canvas=document.createElement('canvas');canvas.width=canvas.height=1;const ctx=canvas.getContext('2d',{willReadFrequently:true});
    const rgba=value=>{ctx.clearRect(0,0,1,1);ctx.fillStyle='#000';ctx.fillStyle=value;ctx.fillRect(0,0,1,1);return [...ctx.getImageData(0,0,1,1).data];};
    const blend=(fg,bg)=>fg.slice(0,3).map((c,i)=>c*fg[3]/255+bg[i]*(1-fg[3]/255));
    const lum=rgb=>rgb.map(x=>x/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4).reduce((sum,x,i)=>sum+x*[.2126,.7152,.0722][i],0);
    return selectors.map((selector) => {
      const element = node.querySelector(selector);
      const style = getComputedStyle(element);
      const layers=[];for(let p=element;p;p=p.parentElement)layers.push(rgba(getComputedStyle(p).backgroundColor));
      const background=layers.reverse().reduce((bg,fg)=>blend(fg,bg),[255,255,255]);
      const foreground=blend(rgba(style.color),background);
      const l=[lum(background),lum(foreground)].sort((a,b)=>b-a);
      return {
        selector,
        background: style.backgroundColor,
        foreground: style.color,
        cursor: style.cursor,
        contrast:(l[0]+.05)/(l[1]+.05),
      };
    });
  });
  for (const color of modalColors) {
    expect(color.contrast,color.selector+' readable text').toBeGreaterThanOrEqual(4.5);
    expect(
      color.cursor === 'pointer' ||
        color.selector.includes('modal') ||
        color.selector.includes('actions'),
    ).toBe(true);
  }
  expect(modalColors[2].foreground).not.toBe(modalColors[2].background);
  expect(modalColors[3].foreground).not.toBe(modalColors[3].background);

  await confirm.getByRole('button', { name: 'Cancel' }).click();
  await expect(confirm).toHaveCount(0);
  expect(deleted).toBe(false);
});

test('recording dialog header stays visible and page background has no abrupt bottom transition', async ({
  page,
}) => {
  await mockLibrary(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/#recordings');
  await expect(page.getByRole('heading',{name:'Video Recordings',exact:true})).toBeVisible();
  const pageColors = await page.evaluate(() => ({
    app: getComputedStyle(document.querySelector('.workspace-shell')).backgroundColor,
    main: getComputedStyle(document.querySelector('#home')).backgroundColor,
    body: getComputedStyle(document.body).backgroundColor,
    mainBottom: document.querySelector('#home').getBoundingClientRect().bottom,
  }));
  expect(pageColors.app).not.toBe('rgba(0, 0, 0, 0)');
  expect(pageColors.main).not.toBe('rgba(0, 0, 0, 0)');
  expect(pageColors.mainBottom).toBeGreaterThanOrEqual(870);
  expect(pageColors.mainBottom).toBeLessThanOrEqual(900);
  await page.getByRole('button', { name: 'View recording Free practice' }).click();
  const modal = page.locator('.recording-details-modal');
  const body = modal.locator('.recording-details-body');
  await body.evaluate((node) => {
    node.scrollTop = node.scrollHeight;
  });
  await expect(
    modal
      .locator('.recording-details-header')
      .getByRole('button', { name: 'Close recording details' }),
  ).toBeVisible();
  const geometry = await modal.evaluate((node) => {
    const head = node.querySelector('.recording-details-header').getBoundingClientRect();
    const body = node.querySelector('.recording-details-body').getBoundingClientRect();
    return { headTop: head.top, bodyTop: body.top, modalTop: node.getBoundingClientRect().top };
  });
  expect(geometry.headTop).toBeGreaterThanOrEqual(geometry.modalTop);
  expect(geometry.bodyTop).toBeGreaterThan(geometry.headTop);
});

test('all actionable areas display pointer cursor, including icons, modal tabs and dropdown options', async ({
  page,
}) => {
  await mockLibrary(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/#recordings');
  const checkHand = async (locator) => {
    await expect(locator).toBeVisible();
    const actual = await locator.evaluate((node) => getComputedStyle(node).cursor);
    // Once the visible hand is active, the underlying OS cursor is hidden.
    expect(['pointer', 'none']).toContain(actual);
    const svg = locator.locator('svg').first();
    if (await svg.count()) {
      const iconCursor = await svg.evaluate((node) => getComputedStyle(node).cursor);
      expect(['pointer', 'none']).toContain(iconCursor);
    }
  };
  await checkHand(page.getByRole('button', { name: 'Refresh' }));
  await checkHand(page.getByRole('button', { name: 'View recording Free practice' }));
  await checkHand(
    page
      .locator('.recordings-grid .recording-media')
      .getByRole('button', { name: /Load recording preview|Retry/ }),
  );
  await checkHand(page.getByRole('link', { name: /Drive/ }).first());
  await checkHand(page.getByRole('button', { name: 'Collapse sidebar' }));
  await checkHand(page.getByRole('button', { name: /Voice Recorder/i }));
  await page.getByRole('button', { name: 'View recording Free practice' }).click();
  const dialog = page.getByRole('dialog', { name: 'Recording details' });
  await checkHand(dialog.getByRole('tab', { name: 'Original' }));
  await checkHand(dialog.getByRole('tab', { name: 'Listen only' }));
  await checkHand(dialog.getByRole('tab', { name: 'Transcript' }));
  await checkHand(dialog.getByRole('button', { name: 'Delete recording' }));
  await dialog.getByRole('button', { name: 'Delete recording' }).click();
  await checkHand(
    page
      .getByRole('dialog', { name: 'Delete recording confirmation' })
      .getByRole('button', { name: 'Cancel' }),
  );
  await checkHand(
    page
      .getByRole('dialog', { name: 'Delete recording confirmation' })
      .getByRole('button', { name: 'Delete permanently' }),
  );
});

test('sidebar omits redundant WORKSPACE label and retains navigation categories', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/#recordings');
  const sidebar = page.getByRole('complementary', { name: 'Workspace navigation' });
  await expect(sidebar.locator('.sidebar-workspace-label')).toHaveCount(0);
  await expect(sidebar.getByText('Recording studio', { exact: true })).toBeVisible();
  await expect(sidebar.getByText('Language skills', { exact: true })).toBeVisible();
  await expect(sidebar.getByText('Your activity', { exact: true })).toBeVisible();
});

test('hovered delete controls expose a hand cursor at the actual hit target', async ({ page }) => {
  await mockLibrary(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/#recordings');
  await page.getByRole('button', { name: 'View recording Free practice' }).click();
  await page
    .getByRole('dialog', { name: 'Recording details' })
    .getByRole('button', { name: 'Delete recording' })
    .click();
  const dialog = page.getByRole('dialog', { name: 'Delete recording confirmation' });
  for (const name of ['Cancel', 'Delete permanently', 'Close confirmation']) {
    const button = dialog.getByRole('button', { name });
    await expect(button).toBeVisible();
    const bounds = await button.boundingBox();
    await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
    const hit = await page.evaluate(
      ({ x, y }) => {
        const element = document.elementFromPoint(x, y);
        return {
          cursor: element ? getComputedStyle(element).cursor : null,
          button:
            element?.closest('button')?.getAttribute('aria-label') ||
            element?.closest('button')?.textContent?.trim() ||
            null,
        };
      },
      { x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height / 2 },
    );
    expect(hit.cursor, name + ': native cursor').toBe('pointer');
    expect(hit.button, name + ': hit target').toContain(name);
    await button.click({trial:true});
    await expect(page.getByTestId('pointer-hand')).toHaveCount(0);
  }
});

test('recording skeleton stays visible until the API finishes and then reveals cards', async ({
  page,
}) => {
  await page.route('**/api/status', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        connected: true,
        oauthConfigured: true,
        user: { name: 'Example User', email: 'example@example.com' },
      }),
    }),
  );
  let releaseRequest;
  const gate = new Promise((resolve) => {
    releaseRequest = resolve;
  });
  await page.route('**/api/recordings', async (route) => {
    await gate;
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify([record]),
    });
  });
  await page.goto('/#recordings');
  const library = page.locator('#library');
  const skeleton = page.getByRole('status', { name: 'Loading your recordings' });
  await expect(skeleton).toBeVisible();
  await expect(library).toHaveAttribute('aria-busy', 'true');
  await expect(skeleton.locator('.recording-skeleton-card')).toHaveCount(3);
  await expect(page.getByRole('button', { name: 'Loading recordings' })).toBeDisabled();
  await expect(page.getByRole('button', { name: 'View recording Free practice' })).toHaveCount(0);
  await expect.poll(() => typeof releaseRequest).toBe('function');
  releaseRequest();
  await expect(skeleton).toHaveCount(0);
  await expect(library).toHaveAttribute('aria-busy', 'false');
  await expect(page.getByRole('button', { name: 'View recording Free practice' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Refresh' })).toBeEnabled();
});

test('refresh uses the same skeleton, then preserves previous recordings on failure', async ({
  page,
}) => {
  await page.route('**/api/status', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        connected: true,
        oauthConfigured: true,
        user: { name: 'Example User', email: 'example@example.com' },
      }),
    }),
  );
  let holdRefresh = false;
  let releaseRefresh;
  const gate = new Promise((resolve) => {
    releaseRefresh = resolve;
  });
  await page.route('**/api/recordings', async (route) => {
    if (!holdRefresh)
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([record]),
      });
    await gate;
    return route.fulfill({
      status: 503,
      contentType: 'application/json',
      body: JSON.stringify({ error: 'Service unavailable' }),
    });
  });
  await page.goto('/#recordings');
  await expect(page.getByRole('button', { name: 'View recording Free practice' })).toBeVisible();
  holdRefresh = true;
  await page.getByRole('button', { name: 'Refresh' }).click();
  await expect(page.getByRole('status', { name: 'Loading your recordings' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Loading recordings' })).toBeDisabled();
  await expect.poll(() => typeof releaseRefresh).toBe('function');
  releaseRefresh();
  await expect(page.getByRole('status', { name: 'Loading your recordings' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'View recording Free practice' })).toBeVisible();
  await expect(page.getByText(/Unable to refresh recordings/)).toBeVisible();
});
