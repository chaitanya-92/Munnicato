import { test, expect } from '@playwright/test';

const preferences = {
  enabled: false,
  words: true,
  phrases: true,
  questions: true,
  intervalSeconds: 45,
  displaySeconds: 12,
  presentation: 'card',
  pauseDuringRecording: true,
};

async function mockSession(page) {
  let saves = 0;
  await page.route('**/api/status', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        connected: true,
        oauthConfigured: true,
        user: { id: 'theme-test', name: 'UI Test', email: 'ui@example.com' },
      }),
    }),
  );
  await page.route('**/api/settings', (route) => {
    if (route.request().method() === 'PUT') saves += 1;
    return route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(preferences),
    });
  });
  await page.route('**/api/recordings', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: '[]',
    }),
  );
  return () => saves;
}

test('DaisyUI light and dark themes persist locally without settings API writes', async ({
  page,
}) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const saves = await mockSession(page);
  await page.addInitScript(() => localStorage.setItem('munnicato-theme', 'munnicato-light'));
  await page.goto('/#settings');
  await page.getByRole('button', { name: 'Workspace appearance', exact: true }).click();

  await expect(page.locator('html')).toHaveAttribute('data-theme', 'munnicato-light');
  await expect(page.locator('.workspace-shell')).toHaveAttribute('data-theme', 'munnicato-light');
  await expect(page.getByRole('radio', { name: 'Light theme' })).toBeChecked();
  const lightBackground = await page
    .locator('.workspace-topbar')
    .evaluate((node) => getComputedStyle(node).backgroundColor);

  await page.getByText('Dark', { exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'munnicato');
  await expect(page.getByRole('radio', { name: 'Dark theme' })).toBeChecked();
  const darkBackground = await page
    .locator('.workspace-topbar')
    .evaluate((node) => getComputedStyle(node).backgroundColor);
  expect(darkBackground).not.toEqual(lightBackground);
  expect(await page.evaluate(() => localStorage.getItem('munnicato-theme'))).toBe('munnicato');
  expect(saves()).toBe(0);
  expect(errors).toEqual([]);
});

test('DaisyUI profile dropdown animates items and owns scrolling while open', async ({ page }) => {
  await mockSession(page);
  await page.goto('/#coach');
  await page.getByRole('button', { name: 'Open profile' }).click();
  const menu = page.getByRole('menu', { name: 'Profile' });
  await expect(menu).toBeVisible();
  expect(await menu.evaluate((el) => getComputedStyle(el).overflowY)).toBe('auto');
  expect(await page.locator('body').evaluate((el) => getComputedStyle(el).overflowY)).toBe(
    'hidden',
  );
  await expect(menu.locator('.dropdown-reveal-item')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(menu).toHaveCount(0);
  expect(await page.locator('body').evaluate((el) => getComputedStyle(el).overflowY)).not.toBe(
    'hidden',
  );
});

test('collapsed DaisyUI sidebar has accessible labels without tooltip and topics list scrolls', async ({
  page,
}) => {
  await mockSession(page);
  await page.goto('/#topics');
  await page.getByRole('button', { name: 'Collapse sidebar' }).click();
  await expect(page.locator('.sidebar-desktop')).toHaveClass(/is-collapsed/);
  await expect(page.locator('.sidebar-active-dot')).toHaveCount(0);
  const coach = page
    .locator('.sidebar-desktop .sidebar-nav-entry')
    .filter({ has: page.getByRole('button', { name: 'Coach' }) });
  await expect(coach).not.toHaveAttribute('data-tip', /Coach/);
  await expect(coach).not.toHaveClass(/tooltip/);
  await expect(coach.getByRole('button', { name: 'Coach' })).toBeVisible();
  await page.getByRole('combobox', { name: 'Topic category' }).click();
  const options = page.getByRole('listbox', { name: 'Topic category' });
  await expect(options).toBeVisible();
  expect(await options.evaluate((el) => getComputedStyle(el).overflowY)).toBe('auto');
  expect(await page.locator('body').evaluate((el) => getComputedStyle(el).overflowY)).toBe(
    'hidden',
  );
  await page.getByRole('option', { name: 'Technology' }).click();
  await expect(options).toHaveCount(0);
  await expect(page.getByRole('combobox', { name: 'Topic category' })).toContainText('Technology');
});

test('vocabulary uses keyboard-reachable stacked cards', async ({ page }) => {
  await mockSession(page);
  await page.goto('/#vocabulary');
  await expect(page.locator('.vocabulary-stack')).toHaveCount(3);
  await expect(page.locator('.vocabulary-stack .vocabulary-stack-back')).toHaveCount(6);
  await expect(page.getByRole('button', { name: /^Hear / }).first()).toBeVisible();
});
