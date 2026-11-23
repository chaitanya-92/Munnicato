import { test, expect } from '@playwright/test';

async function mockSession(page) {
  let dailyWrites = 0;
  let preferencesWrites = 0;
  let state = { date: '2026-11-23', practicedWords: [], questionPracticed: false };

  await page.route('**/api/status', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        connected: true,
        oauthConfigured: true,
        user: { id: 'voc-smoke', name: 'Voc User', email: 'user@example.invalid' },
      }),
    }),
  );
  await page.route('**/api/recordings', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: '[]',
    }),
  );
  await page.route('**/api/settings', (route) => {
    if (route.request().method() === 'PUT') preferencesWrites += 1;
    return route.fulfill({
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
    });
  });
  await page.route('**/api/daily-learning/*', (route) => {
    if (route.request().method() === 'PUT') {
      dailyWrites += 1;
      state = { ...state, ...route.request().postDataJSON() };
    }
    return route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(state),
    });
  });
  return {
    dailyWrites: () => dailyWrites,
    preferencesWrites: () => preferencesWrites,
    getState: () => state,
  };
}

test('vocabulary replacement is unique, persisted and local-only; studied cards turn to next words', async ({
  page,
}) => {
  const api = await mockSession(page);
  await page.goto('/#vocabulary');
  const cards = page.locator('.vocabulary-stack-card');
  await expect(cards).toHaveCount(3);
  const words = () => cards.locator('h2').allTextContents();
  const original = await words();
  expect(new Set(original).size).toBe(3);

  await page.getByRole('button', { name: 'Replace all three vocabulary cards' }).click();
  await expect.poll(async () => (await words()).join('|')).not.toBe(original.join('|'));
  const replaced = await words();
  expect(new Set(replaced).size).toBe(3);
  expect(replaced.every((name) => !original.includes(name))).toBe(true);
  expect(api.dailyWrites()).toBe(0);
  expect(api.preferencesWrites()).toBe(0);

  await page.reload();
  await expect(cards).toHaveCount(3);
  expect(await words()).toEqual(replaced);

  await page.getByRole('button', { name: /^Mark practiced/ }).first().click();
  await expect.poll(() => api.dailyWrites()).toBe(1);
  const current = (await words())[0];
  await page.getByRole('button', { name: 'Next word after ' + current }).click();
  await expect.poll(async () => (await words())[0]).not.toBe(current);
  expect(new Set(await words()).size).toBe(3);
  expect(api.dailyWrites()).toBe(1);
  expect(api.getState().practicedWords).toContain(current.toLowerCase());
});

test('pronunciation uses selectable installed browser voice and delivery profile', async ({
  page,
}) => {
  const api = await mockSession(page);
  await page.goto('/#vocabulary');
  const voice = page.getByRole('combobox', { name: 'Pronunciation voice' });
  const delivery = page.getByRole('combobox', { name: 'Pronunciation delivery' });
  await expect(voice).toContainText(/Google voice|No Google voices available/);
  await delivery.click();
  await page.getByRole('option', { name: 'Clear · slower' }).click();
  await expect(delivery).toContainText('Clear · slower');
  expect(await page.evaluate(() => localStorage.getItem('munnicato-pronunciation-delivery'))).toBe(
    'clear',
  );
  expect(api.preferencesWrites()).toBe(0);
});

test('DaisyUI topic carousel scrolls forward to browse beyond the first row', async ({ page }) => {
  await mockSession(page);
  await page.setViewportSize({ width: 1450, height: 900 });
  await page.goto('/#topics');
  const track = page.getByRole('region', { name: 'Browse more speaking ideas' });
  await expect(track).toBeVisible();
  await expect(track.locator('.topics-carousel-item')).toHaveCount(66);
  expect(await track.evaluate((el) => getComputedStyle(el).scrollSnapType)).toContain('x');
  const initial = await track.evaluate((node) => node.scrollLeft);
  await page.getByRole('button', { name: 'Next speaking topics' }).click();
  await expect.poll(() => track.evaluate((node) => node.scrollLeft)).toBeGreaterThan(initial);
  await track
    .locator('.topics-carousel-item')
    .nth(4)
    .getByRole('button', { name: 'Select topic' })
    .click();
  await expect(page.locator('.topics-featured-card h3')).toHaveText(
    await track.locator('.topics-carousel-item').nth(4).locator('h3').textContent(),
  );
});

test('every DaisyUI dropdown opens downward and constrains its own scrolling', async ({ page }) => {
  await mockSession(page);
  await page.goto('/#settings');
  const trigger = page.getByRole('combobox', { name: 'Popup frequency' });
  await trigger.scrollIntoViewIfNeeded();
  await trigger.click();
  const options = page.getByRole('listbox', { name: 'Popup frequency' });
  await expect(options).toBeVisible();
  const geometry = await options.evaluate((el) => ({
    listTop: el.getBoundingClientRect().top,
    triggerBottom: document
      .querySelector('[aria-label="Popup frequency"][role="combobox"]')
      .getBoundingClientRect().bottom,
    listBottom: el.getBoundingClientRect().bottom,
    viewportBottom: window.innerHeight,
    scroll: getComputedStyle(el).overflowY,
  }));
  expect(geometry.listTop).toBeGreaterThanOrEqual(geometry.triggerBottom);
  expect(geometry.listBottom).toBeLessThanOrEqual(geometry.viewportBottom + 2);
  expect(geometry.scroll).toBe('auto');
});

test('sidebar/navbar seam is removed in desktop shell', async ({ page }) => {
  await mockSession(page);
  await page.goto('/#studio');
  const values = await page.evaluate(() => ({
    sidebarRight: getComputedStyle(document.querySelector('.sidebar-desktop')).borderRightWidth,
    brandBottom: getComputedStyle(document.querySelector('.sidebar-desktop .sidebar-header'))
      .borderBottomWidth,
    navbarBottom: getComputedStyle(document.querySelector('.workspace-topbar')).borderBottomWidth,
  }));
  expect(values).toEqual({ sidebarRight: '0px', brandBottom: '0px', navbarBottom: '0px' });
});
