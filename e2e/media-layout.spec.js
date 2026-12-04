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
  await page.getByRole('button',{name:'Workspace appearance',exact:true}).click();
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


test('delete confirmation is padded, accessible and safely cancellable in light mode', async ({ page }) => {
  await mockLibrary(page);
  await page.goto('/#recordings');
  await page.getByRole('button', { name: /View recording Video check/i }).click();
  const review = page.getByRole('dialog').last();
  await expect(review).toBeVisible();
  await review.getByRole('button', { name: /delete/i }).first().click();
  const dialog = page.getByRole('dialog', { name: 'Delete recording confirmation' });
  await expect(dialog).toBeVisible();
  const cancel = dialog.getByRole('button', { name: 'Cancel', exact: true });
  const remove = dialog.getByRole('button', { name: 'Delete permanently' });
  await expect(cancel).toBeFocused();
  await expect(remove).toBeEnabled();
  const layout = await dialog.locator('.delete-confirm-actions').evaluate(node => ({
    display: getComputedStyle(node).display,
    padding: parseFloat(getComputedStyle(node).paddingLeft),
    gap: parseFloat(getComputedStyle(node).gap),
  }));
  expect(layout.display).toBe('flex');
  expect(layout.padding).toBeGreaterThanOrEqual(14);
  expect(layout.gap).toBeGreaterThanOrEqual(8);
  await cancel.click();
  await expect(dialog).toHaveCount(0);
});


test('video library and review never expose browser-native video controls', async ({ page }) => {
  await mockLibrary(page);
  await page.route('**/api/recordings/*/media', route => route.fulfill({ status: 404, body: '' }));
  await page.goto('/#recordings');
  const cardVideo = page.locator('.video-session-card video').first();
  await expect(cardVideo).toBeAttached();
  expect(await cardVideo.evaluate(node => node.controls)).toBe(false);
  await page.getByRole('button', { name: /View recording Video check/i }).click();
  const dialog = page.getByRole('dialog', { name: 'Recording details' });
  await expect(dialog).toBeVisible();
  expect(await dialog.locator('video').evaluate(node => node.controls)).toBe(false);
  await dialog.getByRole('tab', { name: 'Watch muted' }).click();
  expect(await dialog.locator('video').evaluate(node => node.muted)).toBe(true);
});
