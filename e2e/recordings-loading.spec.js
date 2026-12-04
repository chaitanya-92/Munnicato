import { test, expect } from '@playwright/test';

const record = {
  id: 'b29f1e88-eefa-4c18-a706-74367eb8d117',
  kind: 'video',
  mime: 'video/webm',
  title: 'Baseline practice',
  mode: 'free',
  prompt: 'A short practice',
  duration: 45,
  createdAt: '2026-11-22T10:00:00.000Z',
};

const loggedIn = {
  connected: true,
  oauthConfigured: true,
  user: { name: 'Test User', email: 'test@example.com' },
};

test('skeleton cards persist until a slow recordings request completes', async ({ page }) => {
  await page.route('**/api/status', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(loggedIn),
    }),
  );
  let releaseRequest;
  const requestGate = new Promise((resolve) => {
    releaseRequest = resolve;
  });
  await page.route('**/api/recordings', async (route) => {
    await requestGate;
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify([record]),
    });
  });
  await page.goto('/#recordings');
  const library = page.locator('#library');
  await expect(library).toHaveAttribute('aria-busy', 'true');
  await expect(page.getByRole('status', { name: 'Loading your recordings' })).toBeVisible();
  await expect(page.locator('.recording-skeleton-card')).toHaveCount(3);
  await expect(page.getByText('Your recording library is ready')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Loading recordings' })).toBeDisabled();
  releaseRequest();
  await expect(library).toHaveAttribute('aria-busy', 'false');
  await expect(page.locator('.recording-skeleton-card')).toHaveCount(0);
  await expect(page.getByRole('heading',{name:'Baseline practice',exact:true})).toBeVisible();
});

test('Refresh shows skeleton again until the newest recordings arrive', async ({ page }) => {
  await page.route('**/api/status', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(loggedIn),
    }),
  );
  let holdRefresh = false;
  let releaseRefresh;
  const refreshGate = new Promise((resolve) => {
    releaseRefresh = resolve;
  });
  await page.route('**/api/recordings', async (route) => {
    const isRefresh = holdRefresh;
    if (isRefresh) await refreshGate;
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(
        isRefresh
          ? [
              record,
              { ...record, id: 'b29f1e88-eefa-4c18-a706-74367eb8d118', title: 'Second practice' },
            ]
          : [record],
      ),
    });
  });
  await page.goto('/#recordings');
  await expect(page.getByRole('heading',{name:'Baseline practice',exact:true})).toBeVisible();
  holdRefresh = true;
  await page.getByRole('button', { name: 'Refresh' }).click();
  await expect(page.locator('.recording-skeleton-card')).toHaveCount(3);
  await expect(page.getByRole('button', { name: 'Loading recordings' })).toBeDisabled();
  releaseRefresh();
  await expect(page.locator('.recording-skeleton-card')).toHaveCount(0);
  await expect(page.getByRole('heading',{name:'Second practice',exact:true})).toBeVisible();
});

test('skeletons disappear and an error appears if the library fails', async ({ page }) => {
  await page.route('**/api/status', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(loggedIn),
    }),
  );
  await page.route('**/api/recordings', (route) =>
    route.fulfill({
      status: 503,
      contentType: 'application/json',
      body: JSON.stringify({ error: 'Library unavailable' }),
    }),
  );
  await page.goto('/#recordings');
  await expect(page.locator('#library')).toHaveAttribute('aria-busy', 'false');
  await expect(page.locator('.recording-skeleton-card')).toHaveCount(0);
  await expect(page.getByRole('alert')).toContainText(/Unable to (load|refresh) recordings|recordings could not be loaded/i);
});
