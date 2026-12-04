import { test, expect } from '@playwright/test';

test('landing contains a floating navbar, real feature carousel links and a four-stage practice flow', async ({
  page,
}) => {
  await page.goto('/#welcome');
  await expect(page.getByTestId('landing-page')).toBeVisible();
  await expect(page.locator('.ml-floating-header')).toBeVisible();
  await expect(page.locator('.ml-native-card')).toHaveCount(17);
  await expect(page.locator('.ml-journey-step')).toHaveCount(4);
  await expect(page.locator('.ml-metrics, .ml-map-section, .muni-globe-panel')).toHaveCount(0);
  await expect(
    page.getByRole('heading', { name: /Speak with clarity.*Make it count/i }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Scroll to explore the platform' }).click();
  await expect(page.locator('#landing-features')).toBeInViewport();
});

test('practice stages continue to auto-advance after manually selecting a stage', async ({
  page,
}) => {
  await page.goto('/#welcome');
  const demo = page.locator('#landing-transform');
  await demo.scrollIntoViewIfNeeded();
  const stages = demo.locator('.ml-transform-stage');
  await stages.nth(1).click();
  await expect(stages.nth(1)).toHaveAttribute('aria-pressed', 'true');
  await expect(stages.nth(1)).toHaveAttribute('aria-pressed', 'false', { timeout: 7500 });
});

test('mobile nav preserves all section links', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#welcome');
  const menuButton = page.getByRole('button', { name: 'Open navigation menu' });
  await expect(menuButton).toBeVisible();
  await menuButton.click();
  await expect(page.getByRole('navigation', { name: 'Mobile website navigation' })).toBeVisible();
  await page
    .getByRole('navigation', { name: 'Mobile website navigation' })
    .getByRole('button', { name: 'FAQ' })
    .click();
  await expect(page.locator('#landing-faq')).toBeInViewport();
});
