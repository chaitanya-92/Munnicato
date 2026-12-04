import { test, expect } from '@playwright/test';

function luminance([r, g, b]) {
  const linear = [r, g, b].map((value) => {
    const channel = value / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

function contrast(a, b) {
  const light = Math.max(luminance(a), luminance(b));
  const dark = Math.min(luminance(a), luminance(b));
  return (light + 0.05) / (dark + 0.05);
}

function rgb(value) {
  return value
    .match(/\d+(?:\.\d+)?/g)
    .slice(0, 3)
    .map(Number);
}

test('private sign-in header displays a high contrast logo on the dark top bar', async ({
  page,
}) => {
  await page.goto('/#studio');
  await expect(page.locator('.sidebar-brand .brand-wordmark')).toBeVisible();
  const colors = await page.evaluate(() => {
    // Exercise the same reusable Logo component and the production-only
    // private-access-header styles without bypassing production authentication.
    const logo = document.querySelector('.sidebar-brand .brand-wordmark')?.parentElement;
    if (!logo) throw new Error('Shared Logo component was not rendered');
    const header = document.createElement('header');
    header.className = 'private-access-header';
    header.appendChild(logo.cloneNode(true));
    document.body.append(header);
    const wordmark = header.querySelector('.brand-wordmark');
    const icon = header.querySelector('.brand-mark');
    const result = {
      header: getComputedStyle(header).backgroundColor,
      text: getComputedStyle(wordmark).color,
      icon: getComputedStyle(icon).color,
      textVisible: wordmark.getBoundingClientRect().width > 60,
    };
    header.remove();
    return result;
  });

  expect(colors.textVisible).toBe(true);
  expect(contrast(rgb(colors.text), rgb(colors.header))).toBeGreaterThan(7);
  expect(colors.icon).toBe('rgb(255, 255, 255)');
});

test('mobile navigation uses the same readable brand wordmark', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#studio');
  const wordmark = page.locator('.workspace-topbar .brand-wordmark');
  await expect(wordmark).toBeVisible();
  const colors = await wordmark.evaluate((node) => ({
    text: getComputedStyle(node).color,
    background: getComputedStyle(node.closest('.workspace-topbar')).backgroundColor,
  }));
  expect(contrast(rgb(colors.text), rgb(colors.background))).toBeGreaterThan(7);
});
