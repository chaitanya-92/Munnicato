import { test, expect } from '@playwright/test';

async function mockWorkspace(page) {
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
}

test('account header stays neutral while session checks; no Sign in/Profile flicker on refresh', async ({
  page,
}) => {
  await mockWorkspace(page);
  let releaseStatus;
  let statusCalls = 0;
  const gate = new Promise((resolve) => {
    releaseStatus = resolve;
  });
  await page.route('**/api/status', async (route) => {
    statusCalls += 1;
    await gate;
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        connected: true,
        oauthConfigured: true,
        user: { id: 'stable-header', name: 'Stable UI', email: 'stable@test.invalid' },
      }),
    });
  });
  await page.goto('/#studio');
  const slot = page.locator('.workspace-topbar .topbar-account-slot');
  await expect(slot).toHaveAttribute('aria-busy', 'true');
  await expect(page.getByRole('status', { name: 'Checking your sign-in status' })).toBeVisible();
  await expect(page.getByRole('link', { name: /Sign in/ })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Open profile' })).toHaveCount(0);
  const widthBefore = await slot.evaluate((node) => node.getBoundingClientRect().width);
  releaseStatus();
  await expect(page.getByRole('button', { name: 'Open profile' })).toBeVisible();
  await expect(slot).toHaveAttribute('aria-busy', 'false');
  await expect(page.getByRole('link', { name: /Sign in/ })).toHaveCount(0);
  const widthAfter = await slot.evaluate((node) => node.getBoundingClientRect().width);
  expect(statusCalls).toBeGreaterThanOrEqual(1);
  expect(widthAfter).toBe(widthBefore);
});

test('confirmed anonymous state exposes Sign in only after authentication check', async ({
  page,
}) => {
  await mockWorkspace(page);
  await page.route('**/api/status', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ connected: false, oauthConfigured: true, user: null }),
    }),
  );
  await page.goto('/#studio');
  const signIn = page.getByRole('link', { name: /Sign in/ });
  await expect(signIn).toBeVisible();
  await expect(signIn).toHaveAttribute('href', '/auth/google');
  await expect(page.getByRole('button', { name: 'Open profile' })).toHaveCount(0);
});

test('dock pointer hover has no second white outline; active surface remains visible', async ({
  page,
}) => {
  await mockWorkspace(page);
  await page.route('**/api/status', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        connected: true,
        oauthConfigured: true,
        user: { id: 'dock-polish', name: 'Dock Tester', email: 'dock@test.invalid' },
      }),
    }),
  );
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/#settings');
  await page.getByRole('button', { name: 'Navigation and layout', exact: true }).click();
  await page.getByRole('button', { name: 'Floating dock' }).click();
  const nav = page.getByRole('navigation', { name: 'Dock navigation' });
  await expect(nav).toBeVisible();
  const hovered = nav.getByRole('button', { name: 'Speaking Topics' });
  await hovered.hover();
  const border = await hovered.evaluate((node) => {
    const styles = getComputedStyle(node);
    const indicator = node.querySelector('.motion-pill-hover');
    return {
      border: styles.borderTopWidth,
      outline: styles.outlineStyle,
      indicatorBorder: indicator ? getComputedStyle(indicator).borderTopWidth : '0px',
    };
  });
  expect(border.border).toBe('0px');
  expect(border.outline).toBe('none');
  expect(border.indicatorBorder).toBe('0px');
  const selected = nav.getByRole('button', { name: 'Settings' });
  await expect(selected).toHaveAttribute('aria-current', 'page');
  await expect(selected.locator('.motion-pill-active')).toHaveCSS('border-top-width', '0px');
  await page.keyboard.press('Tab');
  // If keyboard focus lands on a dock action, preserve an intentionally pink focus ring.
  const keyboardOutline = await page.evaluate(() => {
    const node = document.activeElement;
    return node?.matches('.reactbits-dock-item:focus-visible')
      ? { width: getComputedStyle(node).outlineWidth, color: getComputedStyle(node).outlineColor }
      : null;
  });
  if (keyboardOutline) expect(keyboardOutline.width).toBe('2px');
});
