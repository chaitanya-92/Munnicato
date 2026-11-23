import { test, expect } from '@playwright/test';

test('native mouse cursors remain visible across studio, navigation, profile and disabled actions', async ({
  page,
}) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.route('**/api/status', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        connected: true,
        oauthConfigured: true,
        user: { id: '10001', name: 'Test User', email: 'test@example.com' },
      }),
    }),
  );
  await page.route('**/api/recordings', (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', body: '[]' }),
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

  await page.goto('/#studio');
  const camera = page.getByRole('button', { name: 'Enable camera' });
  await expect(camera).toBeVisible();
  await camera.hover();
  expect(await camera.evaluate((node) => getComputedStyle(node).cursor)).toBe('pointer');

  const sidebar = page.getByRole('button', { name: 'Voice Recorder' });
  await sidebar.hover();
  expect(await sidebar.evaluate((node) => getComputedStyle(node).cursor)).toBe('pointer');

  const startRecording = page.getByRole('button', { name: 'Start recording' });
  await expect(startRecording).toBeDisabled();
  expect(await startRecording.evaluate((node) => getComputedStyle(node).cursor)).toBe(
    'not-allowed',
  );

  await page.getByRole('button', { name: 'Open profile' }).click();
  const settings = page.getByRole('menuitem', { name: 'Settings' });
  await expect(settings).toBeVisible();
  expect(await settings.evaluate((node) => getComputedStyle(node).cursor)).toBe('pointer');

  await settings.click();
  await expect(page).toHaveURL(/#settings$/);
  await expect(page.getByRole('heading', { name: 'Settings', exact: true })).toBeVisible();
  await expect(page.locator('.munnicato-pointer-hand')).toHaveCount(0);
  await expect(page.locator('html')).not.toHaveAttribute('data-munnicato-pointer-hand', 'true');

  await page.getByRole('button', { name: 'Video Recordings' }).click();
  const recordingSearch = page.getByRole('searchbox', { name: 'Search recordings' });
  await expect(recordingSearch).toBeVisible();
  expect(await recordingSearch.evaluate((node) => getComputedStyle(node).cursor)).toBe('text');

  expect(errors).toEqual([]);
});
