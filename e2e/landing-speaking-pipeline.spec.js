import { expect, test } from '@playwright/test';

async function mockPublicLanding(page) {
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

test('interactive speaking pipeline illustrates a clear consent-aware fork', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await mockPublicLanding(page);
  await page.goto('/#welcome');
  const section = page.locator('#landing-pipeline');
  await expect(section.getByRole('heading', { name: /Small steps/i })).toBeVisible();
  const steps = section.locator('.ml-pipeline-node');
  await expect(steps).toHaveCount(5);
  await expect(section.locator('.ml-pipeline-track')).toHaveCount(4);
  await expect(section.getByRole('button', { name: /Record your take/i })).toHaveAttribute(
    'aria-pressed',
    'true',
  );

  await section.getByRole('button', { name: /Optional AI feedback/i }).click();
  await expect(section.getByRole('button', { name: /Optional AI feedback/i })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(section.locator('.ml-pipeline-detail')).toContainText('configured and you opt in');
  await expect(section.locator('.ml-pipeline-detail')).toContainText('Otherwise, continue');

  await section.getByRole('button', { name: /Reflect yourself/i }).click();
  await expect(section.getByRole('button', { name: /Reflect yourself/i })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(section.locator('.ml-pipeline-detail')).toContainText('do not need an AI score');

  await page.getByRole('button', { name: 'How it works', exact: true }).click();
  await expect(section).toBeInViewport();
  await expect(section.getByRole('button', { name: 'Try a session' })).toBeEnabled();
  expect(errors).toEqual([]);
});

test('pipeline and animated page adapt to mobile without horizontal overflow', async ({ page }) => {
  await mockPublicLanding(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#welcome');
  const section = page.locator('#landing-pipeline');
  await expect(section).toBeVisible();
  await expect(section.locator('.ml-pipeline-node')).toHaveCount(5);
  await expect(section.locator('.ml-pipeline-links')).toBeHidden();
  await section.getByRole('button', { name: /Pick a topic/i }).click();
  await expect(section.locator('.ml-pipeline-detail')).toContainText('Choose a five-minute');
  const dims = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(dims.scrollWidth).toBeLessThanOrEqual(dims.innerWidth + 1);
});

test('reduced-motion users do not receive marquee or animated pipeline beams', async ({ page }) => {
  await mockPublicLanding(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#welcome');
  await expect(page.locator('.ml-skill-marquee')).toBeVisible();
  const marquee = await page
    .locator('.ml-skill-track')
    .evaluate((node) => getComputedStyle(node).animationName);
  expect(marquee).toBe('none');
  const beam = await page
    .locator('.ml-pipeline-beam')
    .first()
    .evaluate((node) => getComputedStyle(node).animationName);
  expect(beam).toBe('none');
  await page
    .locator('#landing-pipeline')
    .getByRole('button', { name: /Watch & listen/i })
    .click();
  await expect(page.locator('.ml-pipeline-detail')).toContainText('Return to a recording');
});
