import { test, expect } from '@playwright/test';

async function mockWorkspace(page) {
  await page.route('**/api/status', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        connected: true,
        oauthConfigured: true,
        user: { id: 'motion-ui-test', name: 'Test Member', email: 'motion@test.invalid' },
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
    route.fulfill({ status: 200, contentType: 'application/json', body: '[]' }),
  );
}

test('editorial hero has an unframed orb and navbar only frosts after scrolling', async ({ page }) => {
  await page.goto('/#welcome');
  const header = page.locator('.ml-floating-header');
  const surface = header.locator('.ml-header-inner');
  await expect(header).not.toHaveClass(/is-compact/);
  await expect(surface).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  await expect(page.getByText('THE ART OF SPEAKING')).toBeVisible();
  await expect(page.locator('.ml-voice-canvas')).toBeVisible();
  await expect(page.locator('.ml-voice-canvas .ml-window-strands')).toHaveCount(1);
  await expect(page.locator('.ml-window-dots, .ml-hero-float, .ml-window-badge')).toHaveCount(0);

  await page.evaluate(() => window.scrollTo(0, 500));
  await expect(header).toHaveClass(/is-compact/);
  await expect(surface).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
});

test('landing section highlight is derived from actual document scroll position', async ({ page }) => {
  await page.goto('/#welcome');
  const navbar = page.getByRole('navigation', { name: 'Website navigation' });
  await navbar.getByRole('button', { name: 'Experience' }).click();
  await expect(navbar.getByRole('button', { name: 'Experience' })).toHaveAttribute('aria-current', 'location');
  await navbar.getByRole('button', { name: 'How it works' }).click();
  await expect(navbar.getByRole('button', { name: 'How it works' })).toHaveAttribute('aria-current', 'location');
  await expect(navbar.locator('.motion-pill-active')).toHaveCount(1);
});

test('Bento highlights remain restrained and card actions retain original navigation', async ({ page }) => {
  await page.goto('/#welcome');
  const cards = page.locator('.ml-bento-card');
  await expect(cards).toHaveCount(6);
  await cards.first().hover();
  const beforeDisplay = await cards.first().evaluate((element) => getComputedStyle(element, '::before').display);
  expect(beforeDisplay).toBe('none');
  await expect(page.getByText('ON CAMERA', { exact: true })).toBeVisible();
  await expect(page.locator('.ml-transform-frame')).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
});

test('sliding sidebar and Coach filters reflect actual selected state', async ({ page }) => {
  await mockWorkspace(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/#studio');
  const sidebar = page.locator('.sidebar-desktop .sidebar-navigation');
  await expect(sidebar.getByRole('button', { name: 'Studio' })).toHaveAttribute('aria-current', 'page');
  await sidebar.getByRole('button', { name: 'Coach' }).click();
  await expect(sidebar.getByRole('button', { name: 'Coach' })).toHaveAttribute('aria-current', 'page');
  await expect(sidebar.locator('.motion-pill-active')).toHaveCount(1);

  const filters = page.getByRole('group', { name: 'Filter exercises by skill' });
  await expect(filters).toBeVisible();
  await expect(filters.locator('.motion-pill-active')).toHaveCount(1);
  const buttons = filters.getByRole('button');
  await buttons.nth(1).click();
  await expect(buttons.nth(1)).toHaveAttribute('aria-pressed', 'true');
  await expect(filters.locator('.motion-pill-active')).toHaveCount(1);
});

test('Settings motion choices preserve radio input and active pressed semantics', async ({ page }) => {
  await mockWorkspace(page);
  await page.goto('/#settings');
  const theme = page.getByRole('radiogroup', { name: 'Color theme' });
  await expect(theme).toBeVisible();
  await theme.getByRole('radio', { name: 'Light theme' }).check();
  await expect(theme.getByRole('radio', { name: 'Light theme' })).toBeChecked();
  await expect(theme.locator('.motion-pill-active')).toHaveCount(1);
  const nav = page.getByRole('group', { name: 'Desktop navigation style' });
  await nav.getByRole('button', { name: 'Floating dock' }).click();
  await expect(nav.getByRole('button', { name: 'Floating dock' })).toHaveAttribute('aria-pressed', 'true');
  await expect(nav.locator('.motion-pill-active')).toHaveCount(1);
});

test('recording-library tabs use arrow-key navigation without changing actual records', async ({ page }) => {
  await mockWorkspace(page);
  await page.goto('/#recordings');
  const library = page.getByRole('tablist', { name: 'Recording library type' });
  await expect(library.getByRole('tab', { name: 'Video recordings' })).toHaveAttribute('aria-selected', 'true');
  await library.getByRole('tab', { name: 'Video recordings' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page).toHaveURL(/#audio-recordings/);
  await expect(page.getByRole('tab', { name: 'Audio recordings' })).toHaveAttribute('aria-selected', 'true');
});

test('new hero remains usable on mobile and supports reduced motion', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#welcome');
  await expect(page.locator('.ml-voice-canvas')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Open navigation menu' })).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  expect(overflow).toBeLessThanOrEqual(2);
});
