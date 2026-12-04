import { test, expect } from '@playwright/test';

async function mockLanding(page) {
  await page.route('**/api/status', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ connected: false, oauthConfigured: true, user: null }),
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

for (const width of [1440, 1280]) {
  test('Landing content uses one 1080px editorial grid at ' + width + 'px', async ({ page }) => {
    await mockLanding(page);
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/#welcome');
    await expect(page.locator('.ml-hero-inner')).toBeVisible();
    await expect(page.locator('.ml-faq')).toBeVisible();
    // Measure final layout, not the reveal animation's transient scale.
    await page.emulateMedia({reducedMotion:'reduce'});
    const geometry = await page.evaluate(() => {
      const selectors = [
        '.ml-hero-inner',
        '.ml-journey-inner',
        '.ml-overview',
        '.ml-pipeline-inner',
        '.ml-transform-frame',
        '.ml-feature-row',
        '.ml-faq',
        '.ml-footer',
      ];
      return selectors.map((selector) => {
        const node = document.querySelector(selector);
        if (!node) return { selector, missing: true };
        const r = node.getBoundingClientRect();
        return { selector, left: r.left, right: r.right, width: r.width };
      });
    });
    for (const block of geometry) {
      expect(block.missing, block.selector + ' is missing').not.toBe(true);
      expect(block.width, block.selector + ' exceeds the content grid').toBeLessThanOrEqual(1082);
      expect(
        Math.abs(block.left - geometry[0].left),
        block.selector + ' left gutter misaligned',
      ).toBeLessThanOrEqual(3);
      expect(
        Math.abs(block.right - geometry[0].right),
        block.selector + ' right gutter misaligned',
      ).toBeLessThanOrEqual(3);
    }
  });
}

test('landing keeps a narrow viewport readable without horizontal scrolling', async ({ page }) => {
  await mockLanding(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#welcome');
  await expect(page.getByRole('heading', { name: /Speak with clarity/ })).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
  ).toBeLessThanOrEqual(2);
});
