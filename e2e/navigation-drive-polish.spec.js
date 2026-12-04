import { test, expect } from '@playwright/test';

async function mockSession(page, getCount) {
  await page.route('**/api/status', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        connected: true,
        oauthConfigured: true,
        user: { id: 'navigation-check', name: 'Demo User', email: 'demo@test.invalid' },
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
      body: '[]',
    }),
  );
  await page.route('**/api/stories', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: '[]',
    }),
  );
  await page.route('**/api/drive/readiness', (route) => {
    getCount.increment();
    return route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' });
  });
}

test('opening recorder pages never automatically checks Drive; settings check is opt-in', async ({
  page,
}) => {
  const count = {
    value: 0,
    increment() {
      this.value++;
    },
  };
  await mockSession(page, count);
  await page.goto('/#studio');
  await expect(page.getByText('Camera preview')).toBeVisible();
  await expect(page.getByText('Checking Google Drive upload permissions')).toHaveCount(0);
  await expect.poll(() => count.value).toBe(0);

  await page.getByRole('button', { name: 'Voice Recorder' }).click();
  await expect(page.getByRole('heading', { name: 'Voice Recorder' })).toBeVisible();
  await expect.poll(() => count.value).toBe(0);

  await page.getByRole('button', { name: 'Settings', exact: true }).first().click();
  await page.getByRole('button', { name: 'Account and integrations', exact: true }).click();
  await expect(page.getByText('Google Drive permissions')).toBeVisible();
  await expect.poll(() => count.value).toBe(0);

  await page.getByRole('button', { name: 'Check Drive access' }).click();
  await expect.poll(() => count.value).toBe(1);
  await expect(page.getByText('Drive ready')).toBeVisible();

  await page.getByRole('button', { name: 'Video Recorder', exact: true }).click();
  await expect(page.getByText('Camera preview')).toBeVisible();
  expect(count.value).toBe(1);
});

test('brand stays aligned with navbar and collapsed buttons have concise accessible names', async ({
  page,
}) => {
  const count = {
    value: 0,
    increment() {
      this.value++;
    },
  };
  await mockSession(page, count);
  await page.goto('/#coach');
  const brand = page.locator('.sidebar-desktop .sidebar-header');
  const navbar = page.locator('.workspace-topbar.navbar');
  await expect(brand).toBeVisible();
  await expect(navbar).toBeVisible();
  const offset = await brand.evaluate((el) =>
    Math.abs(
      el.getBoundingClientRect().top -
        document.querySelector('.workspace-topbar.navbar').getBoundingClientRect().top,
    ),
  );
  expect(offset).toBeLessThan(4);

  const toggle = page.getByRole('button', { name: 'Collapse sidebar' });
  await expect(toggle).not.toHaveClass(/tooltip/);
  await toggle.click();

  const help = page.locator('.sidebar-desktop .sidebar-nav-entry').filter({
    has: page.getByRole('button', { name: 'Better Questions' }),
  });
  await expect(help).not.toHaveAttribute('data-tip', 'Better Questions');
  await expect(help).not.toHaveClass(/tooltip/);
  await expect(help.getByRole('button', { name: 'Better Questions' })).toBeVisible();
  await expect(page.locator('.sidebar-desktop .sidebar-header')).toBeVisible();
  expect(count.value).toBe(0);
});

test('reduced-motion preference disables cascade animation on repeating DaisyUI cards', async ({
  page,
}) => {
  const count = {
    value: 0,
    increment() {
      this.value++;
    },
  };
  await mockSession(page, count);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#coach');
  const card = page.locator('.exercise-card').first();
  await expect(card).toBeVisible();
  await expect(card).toHaveClass(/card/);
  expect(await card.evaluate((el) => getComputedStyle(el).animationName)).toBe('none');
});
