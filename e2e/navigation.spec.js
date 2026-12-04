import { test, expect } from '@playwright/test';

test('Munnicato renders without React runtime errors and navigates between views', async ({
  page,
}) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/#studio');
  await expect(page.locator('#studio')).toBeVisible();
  await expect(page.getByRole('heading',{name:'Video Recorder',exact:true})).toBeVisible();
  await expect(page.getByRole('button', { name: /Start recording/i })).toBeVisible();

  await page.getByRole('button', { name: 'Vocabulary', exact:true }).click();
  await expect(page.getByRole('heading', { name: 'Vocabulary' })).toBeVisible();
  await expect(page.getByText('Mark practiced').first()).toBeVisible();

  await page.getByRole('button', { name: /Better Questions/i }).click();
  await expect(page.getByRole('heading', { name: 'Better Questions',exact:true })).toBeVisible();

  await page.getByRole('button', { name: 'Communication Coach',exact:true }).click();
  await expect(page.getByRole('heading', { name: 'Communication Coach',exact:true })).toBeVisible();

  await page.getByRole('button', { name: /^Insights/i }).click();
  await expect(page.getByRole('heading',{name:'Insights',exact:true})).toBeVisible();

  await page.getByRole('button', { name: 'Video Recordings',exact:true }).click();
  await expect(page.getByRole('heading', { name: 'Video Recordings',exact:true })).toBeVisible();

  await page.getByRole('button', { name: /Voice Recorder/i }).click();
  await expect(page.getByRole('heading', { name: 'Voice Recorder' })).toBeVisible();
  expect(errors).toEqual([]);
});

test('sidebar can collapse and expand without losing selected view', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/#vocabulary');
  await expect(page.getByRole('heading',{name:'Vocabulary',exact:true})).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Vocabulary' })).toBeVisible();
  await page.getByRole('button', { name: 'Collapse sidebar' }).click();
  await expect(page.getByRole('button', { name: 'Expand sidebar' })).toBeVisible();
  await page.getByRole('button', { name: 'Expand sidebar' }).click();
  await expect(page.getByRole('heading', { name: 'Vocabulary' })).toBeVisible();
  expect(errors).toEqual([]);
});

test('sidebar remains pinned while long Coach content scrolls, both expanded and collapsed', async ({
  page,
}) => {
  await page.goto('/#coach');
  await expect(page.getByRole('heading',{name:'Communication Coach',exact:true})).toBeVisible();
  const sidebar = page.getByRole('complementary', { name: 'Workspace navigation' });
  await expect(sidebar).toBeVisible();
  const topBefore = await sidebar.evaluate((element) => element.getBoundingClientRect().top);
  await page.locator('#home').evaluate(el=>{el.scrollTop=el.scrollHeight});
  await expect.poll(()=>page.locator('#home').evaluate(el=>el.scrollTop)).toBeGreaterThan(100);
  expect(await page.evaluate(()=>window.scrollY)).toBe(0);
  await expect
    .poll(() => sidebar.evaluate((element) => element.getBoundingClientRect().top))
    .toBeCloseTo(topBefore, 0);
  await expect(sidebar.getByRole('button', { name: 'Video Recorder',exact:true })).toBeVisible();
  await page.getByRole('button', { name: 'Collapse sidebar' }).click();
  await expect(sidebar.getByRole('button', { name: 'Video Recorder',exact:true })).toBeVisible();
  await expect
    .poll(() => sidebar.evaluate((element) => element.getBoundingClientRect().top))
    .toBeCloseTo(topBefore, 0);
  await page.getByRole('button', { name: 'Expand sidebar' }).click();
  await expect(sidebar.getByRole('button', { name: 'Communication Coach',exact:true })).toHaveAttribute(
    'aria-current',
    'page',
  );
});

test('Coach practice lets the user choose video or audio without losing the prompt', async ({
  page,
}) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/#coach');
  await expect(page.getByRole('heading',{name:'Communication Coach',exact:true})).toBeVisible();
  const card=page.locator('.exercise-card').first();
  await expect(card).toBeVisible();
  const prompt=await card.locator('p').innerText();
  await card.getByRole('button',{name:/Explore /}).click();
  const modal=page.getByRole('dialog',{name:/^Coach /});
  await expect(modal).toContainText(prompt);
  await modal.getByRole('button',{name:'Record audio',exact:true}).click();
  await expect(page).toHaveURL(/#voice$/);
  await expect(page.getByRole('region',{name:'Speaking topic'})).toContainText(prompt);
  await page.getByRole('button',{name:'Communication Coach',exact:true}).click();
  await page.locator('.exercise-card').first().getByRole('button',{name:/Explore /}).click();
  await modal.getByRole('button',{name:'Record video',exact:true}).click();
  await expect(page).toHaveURL(/#studio$/);
  await expect(page.getByRole('region',{name:'Speaking topic'})).toContainText(prompt);
  expect(errors).toEqual([]);
});

test('practice format chooser can cancel with Escape', async ({ page }) => {
  await page.goto('/#coach');
  await expect(page.getByRole('heading',{name:'Communication Coach',exact:true})).toBeVisible();
  await page.locator('.exercise-card').first().getByRole('button',{name:/Explore /}).click();
  await expect(page.getByRole('dialog',{name:/^Coach /})).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog',{name:/^Coach /})).toHaveCount(0);
  await expect(page).toHaveURL(/#coach$/);
});

test('sidebar padding and width remain consistent in expanded and collapsed states', async ({
  page,
}) => {
  await page.goto('/#studio');
  await expect(page.locator('#studio')).toBeVisible();
  const sidebar = page.getByRole('complementary', { name: 'Workspace navigation' });
  await expect(sidebar).toBeVisible();

  const expanded = await sidebar.evaluate((node) => ({
    width: Math.round(node.getBoundingClientRect().width),
    scrollable: node.scrollHeight > node.clientHeight,
    overflowX: getComputedStyle(node.querySelector('nav')).overflowX,
  }));
  expect(expanded.width).toBe(240);
  expect(expanded.scrollable).toBe(false);
  expect(expanded.overflowX).toBe('hidden');
  await expect(sidebar.getByText('Recording studio', { exact: true })).toBeVisible();
  await expect(sidebar.getByText('Language skills', { exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'Collapse sidebar' }).click();
  await expect
    .poll(() => sidebar.evaluate((node) => Math.round(node.getBoundingClientRect().width)))
    .toBe(64);
  const compactScrollable = await sidebar.evaluate((node) => node.scrollHeight > node.clientHeight);
  expect(compactScrollable).toBe(false);
  await expect(sidebar.getByRole('button', { name: 'Video Recorder',exact:true })).toHaveAttribute(
    'aria-current',
    'page',
  );

  await page.getByRole('button', { name: 'Expand sidebar' }).click();
  await expect
    .poll(() => sidebar.evaluate((node) => Math.round(node.getBoundingClientRect().width)))
    .toBe(240);
});

test('studio, sidebar and device controls fit desktop and mobile without horizontal overflow', async ({
  page,
}) => {
  for (const viewport of [
    { width: 1440, height: 900 },
    { width: 390, height: 844 },
  ]) {
    await page.setViewportSize(viewport);
    await page.goto('/#studio');
  await expect(page.locator('#studio')).toBeVisible();
    const studio = page.locator('#studio');
    await expect(studio).toBeVisible();
    await expect(page.getByRole('button', { name: /Start recording/i })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Enable camera' })).toBeVisible();
    await page.locator('.studio-capture-dock').getByRole('button',{name:'Devices',exact:true}).click();
    await expect(page.getByRole('combobox', { name: 'Camera device' })).toBeVisible();
    await expect(page.getByRole('combobox', { name: 'Microphone device' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog',{name:'Recording device settings'})).toHaveCount(0);
    await expect
      .poll(() =>
        page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1),
      )
      .toBe(true);
    if (viewport.width >= 768) {
      const sidebar = page.getByRole('complementary', { name: 'Workspace navigation' });
      const inset = await sidebar
        .locator('.sidebar-nav-item')
        .first()
        .evaluate((item) => {
          const side = item.closest('aside');
          return item.getBoundingClientRect().left - side.getBoundingClientRect().left;
        });
      expect(inset).toBeGreaterThanOrEqual(10);
      await expect(sidebar.getByRole('button', { name: 'Video Recorder',exact:true })).toHaveAttribute(
        'aria-current',
        'page',
      );
    }
  }
});

test('navigation stays usable on a short desktop viewport without spilling sideways', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1024, height: 600 });
  await page.goto('/#studio');
  await expect(page.locator('#studio')).toBeVisible();
  const sidebar = page.getByRole('complementary', { name: 'Workspace navigation' });
  await expect(sidebar).toBeVisible();
  const checkNavFits = async () =>
    sidebar.evaluate((node) => {
      const nav = node.querySelector('.sidebar-navigation');
      return (
        nav.scrollWidth <= nav.clientWidth + 2 &&
        [...node.querySelectorAll('.sidebar-nav-item')].every((item) => {
          const button = item.getBoundingClientRect();
          const aside = node.getBoundingClientRect();
          return button.left >= aside.left - 2 && button.right <= aside.right + 2;
        })
      );
    });
  await expect(sidebar.getByRole('button', { name: 'Video Recordings',exact:true })).toBeVisible();
  await expect.poll(checkNavFits).toBe(true);
  await page.locator('.workspace-topbar').getByRole('button', { name: 'Collapse sidebar' }).click();
  await expect(sidebar.getByRole('button', { name: 'Video Recordings',exact:true })).toBeVisible();
  await expect.poll(checkNavFits).toBe(true);
  await sidebar.getByRole('button', { name: 'Video Recordings',exact:true }).click();
  await expect(page.getByRole('heading', { name: 'Video Recordings',exact:true })).toBeVisible();
});

test('Studio is centered inside the workspace with contained gutters across desktop widths',async({page})=>{
 for(const width of [1024,1440,1920]){
  await page.setViewportSize({width,height:900});await page.goto('/#studio');await expect(page.locator('#studio')).toBeVisible();
  const g=await page.evaluate(()=>{const side=document.querySelector('.sidebar-desktop').getBoundingClientRect(),main=document.querySelector('#home').getBoundingClientRect(),studio=document.querySelector('#studio').getBoundingClientRect(),capture=document.querySelector('#studio .muni-studio-column').getBoundingClientRect();return {mainGap:main.left-side.right, left:studio.left-main.left,right:main.right-studio.right,captureCenter:capture.left+capture.width/2,studioCenter:studio.left+studio.width/2,overflow:document.documentElement.scrollWidth-innerWidth};});
  expect(g.mainGap).toBeGreaterThanOrEqual(0);expect(g.mainGap).toBeLessThanOrEqual(40);expect(g.left).toBeGreaterThanOrEqual(0);expect(g.right).toBeGreaterThanOrEqual(0);expect(Math.abs(g.left-g.right)).toBeLessThanOrEqual(4);expect(Math.abs(g.captureCenter-g.studioCenter)).toBeLessThanOrEqual(4);expect(g.overflow).toBeLessThanOrEqual(1);
 }
});

test('Sidebar navigation labels and compact icons remain aligned', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/#studio');
  await expect(page.locator('#studio')).toBeVisible();
  const sidebar = page.getByRole('complementary', { name: 'Workspace navigation' });
  await expect(sidebar.locator('.sidebar-workspace-label')).toHaveCount(0);
  const expandedInset = await sidebar
    .locator('.sidebar-nav-item')
    .first()
    .evaluate(
      (node) =>
        node.getBoundingClientRect().left - node.closest('aside').getBoundingClientRect().left,
    );
  expect(expandedInset).toBeGreaterThanOrEqual(8);
  await page.getByRole('button', { name: 'Collapse sidebar' }).click();
  const compact = await sidebar
    .locator('.sidebar-nav-item')
    .first()
    .evaluate((node) => {
      const button = node.getBoundingClientRect();
      const icon = node.querySelector('svg').getBoundingClientRect();
      return Math.abs(button.left + button.width / 2 - (icon.left + icon.width / 2));
    });
  expect(compact).toBeLessThanOrEqual(2);
});

test('all root navigation destinations remain reachable and centered in collapsed rail', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/#voice');
  const sidebar = page.getByRole('complementary', { name: 'Workspace navigation' });
  const items = sidebar.locator('.sidebar-nav-item');
  await expect(items).toHaveCount(29);
  await expect(sidebar.getByRole('button', { name: /Voice Recorder/i })).toHaveAttribute(
    'aria-current',
    'page',
  );

  await page.locator('.workspace-topbar').getByRole('button', { name: 'Collapse sidebar' }).click();
  await expect
    .poll(() => sidebar.evaluate((node) => Math.round(node.getBoundingClientRect().width)))
    .toBe(64);
  await expect(items).toHaveCount(29);
  const geometry=[];
  for(const item of await items.all()){
    await item.scrollIntoViewIfNeeded();
    geometry.push(await item.evaluate((node)=>{
      const button = node.getBoundingClientRect();
      const icon = node.querySelector('svg').getBoundingClientRect();
      const aside = node.closest('aside').getBoundingClientRect();
      return {
        buttonCenter: button.left + button.width / 2,
        iconCenter: icon.left + icon.width / 2,
        asideCenter: aside.left + aside.width / 2,
        visible: button.top >= aside.top && button.bottom <= aside.bottom,
      };
    }));
  }
  for (const position of geometry) {
    expect(position.visible).toBe(true);
    expect(Math.abs(position.buttonCenter - position.asideCenter)).toBeLessThanOrEqual(2);
    expect(Math.abs(position.iconCenter - position.buttonCenter)).toBeLessThanOrEqual(2);
  }
  await sidebar.getByRole('button', { name: 'Communication Coach',exact:true }).click();
  await expect(page.getByRole('heading', { name: 'Communication Coach',exact:true })).toBeVisible();
  await page.locator('.workspace-topbar').getByRole('button', { name: 'Expand sidebar' }).click();
  await expect(sidebar.getByRole('button', { name: 'Communication Coach',exact:true })).toHaveAttribute(
    'aria-current',
    'page',
  );
});

test('sidebar contains its own vertical navigation scroll at regular desktop height', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/#coach');
  await expect(page.getByRole('heading',{name:'Communication Coach',exact:true})).toBeVisible();
  const sidebar = page.getByRole('complementary', { name: 'Workspace navigation' });
  const expanded = await sidebar.evaluate((node) => ({
    scrollHeight: node.scrollHeight,
    clientHeight: node.clientHeight,
    navOverflow: getComputedStyle(node.querySelector('nav')).overflowY,
  }));
  expect(expanded.scrollHeight).toBeLessThanOrEqual(expanded.clientHeight);
  expect(expanded.navOverflow).toBe('auto');
  await sidebar.getByRole('button',{name:'Settings',exact:true}).scrollIntoViewIfNeeded();
  await expect(sidebar.getByRole('button',{name:'Settings',exact:true})).toBeInViewport();
  expect(await page.evaluate(()=>window.scrollY)).toBe(0);
  await page.locator('.workspace-topbar').getByRole('button', { name: 'Collapse sidebar' }).click();
  const collapsed = await sidebar.evaluate((node) => ({
    scrollHeight: node.scrollHeight,
    clientHeight: node.clientHeight,
  }));
  expect(collapsed.scrollHeight).toBeLessThanOrEqual(collapsed.clientHeight);
});

test('desktop navbar joins the sidebar with no top gap and brand lives inside sidebar', async ({
  page,
}) => {
  for (const collapsed of [false, true]) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/#vocabulary');
  await expect(page.getByRole('heading',{name:'Vocabulary',exact:true})).toBeVisible();
    const sidebar = page.getByRole('complementary', { name: 'Workspace navigation' });
    if (collapsed) {
      await page
        .locator('.workspace-topbar')
        .getByRole('button', { name: 'Collapse sidebar' })
        .click();
      await expect
        .poll(() => sidebar.evaluate((node) => Math.round(node.getBoundingClientRect().width)))
        .toBe(64);
    }
    await expect(sidebar.getByRole('button', { name: 'Munnicato home' })).toBeVisible();
    await expect(page.locator('.workspace-topbar .logo-link')).toBeHidden();
    const bounds = await page.evaluate(() => {
      const sidebar = document.querySelector('.sidebar-desktop').getBoundingClientRect();
      const topbar = document.querySelector('.workspace-topbar').getBoundingClientRect();
      const toggle = document.querySelector('.topbar-sidebar-toggle').getBoundingClientRect();
      const main = document.querySelector('#home').getBoundingClientRect();
      return { sidebar, topbar, toggle, main };
    });
    expect(Math.abs(bounds.sidebar.top - bounds.topbar.top)).toBeLessThanOrEqual(1);
    expect(Math.abs(bounds.sidebar.right - bounds.topbar.left)).toBeLessThanOrEqual(1);
    expect(Math.abs(bounds.sidebar.right - bounds.main.left)).toBeLessThanOrEqual(1);
    expect(bounds.toggle.left).toBeGreaterThanOrEqual(bounds.sidebar.right);
    expect(bounds.toggle.right).toBeLessThan(bounds.topbar.right);
    expect(bounds.toggle.top).toBeGreaterThanOrEqual(bounds.topbar.top);
    expect(bounds.toggle.bottom).toBeLessThanOrEqual(bounds.topbar.bottom);
    expect(bounds.sidebar.width).toBe(collapsed ? 64 : 240);
  }
});

test('mobile navbar retains logo and navigation without desktop sidebar gap', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#vocabulary');
  await expect(page.getByRole('heading',{name:'Vocabulary',exact:true})).toBeVisible();
  await expect(page.locator('.workspace-topbar .logo-link')).toBeVisible();
  await expect(page.getByRole('complementary', { name: 'Workspace navigation' })).toBeHidden();
  const layout = await page.evaluate(() => ({
    headerLeft: document.querySelector('.workspace-topbar').getBoundingClientRect().left,
    mainLeft: document.querySelector('#home').getBoundingClientRect().left,
    documentWidth: document.documentElement.scrollWidth,
    viewportWidth: window.innerWidth,
  }));
  expect(layout.headerLeft).toBe(0);
  expect(layout.mainLeft).toBeLessThanOrEqual(8);
  expect(layout.documentWidth).toBeLessThanOrEqual(layout.viewportWidth + 1);
});

test('desktop chrome places a compact header toggle immediately outside sidebar, with matching dark surfaces', async ({
  page,
}) => {
  for (const collapsed of [false, true]) {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/#coach');
  await expect(page.getByRole('heading',{name:'Communication Coach',exact:true})).toBeVisible();
    if (collapsed) {
      await page
        .locator('.workspace-topbar')
        .getByRole('button', { name: 'Collapse sidebar' })
        .click();
      await expect
        .poll(() =>
          page
            .locator('.sidebar-desktop')
            .evaluate((node) => Math.round(node.getBoundingClientRect().width)),
        )
        .toBe(64);
    }
    const dimensions = await page.evaluate(() => {
      const aside = document.querySelector('.sidebar-desktop').getBoundingClientRect();
      const header = document.querySelector('.workspace-topbar').getBoundingClientRect();
      const toggle = document.querySelector('.topbar-sidebar-toggle').getBoundingClientRect();
      const asideBg = getComputedStyle(document.querySelector('.sidebar-desktop')).backgroundColor;
      const headerBg = getComputedStyle(
        document.querySelector('.workspace-topbar'),
      ).backgroundColor;
      return {
        apart: Math.abs(header.left - aside.right),
        top: Math.abs(header.top - aside.top),
        buttonInset: toggle.left - header.left,
        buttonHeight: toggle.height,
        asideBg,
        headerBg,
      };
    });
    expect(dimensions.apart).toBeLessThanOrEqual(1);
    expect(dimensions.top).toBeLessThanOrEqual(1);
    expect(dimensions.buttonInset).toBeGreaterThanOrEqual(8);
    expect(dimensions.buttonInset).toBeLessThanOrEqual(20);
    expect(dimensions.buttonHeight).toBe(32);
    expect(dimensions.asideBg).toBe(dimensions.headerBg);
    await expect(page.locator('.workspace-topbar .topbar-breadcrumb-page')).toHaveText('Communication Coach');
  }
});

test('favicon points to actual Munnicato branding asset', async ({ page }) => {
  await page.goto('/#studio');
  await expect(page.locator('#studio')).toBeVisible();
  const icon = page.locator('link[rel="icon"]');
  await expect(icon).toHaveAttribute('href', '/favicon.svg');
  const response = await page.request.get('/favicon.svg');
  expect(response.ok()).toBe(true);
  expect(await response.text()).toContain('<svg');
});

test('desktop studio preview and controls fit in one browser viewport', async ({ page }) => {
  await page.setViewportSize({ width: 1525, height: 900 });
  await page.goto('/#studio');
  await expect(page.locator('#studio')).toBeVisible();
  const fit = await page.evaluate(() => {
    const preview = document.querySelector('#studio .studio-preview').getBoundingClientRect();
    const actions = document.querySelector('#studio .studio-capture-dock').getBoundingClientRect();
    const root = document.querySelector('#studio').getBoundingClientRect();
    return {
      previewWidth: preview.width,
      previewBottom: preview.bottom,
      actionsBottom: actions.bottom,
      rootBottom: root.bottom,
      viewport: innerHeight,
    };
  });
  expect(fit.previewWidth).toBeLessThanOrEqual(790);
  expect(fit.actionsBottom).toBeLessThan(fit.viewport - 25);
  expect(fit.rootBottom).toBeLessThanOrEqual(fit.viewport + 4);
});

test('header and sidebar share the same surface with no dividing borders', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/#vocabulary');
  await expect(page.getByRole('heading',{name:'Vocabulary',exact:true})).toBeVisible();
  const layout = await page.evaluate(() => {
    const head = getComputedStyle(document.querySelector('.workspace-topbar'));
    const side = getComputedStyle(document.querySelector('.sidebar-desktop'));
    return {
      headColor: head.backgroundColor,
      sideColor: side.backgroundColor,
      borderTop: head.borderBottomWidth,
      borderSide: side.borderRightWidth,
    };
  });
  expect(layout.headColor).toBe(layout.sideColor);
  expect(layout.borderTop).toBe('0px');
  expect(layout.borderSide).toBe('0px');
});

test('connected account uses a discreet Drive status beside clickable profile', async ({
  page,
}) => {
  await page.route('**/api/status', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        connected: true,
        oauthConfigured: true,
        user: { name: 'Test User', email: 'test@example.com' },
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
  await page.goto('/#studio');
  await expect(page.locator('#studio')).toBeVisible();
  await expect(page.getByRole('button',{name:'Open profile'})).toBeVisible();
  await expect(page.locator('.workspace-topbar .badge-success')).toHaveCount(0);
  const profile = page.getByRole('button', { name: 'Open profile' });
  expect(await profile.evaluate((el) => getComputedStyle(el).cursor)).toBe('pointer');
  await profile.click();
  await expect(page.getByRole('menu', { name: 'Profile' })).toBeVisible();
  await expect(page.getByRole('menu',{name:'Profile'})).toContainText('Google Drive connected');
});

test('Insights practice modes are readable in the current light workspace',async({page})=>{
 await page.setViewportSize({width:1440,height:900});await page.goto('/#insights');
 const panel=page.locator('.insight-observatory-panel').filter({has:page.getByRole('heading',{name:'Practice modes',exact:true})});const rows=panel.locator('.insight-slot');await expect(rows).toHaveCount(5);
 for(const row of await rows.all()){
  const ratio=await row.evaluate(el=>{const parse=c=>(c.match(/[\d.]+/g)||[]).map(Number);const lum=rgb=>rgb.slice(0,3).map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((n,v,i)=>n+v*[.2126,.7152,.0722][i],0);const fg=parse(getComputedStyle(el).color);let bg=el;while(bg&&getComputedStyle(bg).backgroundColor==='rgba(0, 0, 0, 0)')bg=bg.parentElement;const l=[lum(fg),lum(parse(getComputedStyle(bg||document.body).backgroundColor))].sort((a,b)=>b-a);return (l[0]+.05)/(l[1]+.05);});
  expect(ratio).toBeGreaterThanOrEqual(4.5);
 }
 const header=page.locator('.workspace-topbar'),sidebar=page.locator('.sidebar-desktop');expect(await header.evaluate(el=>getComputedStyle(el).backgroundColor)).toBe(await sidebar.evaluate(el=>getComputedStyle(el).backgroundColor));
});

test('interactive controls use pointer cursors across every workspace page', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const route of [
    'studio',
    'voice',
    'coach',
    'vocabulary',
    'questions',
    'insights',
    'recordings',
  ]) {
    await page.goto('/#' + route);
    const mismatches = await page.evaluate(() => {
      const selectors = [
        'button:not(:disabled):not([aria-disabled="true"])',
        'a[href]:not([aria-disabled="true"])',
        'select:not(:disabled)',
        '[role="button"]:not([aria-disabled="true"])',
        '[role="tab"]:not([aria-disabled="true"])',
        '[role="menuitem"]:not([aria-disabled="true"])',
      ].join(',');
      return [...document.querySelectorAll(selectors)]
        .filter((node) => {
          const box = node.getBoundingClientRect();
          return box.width > 0 && box.height > 0 && getComputedStyle(node).visibility !== 'hidden';
        })
        .filter((node) => getComputedStyle(node).cursor !== 'pointer')
        .map((node) => ({
          tag: node.tagName,
          label: (node.getAttribute('aria-label') || node.textContent || '').trim().slice(0, 80),
          cursor: getComputedStyle(node).cursor,
        }))
        .slice(0, 12);
    });
    expect(mismatches, 'Invalid cursor on #' + route + ': ' + JSON.stringify(mismatches)).toEqual(
      [],
    );
  }
});

test('enabled click targets really receive pointer hits across workspace routes', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const route of [
    'studio',
    'voice',
    'coach',
    'vocabulary',
    'questions',
    'insights',
    'recordings',
  ]) {
    await page.goto('/#' + route);
    await expect(page.locator('[data-workspace-route="'+route+'"]')).toBeVisible();
    const targets = await page.evaluate(() => {
      const nodes = [
        ...document.querySelectorAll(
          [
            '.workspace-topbar button:not(:disabled)',
            '.sidebar-desktop button:not(:disabled)',
            '#home button:not(:disabled)',
            '#home a[href]',
          ].join(','),
        ),
      ];
      return nodes
        .map((node) => {
          const b = node.getBoundingClientRect();
          if (
            b.width < 14 ||
            b.height < 14 ||
            b.top < 0 ||
            b.bottom > innerHeight ||
            b.left < 0 ||
            b.right > innerWidth
          )
            return null;
          if (getComputedStyle(node).visibility !== 'visible') return null;
          const x = b.left + b.width / 2;
          const y = b.top + b.height / 2;
          // A row clipped by its own scrollport cannot be clicked until scrolled into view.
          for(let p=node.parentElement;p;p=p.parentElement){const style=getComputedStyle(p),r=p.getBoundingClientRect();if(/auto|scroll|hidden|clip/.test(style.overflowY)&&(y<r.top||y>=r.bottom))return null;if(/auto|scroll|hidden|clip/.test(style.overflowX)&&(x<r.left||x>=r.right))return null;}
          const hit = document.elementFromPoint(x, y);
          return {
            name: (node.getAttribute('aria-label') || node.textContent || '').trim().slice(0, 60),
            target: hit?.tagName || 'none',
            hitIsInsideControl: node.contains(hit),
            cursor: hit ? getComputedStyle(hit).cursor : 'none',
          };
        })
        .filter(Boolean);
    });
    expect(targets.length, 'No actionable hit targets on #' + route).toBeGreaterThan(4);
    const misses = targets.filter((item) => !item.hitIsInsideControl || item.cursor !== 'pointer');
    expect(misses, 'Mouse hit-target mismatch on #' + route).toEqual([]);
  }
});

test('native pointer cursor reaches real navigation targets across workspace pages',async({page})=>{
 await page.setViewportSize({width:1440,height:900});
 for(const route of ['studio','voice','coach','vocabulary','questions','insights','recordings']){
  await page.goto('/#'+route);await expect(page.locator('[data-workspace-route="'+route+'"]')).toBeVisible();
  const button=page.locator('.sidebar-desktop .sidebar-nav-item').first();await button.hover();await expect(button).toHaveCSS('cursor','pointer');await button.click({trial:true});
  const hit=await button.evaluate(el=>{const r=el.getBoundingClientRect(),node=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return el.contains(node)&&getComputedStyle(node).cursor==='pointer';});expect(hit).toBe(true);
  await expect(page.getByTestId('pointer-hand')).toHaveCount(0);
 }
});

test('disabled studio recording controls never trigger the pointer hand', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/#studio');
  await expect(page.locator('#studio')).toBeVisible();
  const start = page.getByRole('button', { name: 'Start recording' });
  await expect(start).toBeDisabled();
  const box = await start.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await expect(start).toHaveCSS('cursor','not-allowed');
  await expect(page.getByTestId('pointer-hand')).toHaveCount(0);
});
