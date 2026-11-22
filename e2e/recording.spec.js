import { test, expect } from '@playwright/test';

test('mobile sidebar opens, selects a view, and closes without covering content', async ({
  page,
}) => {
  const failures = [];
  page.on('pageerror', (error) => failures.push(error.message));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#studio');
  await expect(page.getByRole('button', { name: 'Open navigation sidebar' })).toBeVisible();
  await page.getByRole('button', { name: 'Open navigation sidebar' }).click();
  const mobileNav = page.getByRole('complementary', { name: 'Mobile navigation' });
  await expect(mobileNav).toBeVisible();
  await mobileNav.getByRole('button', { name: /Better Questions/i }).click();
  await expect(page.getByRole('heading', { name: 'Ask Better Questions' })).toBeVisible();
  await expect(mobileNav).toHaveCount(0);
  await page.getByRole('button', { name: 'Open navigation sidebar' }).click();
  await page.getByRole('button', { name: 'Close sidebar' }).click();
  await expect(mobileNav).toHaveCount(0);
  expect(failures).toEqual([]);
});

test('video recording waits for permission, finalization, review and retake', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/#studio');
  const studio = page.locator('#studio');
  const start = studio.getByRole('button', { name: /Start recording/i });
  const stop = studio.getByRole('button', { name: /Stop recording/i });
  await expect(start).toBeDisabled();
  await expect(stop).toBeDisabled();
  await expect(studio.getByText('Camera off', { exact: true })).toBeVisible();
  await studio.getByRole('button', { name: 'Enable camera' }).click();
  await expect(studio.getByText('Camera ready', { exact: true })).toBeVisible({ timeout: 15000 });
  await expect(start).toBeEnabled();
  await start.click();
  await expect(studio.getByText('Recording', { exact: false }).first()).toBeVisible();
  await expect(stop).toBeEnabled();
  await page.waitForTimeout(1300);
  await stop.click();
  await expect(stop).toBeDisabled();
  await expect(studio.getByText('Review recording', { exact: true })).toBeVisible({
    timeout: 15000,
  });
  await expect(studio.locator('video[controls]')).toBeVisible();
  await expect(studio.getByRole('button', { name: 'Edit video' })).toBeEnabled();
  await expect(studio.getByRole('button', { name: 'Save video to Drive' })).toBeDisabled();
  await studio.getByRole('button', { name: 'Retake' }).click();
  await expect(studio.getByText('Camera off', { exact: true })).toBeVisible();
  await expect(start).toBeDisabled();
  expect(errors).toEqual([]);
});

test('voice recording finishes and can be discarded without leaving the site', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/#voice');
  await page.getByRole('button', { name: 'Start voice recording' }).click();
  await expect(page.getByText('Recording', { exact: true })).toBeVisible({ timeout: 15000 });
  await page.waitForTimeout(800);
  await page.getByRole('button', { name: 'Stop recording' }).click();
  await expect(page.getByText('Review', { exact: true })).toBeVisible({ timeout: 15000 });
  await expect(page.locator('audio[controls]')).toBeVisible();
  await page.getByRole('button', { name: 'Discard and retry' }).click();
  await expect(page.getByRole('button', { name: 'Start voice recording' })).toBeVisible();
  expect(errors).toEqual([]);
});
