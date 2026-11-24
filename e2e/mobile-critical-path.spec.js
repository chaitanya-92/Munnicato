import { expect, test } from '@playwright/test';

test('public mobile landing paints readable hero without loading workspace data or WebGL', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  const errors = [],
    requests = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('request', (request) => requests.push(new URL(request.url()).pathname));
  await page.route('**/api/status', (route) =>
    route.fulfill({
      json: {
        connected: true,
        oauthConfigured: true,
        user: { id: 'mobile-perf', name: 'Mobile Tester' },
      },
    }),
  );
  await page.route('**/api/settings', (route) => route.fulfill({ json: { enabled: false } }));
  await page.route('**/api/recordings', (route) => route.fulfill({ json: [] }));
  await page.goto('/#welcome');
  const hero = page.getByRole('heading', { name: /Speak with clarity/ });
  await expect(hero).toBeVisible();
  await expect(page.locator('.ml-hero-text')).toHaveCSS('opacity', '1');
  await expect(page.locator('.ml-static-voice-orb')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Open workspace' })).toBeVisible();
  expect(requests.filter((path) => path === '/api/settings' || path === '/api/recordings')).toEqual(
    [],
  );
  expect(requests.some((path) => /\/App\.jsx$|\/Strands\.jsx$/.test(path))).toBe(false);
  await expect(page.locator('.ml-performance-orb canvas')).toHaveCount(0);
  await page.getByRole('button', { name: 'Open navigation menu' }).click();
  await expect(page.getByRole('navigation', { name: 'Mobile website navigation' })).toBeVisible();
  await page.getByRole('button', { name: 'Close navigation menu' }).click();
  await page.getByRole('button', { name: /Start your first session/ }).click();
  await expect(page).toHaveURL(/#studio$/);
  await expect(page.getByRole('button', { name: 'Enable camera' })).toBeVisible();
  expect(errors).toEqual([]);
});
