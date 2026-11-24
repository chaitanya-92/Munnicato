import { test, expect } from '@playwright/test';

test('pronunciation drills navigate, filter, show mouth guides and start without device permissions', async ({
  page,
}) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.route('**/api/status', (route) =>
    route.fulfill({
      json: {
        connected: true,
        oauthConfigured: true,
        user: { id: 'pron-test', name: 'Pronunciation test' },
      },
    }),
  );
  await page.route('**/api/recordings', (route) => route.fulfill({ json: [] }));
  await page.route('**/api/settings', (route) => route.fulfill({ json: { enabled: false } }));
  await page.addInitScript(() => {
    window.deviceRequests = 0;
    if (navigator.mediaDevices)
      Object.defineProperty(navigator.mediaDevices, 'getUserMedia', {
        configurable: true,
        value: async () => {
          window.deviceRequests++;
          throw new DOMException('Denied', 'NotAllowedError');
        },
      });
  });
  await page.goto('/#pronunciation');
  await expect(page.getByRole('heading', { name: 'Pronunciation Studio' })).toBeVisible();
  await expect(page.getByRole('button', { name: /Airy TH/ })).toBeVisible();
  await expect(page.getByRole('img', { name: /Side mouth illustration/ })).toBeVisible();
  expect(await page.evaluate(() => window.deviceRequests)).toBe(0);
  await page.getByRole('button', { name: 'Vowels', exact: true }).click();
  await page.getByRole('button', { name: /Open A/ }).click();
  await expect(page.getByText('Low and forward')).toBeVisible();
  await page.getByRole('button', { name: 'Vocal projection drills' }).click();
  await expect(page.getByText('Projection ladder')).toBeVisible();
  await page.getByRole('button', { name: 'Start', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Pause', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Record voice' }).click();
  await expect(page).toHaveURL(/#voice$/);
  await expect(page.getByText(/Read slowly with clear mouth movements/)).toBeVisible();
  expect(errors).toEqual([]);
});
