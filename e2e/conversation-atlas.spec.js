import { test, expect } from '@playwright/test';

const preferences = {
  enabled: false,
  words: true,
  phrases: true,
  questions: true,
  intervalSeconds: 45,
  displaySeconds: 12,
  presentation: 'card',
  pauseDuringRecording: true,
};
async function setup(page) {
  await page.route('**/api/status', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        connected: true,
        oauthConfigured: true,
        user: { id: 'atlas-qa', name: 'Atlas Tester', email: 'atlas@test.invalid' },
      }),
    }),
  );
  await page.route('**/api/settings', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(preferences),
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
const title = (page) => page.locator('.atlas-canvas-body h2');

test('Conversation Atlas uses real 66-item index and keyboard-responsive arc', async ({ page }) => {
  await setup(page);
  await page.goto('/#topics');
  await expect(page.getByRole('heading', { name: 'Conversation Atlas.' })).toBeVisible();
  await expect(page.locator('.atlas-index-row')).toHaveCount(66);
  await expect(page.locator('.topics-idea-carousel')).toHaveCount(0);
  await expect(page.locator('.topics-featured-card')).toHaveCount(0);
  const before = await title(page).textContent();
  const arc = page.getByRole('listbox', { name: /Conversation arc/ });
  await arc.focus();
  await page.keyboard.press('ArrowDown');
  await expect(title(page)).not.toHaveText(before);
  await page.keyboard.press('ArrowUp');
  await expect(title(page)).toHaveText(before);
  await expect(arc.locator('[aria-selected="true"]')).toHaveCount(1);
});

test('filter, search and saved-only index stay synchronized with selected canvas', async ({
  page,
}) => {
  await setup(page);
  await page.goto('/#topics');
  const search = page.getByRole('searchbox', { name: 'Search speaking topics' });
  await search.fill('privacy');
  await expect(page.locator('.atlas-index-row')).toHaveCount(1);
  await expect(title(page)).toContainText('privacy');
  const save = page.getByRole('button', { name: 'Save topic', exact: true });
  await save.click();
  await expect(save).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: /^Saved 1$/ }).click();
  await expect(page.locator('.atlas-index-row')).toHaveCount(1);
  await page.getByRole('button', { name: 'Clear search' }).click();
  await expect(page.locator('.atlas-index-row')).toHaveCount(1);

  await page.reload();
  await expect(page.getByRole('heading', { name: 'Conversation Atlas.' })).toBeVisible();
  await page.getByRole('button', { name: /^Saved 1$/ }).click();
  await expect(page.locator('.atlas-index-row')).toHaveCount(1);
  await expect(title(page)).toContainText('privacy');
  await page.getByRole('button', { name: /Explore today’s pick/ }).click();
  await expect(page.locator('.atlas-index-row')).toHaveCount(66);
});

test('true random Surprise Me avoids immediate repeats and preserves recorder chooser', async ({
  page,
}) => {
  await setup(page);
  await page.goto('/#topics');
  const before = await title(page).textContent();
  await page.getByRole('button', { name: 'Surprise me with a random conversation' }).click();
  const after = await title(page).textContent();
  expect(after).not.toBe(before);
  await page.getByRole('button', { name: 'Start speaking' }).click();
  const chooser = page.getByRole('dialog', { name: 'Choose recording format' });
  await expect(chooser).toBeVisible();
  await expect(chooser.getByText('Five-minute topic:')).toBeVisible();
  await chooser.getByRole('button', { name: 'Record voice' }).click();
  await expect(page).toHaveURL(/#voice$/);
  await expect(page.getByText(after, { exact: true })).toBeVisible();
});

test('Focus view morph has Escape, backdrop dismissal, and accessible actions', async ({
  page,
}) => {
  await setup(page);
  await page.goto('/#topics');
  await page.getByRole('button', { name: 'Focus view' }).click();
  const focus = page.getByRole('dialog', { name: 'Focused conversation' });
  await expect(focus).toBeVisible();
  await expect(
    focus.getByRole('button', { name: 'Start a five-minute conversation' }),
  ).toBeVisible();
  await expect(focus.getByRole('button', { name: 'Save for later' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(focus).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Focus view' })).toBeFocused();
  await page.getByRole('button', { name: 'Focus view' }).click();
  await page.mouse.click(12, 12);
  await expect(focus).toHaveCount(0);
});

test('Category and difficulty filters return actual matching topic metadata', async ({ page }) => {
  await setup(page);
  await page.goto('/#topics');
  await page.getByRole('combobox', { name: 'Topic category' }).click();
  await page.getByRole('option', { name: 'Technology', exact: true }).click();
  await page.getByRole('combobox', { name: 'Topic difficulty' }).click();
  await page.getByRole('option', { name: 'Hard', exact: true }).click();
  await expect(page.locator('.atlas-index-row')).toHaveCount(2);
  await expect(page.locator('.atlas-index-row .atlas-index-label small').first()).toContainText(
    'Technology · Hard',
  );
});

for (const viewport of [
  { width: 1440, height: 900 },
  { width: 1024, height: 768 },
  { width: 820, height: 900 },
  { width: 390, height: 844 },
]) {
  test(
    'Atlas stays readable with no horizontal overflow at ' + viewport.width + 'px',
    async ({ page }) => {
      await setup(page);
      await page.setViewportSize(viewport);
      await page.goto('/#topics');
      await expect(page.getByRole('heading', { name: 'Conversation Atlas.' })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Start speaking' })).toBeVisible();
      await expect(page.locator('.atlas-index-row')).toHaveCount(66);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
      ).toBeLessThanOrEqual(2);
    },
  );
}
