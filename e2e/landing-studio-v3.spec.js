import { expect, test } from '@playwright/test';

async function mockLanding(page, connected = false) {
  await page.route('**/api/status', route => route.fulfill({
    status: 200, contentType: 'application/json',
    body: JSON.stringify({ connected, oauthConfigured: true,
      user: connected ? { id: 'landing-ui', name: 'UI Tester', email: 'ui@example.invalid' } : null }),
  }));
  await page.route('**/api/settings', route => route.fulfill({
    status: 200, contentType: 'application/json',
    body: JSON.stringify({ enabled: false, words: true, phrases: true,
      questions: true, intervalSeconds: 45, displaySeconds: 12,
      presentation: 'card', pauseDuringRecording: true }),
  }));
}

test('floating navbar keeps functioning when compact and exposes usable mobile menu', async ({ page }) => {
  await mockLanding(page);
  await page.goto('/#welcome');
  const nav = page.locator('.ml-floating-header');
  await expect(nav).toBeVisible();
  await expect(page.locator('.ml-floating-navbar')).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, 900));
  await expect(nav).toHaveClass(/is-compact/);
  await page.locator('.ml-floating-links').getByRole('button', { name: 'FAQ' }).click();
  await expect(page.locator('#landing-faq')).toBeInViewport();
  await page.setViewportSize({ width: 390, height: 844 });
  const toggle = page.getByRole('button', { name: 'Open navigation menu' });
  await toggle.click();
  await expect(page.getByRole('navigation', { name: 'Mobile website navigation' })).toBeVisible();
  await page.getByRole('navigation', { name: 'Mobile website navigation' })
    .getByRole('button', { name: 'Platform' }).click();
  await expect(page.getByRole('navigation', { name: 'Mobile website navigation' })).toHaveCount(0);
  await expect(page.locator('#landing-features')).toBeInViewport();
});

test('Magic Bento replaces the old cards and removed sections do not persist', async ({ page }) => {
  await mockLanding(page);
  await page.goto('/#welcome');
  await expect(page.locator('.ml-overview-card')).toHaveCount(0);
  const bento = page.locator('.ml-magic-bento');
  await expect(bento.locator('.ml-bento-card')).toHaveCount(6);
  await expect(page.getByText('One voice. Every kind of conversation.')).toHaveCount(0);
  await expect(page.getByText('What you practice here')).toHaveCount(0);
  await expect(page.locator('.ml-map-section')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: /Speak with clarity/i })).toBeVisible();
  await expect(page.locator('.ml-voice-strands svg')).toBeVisible();
  await expect(page.locator('.ml-split-word')).toHaveCount(3);
  await page.getByRole('button', { name: 'Open Voice Recorder' }).click();
  await expect(page).toHaveURL(/#voice$/);
});

test('hero CTA and vertical scroll marker keep existing navigation', async ({ page }) => {
  await mockLanding(page);
  await page.goto('/#welcome');
  await page.getByRole('button', { name: 'Scroll to Platform section' }).click();
  await expect(page.locator('#landing-features')).toBeInViewport();
  await page.getByRole('button', { name: 'See how it works' }).click();
  await expect(page.locator('#landing-pipeline')).toBeInViewport();
  await page.getByRole('button', { name: 'Start your first session' }).click();
  await expect(page).toHaveURL(/#studio$/);
});

test('reduced motion removes active voice artwork animation', async ({ page }) => {
  await mockLanding(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#welcome');
  await expect(page.locator('.ml-voice-strands svg')).toBeVisible();
  const bounce = await page.locator('.ml-bento-wave i').first().evaluate(
    node => getComputedStyle(node).animationName);
  expect(bounce).toBe('none');
  await expect(page.locator('#landing-transform .ml-transform-stage')).toHaveCount(4);
});
