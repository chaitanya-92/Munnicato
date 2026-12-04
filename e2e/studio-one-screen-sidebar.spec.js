import { test, expect } from '@playwright/test';

async function mockAccount(page) {
  await page.route('**/api/status', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        connected: true,
        oauthConfigured: true,
        user: { id: 'studio-compact', name: 'Studio QA', email: 'qa@example.invalid' },
      }),
    }),
  );
  await page.route('**/api/settings', (route) =>
    route.fulfill({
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
    }),
  );
  await page.route('**/api/recordings', (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', body: '[]' }),
  );
}

for (const viewport of [
  { width: 1440, height: 900 },
  { width: 1525, height: 796 },
  { width: 1366, height: 768 },
  { width: 1280, height: 720 },
]) {
  test(
    'Video Recorder fits a single desktop viewport at ' + viewport.width + '×' + viewport.height,
    async ({ page }) => {
      await mockAccount(page);
      await page.setViewportSize(viewport);
      await page.goto('/#studio');

      await expect(page.locator('#studio .studio-page-heading')).toHaveCount(0);
      await expect(page.getByRole('heading',{name:'Video Recorder',exact:true})).toBeVisible();
      await expect(page.getByRole('button', { name: 'Enable camera', exact: true })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Start recording' })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Transcription information' })).toBeVisible();
      await expect(page.locator('#studio .studio-ai-consent')).toHaveCount(0);
      await expect(
        page.getByRole('region', { name: 'Speaking topic' }),
      ).toBeVisible();

      const dimensions = await page.evaluate(() => ({
        mainOverflow: getComputedStyle(document.querySelector('#home')).overflowY,
        mainScroll: document.querySelector('#home').scrollHeight-document.querySelector('#home').clientHeight,
        documentHeight: document.scrollingElement.scrollHeight,
        viewportHeight: innerHeight,
        captureBottom: document
          .querySelector('#studio .studio-capture-dock')
          .getBoundingClientRect().bottom,
        guideBottom: document.querySelector('#studio .muni-studio-topic').getBoundingClientRect()
          .bottom,
        topbarBottom: document.querySelector('.workspace-topbar').getBoundingClientRect().bottom,
      }));
      expect(dimensions.mainOverflow).toBe('auto');
      expect(dimensions.mainScroll).toBeLessThanOrEqual(2);
      expect(dimensions.documentHeight).toBeLessThanOrEqual(dimensions.viewportHeight + 12);
      expect(dimensions.captureBottom).toBeLessThanOrEqual(dimensions.viewportHeight - 6);
      expect(dimensions.guideBottom).toBeLessThanOrEqual(dimensions.viewportHeight - 6);

      const preview = page.locator('#studio .studio-preview');
      const ratio = await preview.evaluate((node) => {
        const box = node.getBoundingClientRect();
        return box.width / box.height;
      });
      expect(ratio).toBeGreaterThan(1.75);
      expect(ratio).toBeLessThan(1.81);
    },
  );
}

test('Topic selection is replaceable, clearable and never requests camera access',async({page})=>{
 await mockAccount(page);await page.setViewportSize({width:1440,height:900});await page.goto('/#studio');
 const topic=page.getByRole('region',{name:'Speaking topic'});
 await topic.getByRole('button',{name:'Suggest topic',exact:true}).click();
 const before=await topic.locator('p').innerText();await topic.getByRole('button',{name:'New topic',exact:true}).click();await expect(topic.locator('p')).not.toHaveText(before);
 await topic.getByRole('button',{name:'Clear speaking topic'}).click();await expect(topic.getByRole('button',{name:'Suggest topic',exact:true})).toBeEnabled();
 await expect(page.getByRole('button',{name:'Start recording',exact:true})).toBeDisabled();await expect(page.getByRole('button',{name:'Enable camera',exact:true})).toBeVisible();
 await page.reload();await expect(topic.getByRole('button',{name:'Suggest topic',exact:true})).toBeEnabled();
});

test('Expanded and collapsed sidebar keep icons centered with a single borderless active surface', async ({
  page,
}) => {
  await mockAccount(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/#studio');

  const rail = page.locator('.sidebar-desktop');
  await expect(rail).toBeVisible();
  const expand = page.getByRole('button', { name: 'Expand sidebar' });
  if (await expand.isVisible()) await expand.click();
  await expect(rail).not.toHaveClass(/is-collapsed/);
  await expect(rail.locator('.sidebar-group-label').first()).toBeVisible();

  const active = rail.locator('.sidebar-nav-item[aria-current="page"]');
  await expect(active).toHaveCount(1);
  await expect(active).toHaveCSS('border-top-width', '0px');
  await expect(active.locator('.motion-pill-active')).toHaveCSS('border-top-width', '0px');

  await page.getByRole('button', { name: 'Collapse sidebar' }).click();
  await expect(rail).toHaveClass(/is-collapsed/);
  await page.waitForTimeout(260);
  const alignment = await rail
    .locator('.sidebar-nav-item')
    .first()
    .evaluate((button) => {
      const icon = button.querySelector('svg').getBoundingClientRect();
      const rect = button.getBoundingClientRect();
      return {
        delta: Math.abs(icon.left + icon.width / 2 - (rect.left + rect.width / 2)),
        buttonRight: rect.right,
        railRight: button.closest('.sidebar-desktop').getBoundingClientRect().right,
      };
    });
  expect(alignment.delta).toBeLessThanOrEqual(2);
  expect(alignment.buttonRight).toBeLessThanOrEqual(alignment.railRight);
  await expect(rail.locator('.sidebar-nav-label').first()).toHaveCSS('max-width', '0px');

  await page.getByRole('button', { name: 'Expand sidebar' }).click();
  await expect(rail).not.toHaveClass(/is-collapsed/);
  await expect(active).toHaveCSS('border-top-width', '0px');
});

test('Mobile keeps a natural scroll and the speaking topic remains clearable', async ({ page }) => {
  await mockAccount(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#studio');
  const topic=page.getByRole('region',{name:'Speaking topic'});
  await topic.getByRole('button',{name:'Suggest topic',exact:true}).click();
  await topic.getByRole('button',{name:'Clear speaking topic'}).click();
  await expect(topic.getByRole('button',{name:'Suggest topic',exact:true})).toBeEnabled();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  expect(overflow).toBeLessThanOrEqual(2);
});
