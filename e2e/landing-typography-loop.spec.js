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

test('landing has a seamless skills/logo loop and opens the real voice recorder', async ({
  page,
}) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await mockLanding(page);
  await page.goto('/#welcome');
  const loop = page.locator('.ml-logo-loop');
  await expect(loop).toBeVisible();
  await expect(loop.locator('.ml-logo-loop-group')).toHaveCount(2);
  await expect(loop.locator('.ml-logo-loop-item')).toHaveCount(16);
  await expect(page.locator('.ml-voice-pill')).toHaveCount(1);
  const pill = page.locator('.ml-voice-pill--feature');
  await expect(pill).toHaveAttribute(
    'aria-label',
    'Open the voice recorder for five-minute practice',
  );
  await pill.click();
  await expect(page).toHaveURL(/#voice$/);
  expect(errors).toEqual([]);
});

test('landing headings are restrained, workflow has a consistent light surface, and refresh starts at top', async ({
  page,
}) => {
  await mockLanding(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/#welcome');
  const heading = page.locator('.ml-hero h1');
  await expect(heading).toBeVisible();
  const metrics = await heading.evaluate((node) => ({
    size: parseFloat(getComputedStyle(node).fontSize),
    weight: Number(getComputedStyle(node).fontWeight),
  }));
  expect(metrics.size).toBeLessThan(80);
  expect(metrics.weight).toBeLessThan(700);
  const surface = page.locator('.ml-pipeline-surface');
  await expect(surface).toBeVisible();
  const style = await surface.evaluate((node) => ({
    background: getComputedStyle(node).backgroundColor,
    border: getComputedStyle(node).borderTopWidth,
  }));
  expect(style.background).toBe('rgb(255, 255, 255)');
  expect(style.border).toBe('1px');
  await page.evaluate(() => window.scrollTo(0, 1700));
  await page.reload();
  await expect(heading).toBeVisible();
  const y = await page.evaluate(() => window.scrollY);
  expect(y).toBeLessThan(5);
});

test('compact mobile layout avoids horizontal scroll and motion stops on reduced motion', async ({
  page,
}) => {
  await mockLanding(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#welcome');
  await expect(page.locator('.ml-voice-pill--feature')).toBeVisible();
  await expect(page.locator('.ml-logo-loop')).toBeVisible();
  const computed = await page
    .locator('.ml-logo-loop-track')
    .evaluate((element) => getComputedStyle(element).animationName);
  expect(computed).toBe('none');
  const bars = await page
    .locator('.ml-voice-pill-wave i')
    .first()
    .evaluate((element) => getComputedStyle(element).animationName);
  expect(bars).toBe('none');
  const dims = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(dims.scrollWidth).toBeLessThanOrEqual(dims.innerWidth + 1);
});
