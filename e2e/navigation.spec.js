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

test('sidebar remains pinned while long Coach content scrolls, both expanded and collapsed', async ({
  page,
}) => {
  await page.goto('/#coach');
  const sidebar = page.getByRole('complementary', { name: 'Workspace navigation' });
  await expect(sidebar).toBeVisible();
  const topBefore = await sidebar.evaluate((element) => element.getBoundingClientRect().top);
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(100);
  await expect
    .poll(() => sidebar.evaluate((element) => element.getBoundingClientRect().top))
    .toBeCloseTo(topBefore, 0);
  await expect(sidebar.getByRole('button', { name: /Studio/i })).toBeVisible();
  await page.getByRole('button', { name: 'Collapse sidebar' }).click();
  await expect(sidebar.getByRole('button', { name: 'Studio' })).toBeVisible();
  await expect
    .poll(() => sidebar.evaluate((element) => element.getBoundingClientRect().top))
    .toBeCloseTo(topBefore, 0);
  await page.getByRole('button', { name: 'Expand sidebar' }).click();
  await expect(sidebar.getByRole('button', { name: /Coach/i })).toHaveAttribute(
    'aria-current',
    'page',
  );
});

test('Coach practice lets the user choose video or audio without losing the prompt', async ({
  page,
}) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/#coach');
  await page.getByRole('button', { name: 'Practice this' }).click();
  const modal = page.getByRole('dialog', { name: 'Choose recording format' });
  await expect(modal).toBeVisible();
  await expect(modal.getByText('How would you like to practice?')).toBeVisible();
  await modal.getByRole('button', { name: 'Record voice' }).click();
  await expect(page).toHaveURL(/#voice$/);
  await expect(page.getByRole('heading', { name: 'Voice Recorder' })).toBeVisible();
  await expect(page.getByText('Practice focus:')).toBeVisible();
  await page.getByRole('button', { name: /Coach/i }).click();
  await page.getByRole('button', { name: 'Practice this' }).click();
  await page
    .getByRole('dialog', { name: 'Choose recording format' })
    .getByRole('button', { name: 'Record video' })
    .click();
  await expect(page).toHaveURL(/#studio$/);
  await expect(page.getByText('Practice focus:')).toBeVisible();
  expect(errors).toEqual([]);
});

test('practice format chooser can cancel with Escape', async ({ page }) => {
  await page.goto('/#coach');
  await page.getByRole('button', { name: 'Practice this' }).click();
  await expect(page.getByRole('dialog', { name: 'Choose recording format' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog', { name: 'Choose recording format' })).toHaveCount(0);
  await expect(page).toHaveURL(/#coach$/);
});
