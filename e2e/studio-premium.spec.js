import { test, expect } from '@playwright/test';

const preferences = {
  enabled: false,
  words: true,
  phrases: true,
  questions: true,
  intervalSeconds: 45,
  displaySeconds: 12,
  presentation: 'card',
  pauseDuringRecording: true,
};

async function mockAccount(page) {
  await page.route('**/api/status', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        connected: true,
        oauthConfigured: true,
        user: { id: 'studio-polish', name: 'Studio QA', email: 'qa@test.invalid' },
      }),
    }),
  );
  await page.route('**/api/settings', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(preferences),
    }),
  );
  await page.route('**/api/recordings', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: '[]',
    }),
  );
}

for (const viewport of [
  { width: 1440, height: 900 },
  { width: 820, height: 1000 },
  { width: 390, height: 844 },
]) {
  test(
    'Studio keeps a 16:9 preview, accessible controls and no horizontal overflow at ' +
      viewport.width +
      'px',
    async ({ page }) => {
      await mockAccount(page);
      await page.setViewportSize(viewport);
      await page.goto('/#studio');
      await expect(page.getByRole('heading',{name:'Video Recorder',exact:true})).toBeVisible();
      await expect(page.getByText('Camera preview')).toBeVisible();
      await expect(page.getByRole('button', { name: 'Start recording' })).toBeDisabled();
      await expect(page.getByRole('button', { name: 'Enable camera', exact: true })).toBeVisible();
      await expect(
        page.getByRole('region', { name: 'Speaking topic' }),
      ).toBeVisible();
      await expect(page.getByRole('button',{name:'Suggest topic',exact:true})).toBeVisible();
      if(viewport.width<768){
        await page.getByRole('button',{name:'Enable camera',exact:true}).click();
        await expect(page.getByRole('button',{name:'Start recording',exact:true})).toBeEnabled({timeout:15000});
      }
      const ratio = await page.locator('#studio .studio-preview').evaluate((el) => {
        const { width, height } = el.getBoundingClientRect();
        return width / height;
      });
      expect(ratio).toBeGreaterThan(1.74);
      expect(ratio).toBeLessThan(1.82);
      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(scrollWidth).toBeLessThanOrEqual(viewport.width + 2);
    },
  );
}

test('Device options open and close, and AI consent is explicitly opt-in', async ({ page }) => {
  await mockAccount(page);
  await page.goto('/#studio');
  await expect(page.locator('#studio .studio-ai-consent')).toHaveCount(0);
  const privacy = page.getByRole('button', { name: 'Transcription information' });
  await expect(privacy).toHaveAttribute('aria-expanded', 'false');
  await privacy.click();
  await expect(privacy).toHaveAttribute('aria-expanded', 'true');
  const information=page.getByRole('dialog',{name:'AI feedback preferences'});
  await expect(information.getByText(/Transcription is required for saved practice sessions/)).toBeVisible();
  await expect(information.getByRole('checkbox')).toHaveCount(0);
  await page.getByRole('button',{name:'Close AI feedback preferences'}).click();
  await expect(information).toHaveCount(0);
  const devices = page.getByLabel('Recording controls',{exact:true}).getByRole('button', { name: 'Devices', exact:true });
  await devices.click();
  await expect(page.getByRole('combobox', { name: 'Camera device' })).toBeVisible();
  await expect(page.getByRole('combobox', { name: 'Microphone device' })).toBeVisible();
  await devices.click();
  await expect(page.getByRole('combobox', { name: 'Camera device' })).toHaveCount(0);
  await page.getByRole('button',{name:'Enable camera',exact:true}).click();
  const start=page.getByRole('button',{name:'Start recording',exact:true});
  await expect(start).toBeEnabled({timeout:15000});await start.click();
  await page.waitForTimeout(1500);await page.getByRole('button',{name:'Stop recording',exact:true}).click();
  const consent=page.getByRole('checkbox',{name:/I agree to required transcription/});
  await expect(consent).not.toBeChecked({timeout:15000});
  const save=page.getByRole('button',{name:'Save to Google Drive',exact:true});
  await expect(save).toBeDisabled();await consent.check();await expect(save).toBeEnabled();
});

test('Permission-denied camera errors stay actionable and do not offer recording', async ({
  page,
}) => {
  await mockAccount(page);
  await page.addInitScript(() => {
    const mediaDevices = navigator.mediaDevices;
    if (!mediaDevices) return;
    mediaDevices.getUserMedia = () =>
      Promise.reject(new DOMException('Permission denied', 'NotAllowedError'));
  });
  await page.goto('/#studio');
  await page.getByRole('button', { name: 'Enable camera', exact: true }).click();
  await expect(
    page.getByRole('heading', { name: 'Camera connection needs attention' }),
  ).toBeVisible();
  await expect(page.getByRole('button', { name: 'Try camera again' })).toBeEnabled();
  await expect(page.getByRole('button', { name: 'Start recording' })).toBeDisabled();
});

test('Navigation dock stays near screen bottom and workspace pages share the same width', async ({
  page,
}) => {
  await mockAccount(page);
  await page.addInitScript(() => localStorage.setItem('munnicato-navigation-mode', 'dock'));
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/#studio');
  const dock = page.getByTestId('workspace-dock');
  await expect(dock).toBeVisible();
  const delta = await dock.evaluate((el) => innerHeight - el.getBoundingClientRect().bottom);
  expect(delta).toBeLessThanOrEqual(16);

  const studioWidth = await page
    .locator('.workspace-page-frame')
    .evaluate((el) => el.getBoundingClientRect().width);
  await page.getByRole('button', { name: 'Insights', exact:true }).click();
  await expect(page.locator('.workspace-page-frame')).toBeVisible();
  const insightsWidth = await page
    .locator('.workspace-page-frame')
    .evaluate((el) => el.getBoundingClientRect().width);
  expect(Math.abs(studioWidth - insightsWidth)).toBeLessThanOrEqual(2);

  await page.getByRole('button', { name: 'Settings' }).click();
  await expect(page.locator('.settings-page')).toBeVisible();
  const settingsDockDelta = await dock.evaluate(
    (el) => innerHeight - el.getBoundingClientRect().bottom,
  );
  expect(settingsDockDelta).toBeLessThanOrEqual(16);
});

test('Settings save confirmation appears beneath the sticky topbar', async ({ page }) => {
  await mockAccount(page);
  await page.goto('/#settings');
  await page.getByRole('button',{name:'Workspace appearance',exact:true}).click();
  await page.getByRole('switch', { name: 'Show tooltips' }).uncheck();
  await page.getByRole('button', { name: 'Save settings' }).click();
  const toast = page.getByText('Preferences saved',{exact:true});
  await expect(toast).toBeVisible();
  const top = await toast.evaluate((el) => el.getBoundingClientRect().top);
  const barBottom = await page
    .locator('.workspace-topbar')
    .evaluate((el) => el.getBoundingClientRect().bottom);
  expect(top).toBeGreaterThanOrEqual(barBottom);
});
