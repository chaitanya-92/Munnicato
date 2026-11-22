import { test, expect } from '@playwright/test';

test('Munnicato renders without React runtime errors and navigates between views', async ({
  page,
}) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/#studio');
  await expect(page.getByText('Studio', { exact: true }).first()).toBeVisible();
  await expect(page.getByRole('button', { name: /Start recording/i })).toBeVisible();

  await page.getByRole('button', { name: /Daily Vocabulary/i }).click();
  await expect(page.getByRole('heading', { name: 'Daily Vocabulary' })).toBeVisible();
  await expect(page.getByText('Mark practiced').first()).toBeVisible();

  await page.getByRole('button', { name: /Better Questions/i }).click();
  await expect(page.getByRole('heading', { name: 'Ask Better Questions' })).toBeVisible();

  await page.getByRole('button', { name: /^Coach/i }).click();
  await expect(page.getByRole('heading', { name: 'Personal Coach' })).toBeVisible();

  await page.getByRole('button', { name: /^Insights/i }).click();
  await expect(page.getByText('Progress overview')).toBeVisible();

  await page.getByRole('button', { name: /^Recordings/i }).click();
  await expect(page.getByRole('heading', { name: 'Recordings' })).toBeVisible();

  await page.getByRole('button', { name: /Voice Recorder/i }).click();
  await expect(page.getByRole('heading', { name: 'Voice Recorder' })).toBeVisible();
  expect(errors).toEqual([]);
});

test('sidebar can collapse and expand without losing selected view', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/#vocabulary');
  await expect(page.getByRole('heading', { name: 'Daily Vocabulary' })).toBeVisible();
  await page.getByRole('button', { name: 'Collapse sidebar' }).click();
  await expect(page.getByRole('button', { name: 'Expand sidebar' })).toBeVisible();
  await page.getByRole('button', { name: 'Expand sidebar' }).click();
  await expect(page.getByRole('heading', { name: 'Daily Vocabulary' })).toBeVisible();
  expect(errors).toEqual([]);
});
