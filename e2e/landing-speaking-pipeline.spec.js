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
        enabled: false, words: true, phrases: true, questions: true,
        intervalSeconds: 45, displaySeconds: 12,
        presentation: 'card', pauseDuringRecording: true,
      }),
    }),
  );
}

test('compact communication pipeline replaces counters and keeps navigation functional', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await mockPublicLanding(page);
  await page.goto('/#welcome');
  const section = page.locator('#landing-pipeline');
  await expect(section.getByRole('heading', { name: /Four steps to a clearer voice/i })).toBeVisible();
  await expect(page.locator('.ml-metric')).toHaveCount(0);
  await expect(section.locator('.ml-journey-step')).toHaveCount(4);
  await expect(section.locator('.ml-journey-connector')).toHaveCount(3);
  await expect(section.getByRole('button', { name: /Choose: Pick a prompt/i })).toHaveAttribute(
    'aria-pressed', 'true',
  );
  await section.getByRole('button', { name: /Reflect: Listen back/i }).click();
  await expect(section.getByRole('button', { name: /Reflect: Listen back/i })).toHaveAttribute(
    'aria-pressed', 'true',
  );
  await expect(section.locator('.ml-journey-bottom')).toContainText('AI feedback is optional');
  await section.getByRole('button', { name: /Improve: Practice with intention/i }).click();
  await expect(section.locator('.ml-journey-bottom')).toContainText('repetition');
  await page.getByRole('button', { name: 'How it works', exact: true }).click();
  await expect(section).toBeInViewport();
  await expect(section.getByRole('button', { name: 'Try a session' })).toBeEnabled();
  expect(errors).toEqual([]);
});

test('communication pipeline and Magic Bento adapt to mobile without overflow', async ({ page }) => {
  await mockPublicLanding(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#welcome');
  const section = page.locator('#landing-pipeline');
  await expect(section.locator('.ml-journey-step')).toHaveCount(4);
  await expect(page.locator('.ml-bento-card')).toHaveCount(6);
  await section.getByRole('button', { name: /Speak: Record your response/i }).click();
  await expect(section.locator('.ml-journey-bottom')).toContainText('five minutes');
  const dims = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(dims.scrollWidth).toBeLessThanOrEqual(dims.innerWidth + 1);
});

test('reduced-motion preference turns off marquee and pipeline transitions', async ({ page }) => {
  await mockPublicLanding(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#welcome');
  await expect(page.locator('.ml-skill-marquee')).toBeVisible();
  const marquee = await page.locator('.ml-skill-track').evaluate(
    (node) => getComputedStyle(node).animationName,
  );
  expect(marquee).toBe('none');
  const story = page.locator('#landing-pipeline');
  await story.getByRole('button', { name: /Reflect: Listen back/i }).click();
  await expect(story.locator('.ml-journey-bottom')).toContainText('Notice what felt clear');
  const pointerEffect = await page.locator('.ml-bento-card').first().evaluate(
    (node) => getComputedStyle(node).transitionDuration,
  );
  expect(pointerEffect).toContain('0s');
});
