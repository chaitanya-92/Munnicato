import { test, expect } from '@playwright/test';

const approvedUser = {
  connected: true,
  oauthConfigured: true,
  user: { id: 'demo-user', name: 'Approved Speaker', email: 'approved@example.com' },
};

async function setupFailedSignOut(page) {
  await page.route('**/api/status', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(approvedUser),
    }),
  );
  await page.route('**/api/recordings', (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', body: '[]' }),
  );
  await page.route('**/api/drive/readiness', (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', body: '{"ready":true}' }),
  );
  await page.route('**/api/logout', (route) =>
    route.fulfill({
      status: 503,
      contentType: 'application/json',
      body: '{"error":"Temporary sign-out failure"}',
    }),
  );
}

async function showNotification(page) {
  await page.getByRole('button', { name: 'Open profile' }).click();
  await page.getByRole('menuitem', { name: 'Sign out' }).click();
  const toast = page.getByTestId('app-toast-container');
  await expect(toast.getByText('Sign out failed: Temporary sign-out failure')).toBeVisible();
  return toast;
}

async function expectBelowHeader(page, toast) {
  const header = await page.locator('.workspace-topbar').boundingBox();
  const bounds = await toast.boundingBox();
  expect(header).toBeTruthy();
  expect(bounds).toBeTruthy();
  // Notification is below the sticky top bar, not on top of account controls.
  expect(bounds.y - (header.y + header.height)).toBeGreaterThanOrEqual(8);
  expect(bounds.y - (header.y + header.height)).toBeLessThanOrEqual(26);
  expect(bounds.x).toBeGreaterThanOrEqual(0);
  expect(bounds.x + bounds.width).toBeLessThanOrEqual(page.viewportSize().width + 1);
  expect(bounds.width).toBeLessThanOrEqual(421);
  expect(await toast.evaluate((node) => getComputedStyle(node).position)).toBe('fixed');
}

test('toasts stay below topbar with expanded and collapsed desktop sidebar', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await setupFailedSignOut(page);
  await page.goto('/#studio');
  let toast = await showNotification(page);
  await expectBelowHeader(page, toast);

  await page.getByRole('button', { name: 'Collapse sidebar' }).click();
  await expectBelowHeader(page, toast);

  await page.getByRole('button', { name: 'Dismiss notification' }).click();
  await expect(toast).toHaveCount(0);
  toast = await showNotification(page);
  await expectBelowHeader(page, toast);
});

test('toasts are below the topbar and within the viewport on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await setupFailedSignOut(page);
  await page.goto('/#studio');
  const toast = await showNotification(page);
  await expectBelowHeader(page, toast);
  const bounds = await toast.boundingBox();
  expect(bounds.x).toBeGreaterThanOrEqual(11);
  expect(390 - (bounds.x + bounds.width)).toBeGreaterThanOrEqual(11);
  await page.getByRole('button', { name: 'Dismiss notification' }).click();
  await expect(toast).toHaveCount(0);
});
