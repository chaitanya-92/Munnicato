import { expect, test } from '@playwright/test';

async function mockWorkspace(page, connected = true) {
  await page.route('**/api/status', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({
      connected,
      oauthConfigured: true,
      user: connected ? { id: 'reactbits-ui', name: 'UI Tester', email: 'user@example.invalid' } : null,
    }),
  }));
  await page.route('**/api/settings', (route) => route.fulfill({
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
  }));
  await page.route('**/api/recordings', (route) => route.fulfill({
    status: 200, contentType: 'application/json', body: '[]',
  }));
  await page.route('**/api/daily-learning/*', (route) => route.fulfill({
    status: 200, contentType: 'application/json',
    body: JSON.stringify({ date: '2026-11-23', practicedWords: [], questionPracticed: false }),
  }));
}

test('landing page renders lightweight React Bits animations with functional workspace CTA', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await mockWorkspace(page, false);
  await page.goto('/#welcome');
  await expect(page.getByTestId('landing-page')).toBeVisible();
  await expect(page.getByRole('heading', { name: /Better words/i })).toBeVisible();
  await expect(page.locator('.landing-number')).toHaveCount(3);
  await expect(page.locator('.landing-feature-card')).toHaveCount(4);
  await expect(page.getByRole('button', { name: /Start practicing/ })).toBeVisible();
  await page.getByRole('button', { name: 'Explore the experience' }).click();
  await expect(page.locator('#landing-features')).toBeInViewport();
  expect(errors).toEqual([]);
});

test('sidebar and motion dock are mutually exclusive with persistent browser-only layout preference', async ({ page }) => {
  await mockWorkspace(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/#settings');
  await expect(page.locator('.sidebar-desktop')).toBeVisible();
  await page.getByRole('button', { name: 'Floating dock' }).click();
  await expect(page.locator('.workspace-shell')).toHaveClass(/shell-dock/);
  await expect(page.locator('.sidebar-desktop')).toBeHidden();
  const dock = page.getByRole('navigation', { name: 'Dock navigation' });
  await expect(dock).toBeVisible();
  const slider = page.getByRole('slider', { name: 'Dock motion intensity' });
  await expect(slider).toBeVisible();
  await slider.focus();
  await slider.press('ArrowLeft');
  expect(await page.evaluate(() => localStorage.getItem('munnicato-motion-intensity'))).toBe('65');
  await dock.getByRole('button', { name: 'Insights' }).click();
  await expect(page).toHaveURL(/#insights$/);
  await expect(page.getByText('Total recordings')).toBeVisible();
  await page.reload();
  await expect(page.locator('.workspace-shell')).toHaveClass(/shell-dock/);
  await expect(dock).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('munnicato-navigation-mode'))).toBe('dock');
  await page.getByRole('button', { name: 'Settings' }).last().click();
  await page.getByRole('button', { name: 'Sidebar', exact: true }).click();
  await expect(page.locator('.sidebar-desktop')).toBeVisible();
  await expect(dock).toHaveCount(0);
});

test('recorders use readable DaisyUI start and stop controls, with compact corners', async ({ page }) => {
  await mockWorkspace(page);
  await page.goto('/#studio');
  const start = page.getByRole('button', { name: 'Start recording' });
  await expect(start).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Stop recording' })).toHaveCount(0);
  expect(await start.evaluate((node) => getComputedStyle(node).borderRadius)).toBe('8px');
  const firstHeight = await start.evaluate((node) => node.getBoundingClientRect().height);
  await page.getByRole('button', { name: 'Voice Recorder' }).click();
  const voice = page.getByRole('button', { name: 'Start voice recording' });
  await expect(voice).toBeEnabled();
  expect(await voice.evaluate((node) => node.getBoundingClientRect().height)).toBe(firstHeight);
});

test('word wheel supports infinite navigation and selecting a unique visible vocabulary card', async ({ page }) => {
  await mockWorkspace(page);
  await page.goto('/#vocabulary');
  const cards = page.locator('.vocabulary-stack-card h2');
  const before = await cards.allTextContents();
  await page.getByRole('button', { name: 'Explore word wheel' }).click();
  const wheel = page.getByRole('group', { name: 'Circular vocabulary selector' });
  await expect(wheel).toBeVisible();
  await page.getByRole('button', { name: 'Next vocabulary word' }).click();
  const chosen = await page.locator('.reactbits-infinite-detail h3').innerText();
  await page.getByRole('button', { name: 'Use in first card' }).click();
  await expect(page.locator('#vocabulary-word-wheel')).toHaveCount(0);
  const after = await cards.allTextContents();
  expect(after[0]).toBe(chosen);
  expect(new Set(after).size).toBe(3);
  expect(after.length).toBe(before.length);
});
