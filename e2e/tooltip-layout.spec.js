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
  await page.addInitScript(() => {
    if (!sessionStorage.getItem('munnicato-tooltip-test-seeded')) {
      localStorage.removeItem('munnicato-tooltips');
      sessionStorage.setItem('munnicato-tooltip-test-seeded', 'yes');
    }
  });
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
  // Sidebar icons deliberately have no tooltip; five actual tooltip visits
  // still trigger the opt-out suggestion across other site controls.
  await expect(page.locator('.sidebar-desktop .sidebar-nav-entry.tooltip')).toHaveCount(0);
  await page.evaluate(() => {
    const row = document.createElement('div');
    row.id = 'test-tooltip-targets';
    row.style.cssText = 'position:fixed;top:92px;right:20px;display:flex;gap:8px;z-index:100;';
    for (let i = 0; i < 5; i++) {
      const control = document.createElement('button');
      control.className = 'tooltip';
      control.textContent = 'T' + i;
      control.setAttribute('data-tip', 'Hint ' + i);
      control.style.cssText = 'height:30px;min-width:34px;background:#555;color:white;';
      row.appendChild(control);
    }
    document.querySelector('.workspace-shell').appendChild(row);
  });
  const entries = page.locator('#test-tooltip-targets .tooltip');
  for (let index = 0; index < 5; index += 1) await entries.nth(index).hover();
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

test('Settings action dock stays at bottom while toast stays below navbar', async ({ page }) => {
  await mockApp(page);
  await page.goto('/#settings');
  const dock = page.locator('.settings-save-dock');
  await expect(dock).toHaveCount(0);
  await page.getByRole('switch', { name: 'Show tooltips' }).uncheck();
  await expect(dock).toBeVisible();
  await expect(dock.locator('button')).toHaveCount(2);
  const bottomGap = await dock.evaluate((node) =>
    Math.abs(window.innerHeight - node.getBoundingClientRect().bottom),
  );
  expect(bottomGap).toBeLessThanOrEqual(26);
  await page.getByRole('button', { name: 'Save settings' }).click();
  await expect(dock).toHaveCount(0);
  const toast = page.getByTestId('app-toast-container');
  await expect(toast).toBeVisible();
  const gap = await toast.evaluate((node) =>
    Math.abs(
      node.getBoundingClientRect().top -
        document.querySelector('.workspace-topbar').getBoundingClientRect().bottom,
    ),
  );
  expect(gap).toBeLessThanOrEqual(2);
  const alpha = await toast
    .locator('.app-toast')
    .evaluate((node) => getComputedStyle(node).backgroundColor);
  expect(alpha).not.toMatch(/rgba\\([^)]*,\\s*0(?:\\.\\d+)?\\s*\\)$/);
});
