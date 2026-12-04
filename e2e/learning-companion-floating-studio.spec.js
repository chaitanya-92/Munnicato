import { test, expect } from '@playwright/test';

const prefs = {
  enabled: true,
  words: true,
  phrases: true,
  questions: true,
  intervalSeconds: 20,
  displaySeconds: 12,
  presentation: 'card',
  pauseDuringRecording: true,
};
async function account(page, learning = prefs) {
  await page.route('**/api/status', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        connected: true,
        oauthConfigured: true,
        user: { id: 'companion-qa', name: 'Companion Tester', email: 'qa@test.invalid' },
      }),
    }),
  );
  await page.route('**/api/settings', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(learning),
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
test('learning suggestion arrives as a collapsed, persistent companion and expands on demand', async ({
  page,
}) => {
  await account(page);
  await page.goto('/#studio');
  const companion = page.getByRole('complementary', { name: 'Learning Companion' });
  await expect(companion).toBeVisible({ timeout: 12000 });
  await expect(companion).toHaveClass(/is-collapsed/);
  await expect(companion.getByRole('button', { name: 'Open Learning Companion' })).toBeVisible();
  await expect(companion.locator('.learning-nudge-meaning')).toHaveCount(0);
  await companion.getByRole('button', { name: 'Open Learning Companion' }).click();
  await expect(companion).toHaveClass(/is-expanded/);
  await expect(companion.locator('.learning-nudge-meaning')).not.toBeEmpty();
  await expect(companion.locator('.learning-nudge-example')).not.toBeEmpty();
  await expect(
    companion.getByRole('progressbar', { name: 'Learning suggestion time remaining' }),
  ).toBeVisible();
  await companion.getByRole('button', { name: 'Collapse Learning Companion' }).click();
  await expect(companion).toHaveClass(/is-collapsed/);
  await expect(page.locator('.learning-nudge-overlay')).toHaveCount(1);
});
test('manual Settings preview works when reminders are off and closes on demand', async ({
  page,
}) => {
  await account(page, { ...prefs, enabled: false });
  await page.goto('/#settings');
  await expect(page.getByRole('switch', { name: 'Continuous learning pop-ups' })).not.toBeChecked();
  await page.getByRole('button', { name: 'Show sample pop-up' }).click();
  const preview = page.getByRole('region', { name: 'Learning Companion sample' });
  await expect(preview).toBeVisible();
  await expect(page.locator('.learning-nudge-overlay')).toHaveCount(0);
  await preview.getByRole('button', { name: 'Close preview' }).click();
  await expect(preview).toHaveCount(0);
});

test('companion can be muted without disabling settings, while ticker remains a separate mode', async ({
  page,
}) => {
  await account(page);
  await page.goto('/#studio');
  const capsule = page.getByRole('complementary', { name: 'Learning Companion' });
  await expect(capsule).toBeVisible({ timeout: 12000 });
  await capsule.getByRole('button', { name: 'Mute Learning Companion for 15 minutes' }).click();
  await expect(capsule).toHaveClass(/is-collapsed/);
  await expect(capsule.getByText('Reminders muted · tap to review')).toBeVisible();
  await capsule.getByRole('button', { name: 'Resume Learning Companion reminders' }).click();
  await expect(
    capsule.getByRole('button', { name: 'Mute Learning Companion for 15 minutes' }),
  ).toBeVisible();
  await page.goto('/#settings');
  await expect(page.getByRole('switch', { name: 'Continuous learning pop-ups' })).toBeChecked();
});
for (const viewport of [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
]) {
  test(
    'Devices and AI morph within one floating panel without changing Studio geometry at ' +
      viewport.width,
    async ({ page }) => {
      await account(page, { ...prefs, enabled: false });
      await page.setViewportSize(viewport);
      await page.goto('/#studio');
      const dock = page.locator('#studio .studio-capture-dock');
      const preview = page.locator('#studio .studio-preview');
      await expect(preview).toBeVisible();
      const devices = page.getByRole('button', { name: 'Devices' });
      // Establish the initial geometry only after web fonts settle. The
      // interaction must preserve that geometry, including exact scrollTop.
      await page.evaluate(()=>document.fonts.ready.then(()=>undefined));
      await devices.scrollIntoViewIfNeeded();
      await devices.click({trial:true});
      const original = await preview.boundingBox();
      const dockBefore = await dock.boundingBox();
      const scrollBefore=await page.locator('#home').evaluate(el=>el.scrollTop);
      const feedback = page.getByRole('button', { name: 'Transcription information' });
      await devices.click();
      const panel = page.getByRole('dialog', { name: 'Recording device settings' });
      await expect(panel).toBeVisible();
      await expect(panel.getByRole('combobox', { name: 'Camera device' })).toBeVisible();
      await expect(panel.getByRole('combobox', { name: 'Microphone device' })).toBeVisible();
      await expect(page.locator('.studio-floating-panel')).toHaveCount(1);
      if (viewport.width < 700) {
        await panel.getByRole('button', { name: 'AI feedback' }).click();
      } else {
        await feedback.click();
      }
      const ai = page.getByRole('dialog', { name: 'AI feedback preferences' });
      await expect(ai).toBeVisible();
      await expect(panel).toHaveCount(0);
      await expect(page.locator('.studio-floating-panel')).toHaveCount(1);
      await expect(ai.getByText(/Transcription is required for saved practice sessions/)).toBeVisible();
      await expect(ai.getByRole('checkbox')).toHaveCount(0);
      await page.keyboard.press('Escape');
      await expect(ai).toHaveCount(0);
      await expect(feedback).toBeFocused();
      const after = await preview.boundingBox();
      const dockAfter = await dock.boundingBox();
      expect(await page.locator('#home').evaluate(el=>el.scrollTop)).toBe(scrollBefore);
      expect(Math.abs(after.width - original.width)).toBeLessThan(2);
      expect(Math.abs(after.height - original.height)).toBeLessThan(2);
      expect(Math.abs(dockAfter.y - dockBefore.y)).toBeLessThan(2);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
      ).toBeLessThanOrEqual(2);
    },
  );
}
test('Studio panel closes on an outside click without changing the recording UI', async ({
  page,
}) => {
  await account(page, { ...prefs, enabled: false });
  await page.goto('/#studio');
  await page.getByRole('button', { name: 'Devices' }).click();
  await expect(page.getByRole('dialog', { name: 'Recording device settings' })).toBeVisible();
  await page.getByRole('heading',{name:'Video Recorder',exact:true}).click();
  await expect(page.getByRole('dialog', { name: 'Recording device settings' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Start recording' })).toBeDisabled();
});
