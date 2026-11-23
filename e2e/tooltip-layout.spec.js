import { test, expect } from '@playwright/test';

async function mockApp(page) {
  let settingsWrites = 0;
  await page.route('**/api/status', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        connected: true,
        oauthConfigured: true,
        user: { id: 'tooltip-test', name: 'Tooltip Tester', email: 'tester@example.invalid' },
      }),
    }),
  );
  await page.route('**/api/settings', (route) => {
    if (route.request().method() === 'PUT') settingsWrites += 1;
    return route.fulfill({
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
    });
  });
  await page.route('**/api/recordings', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: '[]',
    }),
  );
  await page.route('**/api/learning/**', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: '{}',
    }),
  );
  return () => settingsWrites;
}

test('vocabulary cards keep real readable widths, not one letter per line', async ({ page }) => {
  await mockApp(page);
  await page.setViewportSize({ width: 1500, height: 900 });
  await page.goto('/#vocabulary');
  const cards = page.locator('.vocabulary-stack-card');
  await expect(cards).toHaveCount(3);
  const dimensions = await cards.evaluateAll((nodes) =>
    nodes.map((node) => ({
      width: node.getBoundingClientRect().width,
      height: node.getBoundingClientRect().height,
      wordBreak: getComputedStyle(node).wordBreak,
    })),
  );
  for (const { width, height, wordBreak } of dimensions) {
    expect(width).toBeGreaterThan(200);
    expect(height).toBeGreaterThan(230);
    expect(height).toBeLessThan(700);
    expect(wordBreak).toBe('normal');
  }
});

test('tooltip visibility changes only after Save and never makes a settings PUT', async ({
  page,
}) => {
  const getWrites = await mockApp(page);
  await page.addInitScript(() => localStorage.removeItem('munnicato-tooltips'));
  await page.goto('/#settings');
  const toggle = page.getByRole('switch', { name: 'Show tooltips' });
  await expect(toggle).toBeChecked();
  await toggle.uncheck();
  await expect(page.locator('.workspace-shell')).toHaveAttribute('data-tooltips', 'on');
  await expect(page.getByRole('button', { name: 'Save settings' })).toBeEnabled();
  await page.getByRole('button', { name: 'Save settings' }).click();
  await expect(page.locator('.workspace-shell')).toHaveAttribute('data-tooltips', 'off');
  expect(getWrites()).toBe(0);
  expect(await page.evaluate(() => localStorage.getItem('munnicato-tooltips'))).toBe('off');
  await page.reload();
  await expect(page.locator('.workspace-shell')).toHaveAttribute('data-tooltips', 'off');
  await expect(page.getByRole('switch', { name: 'Show tooltips' })).not.toBeChecked();
  expect(getWrites()).toBe(0);
});

test('five deliberate tooltip visits offer a short bottom opt-out card', async ({ page }) => {
  await mockApp(page);
  await page.addInitScript(() => {
    localStorage.setItem('munnicato-tooltips', 'on');
    sessionStorage.removeItem('munnicato-tooltip-help-shown');
    sessionStorage.setItem('munnicato-sidebar', 'collapsed');
  });
  await page.goto('/#coach');
  const entries = page.locator('.sidebar-desktop .sidebar-nav-entry.tooltip');
  await expect(entries).toHaveCount(10);
  for (let index = 0; index < 5; index += 1) {
    await entries.nth(index).hover();
  }
  const suggestion = page.getByRole('status', { name: 'Tooltip preference suggestion' });
  await expect(suggestion).toBeVisible();
  await expect(suggestion).toContainText('Want to turn off tooltips?');
  await suggestion.getByRole('button', { name: 'Settings' }).click();
  await expect(page.getByRole('switch', { name: 'Show tooltips' })).toBeVisible();
  await expect(suggestion).toHaveCount(0);
  expect(await page.evaluate(() => sessionStorage.getItem('munnicato-tooltip-help-shown'))).toBe(
    'yes',
  );
});

test('settings toolbar and toast start directly below the navbar with solid surfaces', async ({
  page,
}) => {
  await mockApp(page);
  await page.goto('/#settings');
  const navbar = page.locator('.workspace-topbar');
  const settingsHeader = page.locator('.settings-page-header');
  await expect(settingsHeader).toBeVisible();
  await settingsHeader.evaluate(() => window.scrollTo(0, 500));
  await expect
    .poll(async () =>
      settingsHeader.evaluate((node) => {
        const navbarBottom = document
          .querySelector('.workspace-topbar')
          .getBoundingClientRect().bottom;
        const settingsTop = node.getBoundingClientRect().top;
        return Math.round(Math.abs(settingsTop - navbarBottom));
      }),
    )
    .toBeLessThanOrEqual(2);
  await page.getByRole('switch', { name: 'Show tooltips' }).uncheck();
  await page.getByRole('button', { name: 'Save settings' }).click();
  const toast = page.getByTestId('app-toast-container');
  await expect(toast).toBeVisible();
  const gap = await toast.evaluate((node) => {
    const navBottom = document.querySelector('.workspace-topbar').getBoundingClientRect().bottom;
    return Math.abs(node.getBoundingClientRect().top - navBottom);
  });
  expect(gap).toBeLessThanOrEqual(2);
  const alpha = await toast
    .locator('.app-toast')
    .evaluate((node) => getComputedStyle(node).backgroundColor);
  expect(alpha).not.toMatch(/rgba\([^)]*,\s*0(?:\.\d+)?\s*\)$/);
});
