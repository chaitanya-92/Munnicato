import { test, expect } from '@playwright/test';

async function mockLibrary(page) {
  await page.route('**/api/status', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        connected: true,
        oauthConfigured: true,
        user: { id: 'media-smoke', name: 'Media Smoke', email: 'media@test.invalid' },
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
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify([
        {
          id: '11111111-1111-4111-8111-111111111111',
          kind: 'audio',
          title: 'Sound check',
          mime: 'audio/webm',
          mode: 'free',
          createdAt: '2026-11-23T07:00:00.000Z',
          duration: 3,
        },
        {
          id: '22222222-2222-4222-8222-222222222222',
          kind: 'video',
          title: 'Video check',
          mime: 'video/webm',
          mode: 'free',
          createdAt: '2026-11-23T07:00:00.000Z',
          duration: 3,
        },
      ]),
    }),
  );
  await page.route('**/api/recordings/*/media', (route) =>
    route.fulfill({
      status: 404,
      body: '',
    }),
  );
}

test('audio player never clips its retry and help text after a stream error', async ({ page }) => {
  await mockLibrary(page);
  await page.goto('/#audio-recordings');
  const player = page.locator('.recording-audio-player').first();
  await expect(player).toBeVisible();
  expect(await player.evaluate((node) => getComputedStyle(node).aspectRatio)).toBe('auto');
  await page.getByRole('button', { name: 'Play audio' }).click();
  await expect(player.getByRole('alert')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Retry audio' })).toBeVisible();
  const layout = await player.evaluate((element) => ({
    contentHeight: element.querySelector('.recording-audio-content').scrollHeight,
    playerHeight: element.clientHeight,
    fullHeight: element.scrollHeight,
  }));
  expect(layout.playerHeight).toBeGreaterThanOrEqual(layout.contentHeight - 1);
  expect(layout.playerHeight).toBeGreaterThanOrEqual(layout.fullHeight - 1);
});

test('two compact Settings actions appear only when changed, above viewport edge', async ({
  page,
}) => {
  await mockLibrary(page);
  await page.goto('/#settings');
  const dock = page.locator('.settings-save-dock');
  await expect(dock).toHaveCount(0);
  await page.getByRole('switch', { name: 'Show tooltips' }).uncheck();
  await expect(dock).toBeVisible();
  await expect(page.getByRole('group', { name: 'Save learning settings' })).toBeVisible();
  await expect(dock.locator('button')).toHaveCount(2);
  await expect(page.locator('.settings-savebar')).toHaveCount(0);
  const bottom = await dock.evaluate((node) =>
    Math.abs(window.innerHeight - node.getBoundingClientRect().bottom),
  );
  expect(bottom).toBeLessThanOrEqual(26);
  const padding = await page
    .locator('.settings-page')
    .evaluate((el) => parseFloat(getComputedStyle(el).paddingBottom));
  expect(padding).toBeGreaterThanOrEqual(70);
  await page.getByRole('button', { name: 'Save settings' }).click();
  await expect(dock).toHaveCount(0);
});
