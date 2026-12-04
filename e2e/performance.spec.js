import { test, expect } from '@playwright/test';
test('practice routes avoid loading private recording metadata until it is needed', async ({
  page,
}) => {
  let libraryReads = 0;
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.route('**/api/status', (route) =>
    route.fulfill({
      json: {
        connected: true,
        oauthConfigured: true,
        user: { id: 'perf-test', name: 'Performance Test' },
      },
    }),
  );
  await page.route('**/api/settings', (route) => route.fulfill({ json: { enabled: false } }));
  await page.route('**/api/recordings', (route) => {
    libraryReads++;
    return route.fulfill({ json: [] });
  });
  await page.goto('/#studio');
  await expect(page.getByRole('button', { name: 'Enable camera' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Open profile' })).toBeVisible();
  expect(libraryReads).toBe(0);
  await page.getByRole('button', { name: 'Pronunciation Studio', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Pronunciation Studio' })).toBeVisible();
  expect(libraryReads).toBe(0);
  await page.getByRole('button', { name: 'Video Recordings' }).click();
  await expect.poll(() => libraryReads).toBe(1);
  await expect(page.getByRole('searchbox', { name: 'Search recordings' })).toBeVisible();
  await page.getByRole('button', { name: 'Audio Recordings', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Audio Recordings', exact: true })).toBeVisible();
  expect(libraryReads).toBe(1);
  expect(errors).toEqual([]);
});
