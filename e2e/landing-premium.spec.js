import { expect, test } from '@playwright/test';

async function mockLanding(page) {
  await page.route('**/api/status', (route) => route.fulfill({
    status: 200, contentType: 'application/json',
    body: JSON.stringify({ connected: false, oauthConfigured: true, user: null }),
  }));
  await page.route('**/api/settings', (route) => route.fulfill({
    status: 200, contentType: 'application/json',
    body: JSON.stringify({ enabled: false, words: true, phrases: true, questions: true,
      intervalSeconds: 45, displaySeconds: 12, presentation: 'card', pauseDuringRecording: true }),
  }));
}

test('premium landing shows Magic Bento, four-step journey, split heading and preview strands', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await mockLanding(page);
  await page.goto('/#welcome');
  await expect(page.locator('.ml-magic-bento .ml-bento-card')).toHaveCount(6);
  await expect(page.locator('.ml-journey-step')).toHaveCount(4);
  for(const title of ['Choose','Speak','Reflect','Improve']) {
    await expect(page.locator('.ml-journey').getByRole('heading',{name:title,exact:true})).toBeVisible();
  }
  await expect(page.locator('.ml-split-word')).toHaveCount(3);
  await expect(page.locator('.ml-studio-strands .ml-strand-path')).toHaveCount(5);
  await expect(page.locator('.ml-metrics')).toHaveCount(0);
  await expect(page.locator('.ml-map-section')).toHaveCount(0);
  await expect(page.locator('.muni-globe-panel')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Scroll to Platform section' })).toBeVisible();
  expect(errors).toEqual([]);
});

test('floating navbar condenses on scroll; feature tiles preserve route behavior', async ({ page }) => {
  await mockLanding(page);
  await page.goto('/#welcome');
  const navbar=page.locator('.ml-header');
  await expect(navbar).not.toHaveClass(/is-condensed/);
  await page.evaluate(() => window.scrollTo(0, 750));
  await expect(navbar).toHaveClass(/is-condensed/);
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(navbar).not.toHaveClass(/is-condensed/);
  await page.locator('.ml-bento-card--voice').click();
  await expect(page).toHaveURL(/#voice$/);
});

test('magic transform tabs continue autoplay after a manually selected tab', async ({ page }) => {
  await mockLanding(page);
  await page.goto('/#welcome');
  const frame = page.locator('#landing-transform');
  await frame.scrollIntoViewIfNeeded();
  await frame.getByRole('button',{name:/Review & reflect/}).click();
  await expect(frame.getByRole('button',{name:'Pause automatic practice animation'})).toBeVisible();
  await expect(frame.getByRole('button',{name:/Review & reflect/})).toHaveAttribute('aria-pressed','true');
  await expect(frame.getByRole('button',{name:/Repeat deliberately/})).toHaveAttribute('aria-pressed','true',{timeout:7000});
});

test('premium layout stays usable on small screens and respects reduced motion', async ({ page }) => {
  await mockLanding(page);
  await page.setViewportSize({width:390,height:844});
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/#welcome');
  await expect(page.locator('.ml-header')).toBeVisible();
  await expect(page.locator('.ml-bento-card')).toHaveCount(6);
  const bento = page.locator('.ml-bento-card--video');
  await bento.scrollIntoViewIfNeeded();
  await expect(bento).toBeVisible();
  const animation = await page.locator('.ml-strand-path').first().evaluate(el=>getComputedStyle(el).animationName);
  expect(animation).toBe('none');
  const dims = await page.evaluate(()=>({scrollWidth:document.documentElement.scrollWidth,innerWidth:window.innerWidth}));
  expect(dims.scrollWidth).toBeLessThanOrEqual(dims.innerWidth+1);
});
