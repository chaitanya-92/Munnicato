import { expect, test } from '@playwright/test';

async function mockLanding(page) {
  await page.route('**/api/status', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ connected: false, oauthConfigured: true, user: null }),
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
}

test('landing refresh starts flush with navbar, with no blank top strip', async ({ page }) => {
  await mockLanding(page);
  await page.goto('/#welcome');
  const header = page.locator('.ml-header');
  await expect(header).toBeVisible();
  let top = await header.evaluate((node) => node.getBoundingClientRect().top);
  expect(top).toBeGreaterThanOrEqual(7);
  expect(top).toBeLessThanOrEqual(16);
  await page.reload();
  await expect(header).toBeVisible();
  top = await header.evaluate((node) => node.getBoundingClientRect().top);
  expect(top).toBeGreaterThanOrEqual(7);
  expect(top).toBeLessThanOrEqual(16);
  const spacing = await page.evaluate(() => ({
    shellPadding: getComputedStyle(document.querySelector('.landing-shell')).paddingTop,
    pagePadding: getComputedStyle(document.querySelector('.ml-page')).paddingTop,
  }));
  expect(spacing.shellPadding).toBe('0px');
  expect(spacing.pagePadding).toBe('0px');
});

test('Magic Transform changes step without API calls and allows pause and play', async ({
  page,
}) => {
  await mockLanding(page);
  await page.goto('/#welcome');
  const frame = page.locator('#landing-transform');
  await expect(frame).toBeVisible();
  await expect(frame.locator('.ml-transform-stage')).toHaveCount(4);
  await frame.getByRole('button', { name: 'Pause automatic practice animation' }).click();
  await expect(
    frame.getByRole('button', { name: 'Play automatic practice animation' }),
  ).toBeVisible();
  await frame.getByRole('button', { name: /Review & reflect/ }).click();
  await expect(frame.locator('.ml-transform-result')).toContainText('One useful insight');
  await expect(frame.locator('.ml-transform-paper')).toContainText('Listen for pacing');
  await expect(frame.getByRole('button', { name: /Review & reflect/ })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await frame.getByRole('button', { name: /Repeat deliberately/ }).click();
  await expect(frame.locator('.ml-transform-result')).toContainText('Progress through practice');
  // Clicking a stage resumes automatic cycling; no manual Play press required.
  await expect(
    frame.getByRole('button', { name: 'Pause automatic practice animation' }),
  ).toBeVisible();
});

test('storytelling parallax pills are clickable, keyboard-accessible, and context-aware', async ({
  page,
}) => {
  await mockLanding(page);
  await page.goto('/#welcome');
  const panel = page.locator('.ml-parallax-widget');
  await expect(panel).toBeVisible();
  const pills = panel.locator('.ml-parallax-pill');
  await expect(pills).toHaveCount(6);
  await panel.getByRole('button', { name: 'Explore Intentional pauses' }).click();
  await expect(panel.getByRole('button', { name: 'Explore Intentional pauses' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(panel.locator('.ml-parallax-info')).toContainText('deliberate silence');
  await panel.getByRole('button', { name: 'Explore A memorable close' }).focus();
  await page.keyboard.press('Enter');
  await expect(panel.locator('.ml-parallax-info')).toContainText('one concise takeaway');
  await expect(panel.locator('.ml-parallax-practice')).toBeEnabled();
});

test('small viewport and reduced-motion preference preserve layout and interactions', async ({
  page,
}) => {
  await mockLanding(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#welcome');
  const transform = page.locator('#landing-transform');
  await expect(transform.locator('.ml-transform-stage')).toHaveCount(4);
  await transform.getByRole('button', { name: /Choose a focus/ }).click();
  await expect(transform.locator('.ml-transform-result')).toContainText('A clear starting point');
  const pills = page.locator('.ml-parallax-widget');
  await pills.getByRole('button', { name: 'Explore Story structure' }).click();
  await expect(pills.locator('.ml-parallax-info')).toContainText('beginning, a turning point');
  const animation = await page
    .locator('.ml-transform-engine')
    .evaluate((node) => getComputedStyle(node).animationName);
  expect(animation).toBe('none');
  const metrics = await page.evaluate(() => ({
    width: window.innerWidth,
    documentWidth: document.documentElement.scrollWidth,
  }));
  expect(metrics.documentWidth).toBeLessThanOrEqual(metrics.width + 1);
});
