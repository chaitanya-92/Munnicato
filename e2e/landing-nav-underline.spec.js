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
    route.fulfill({ status: 200, contentType: 'application/json', body: '[]' }),
  );
}

test('desktop navbar uses aligned editorial links and a sliding underline, not a filled pill', async ({
  page,
}) => {
  await mockLanding(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/#welcome');

  const frame = page.locator('.ml-floating-header .ml-header-inner');
  const nav = page.getByRole('navigation', { name: 'Website navigation' });
  await expect(nav).toBeVisible();
  const roundness = await frame.evaluate((node) =>
    parseFloat(getComputedStyle(node).borderTopLeftRadius),
  );
  expect(roundness).toBeLessThanOrEqual(18);

  const positions = await nav.locator('button').evaluateAll((buttons) =>
    buttons.map((button) => {
      const box = button.getBoundingClientRect();
      return { x: box.x, centerY: box.y + box.height / 2 };
    }),
  );
  expect(positions).toHaveLength(5);
  for (let index = 1; index < positions.length; index++) {
    expect(positions[index].x).toBeGreaterThan(positions[index - 1].x);
    expect(Math.abs(positions[index].centerY - positions[0].centerY)).toBeLessThanOrEqual(2);
  }

  const how = nav.getByRole('button', { name: 'How it works' });
  await how.hover();
  const hover=nav.locator(':scope > .muni-tab-moving-hover');
  await expect(hover).toHaveCSS('opacity','1');
  await expect.poll(async()=>{const a=await hover.boundingBox(),b=await how.boundingBox();return a&&b?Math.abs(a.y+a.height-(b.y+b.height-3)):100;}).toBeLessThan(2);
  expect((await hover.boundingBox()).height).toBeLessThanOrEqual(2);
  await expect(how.locator('.motion-pill-content')).toHaveText('How it works');
  await how.click();
  await expect(how).toHaveAttribute('aria-current', 'page');
  const active = how.locator('.motion-pill-active');
  await expect(active).toBeVisible();
  const appearance = await active.evaluate((node) => {
    const indicator = node.getBoundingClientRect();
    const button = node.parentElement.getBoundingClientRect();
    const css = getComputedStyle(node);
    return {
      height: indicator.height,
      lowerGap: button.bottom - indicator.bottom,
      border: css.borderTopWidth,
    };
  });
  expect(appearance.height).toBeLessThanOrEqual(3);
  expect(appearance.lowerGap).toBeLessThanOrEqual(7);
  expect(appearance.border).toBe('0px');
  const practice=nav.getByRole('button',{name:'Practice',exact:true});
  await practice.hover();
  await expect(hover).toHaveCSS('opacity','1');
  expect((await hover.boundingBox()).height).toBeLessThanOrEqual(2);
  await expect(how).toHaveAttribute('aria-current','page');
  await page.mouse.move(10,10);
  await expect(hover).toHaveCSS('opacity','0');
});

for (const viewport of [
  { width: 820, height: 900 },
  { width: 390, height: 844 },
]) {
  test('compact navigation remains usable at ' + viewport.width + 'px', async ({ page }) => {
    await mockLanding(page);
    await page.setViewportSize(viewport);
    await page.goto('/#welcome');
    const menu = page.getByRole('button', { name: 'Open navigation menu' });
    await expect(menu).toBeVisible();
    await menu.click();
    const links = page.getByRole('navigation', { name: 'Mobile website navigation' });
    await expect(links).toBeVisible();
    await links.getByRole('button', { name: 'FAQ' }).click();
    await expect(page.getByRole('navigation', { name: 'Mobile website navigation' })).toHaveCount(
      0,
    );
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
    ).toBeLessThanOrEqual(2);
  });
}
