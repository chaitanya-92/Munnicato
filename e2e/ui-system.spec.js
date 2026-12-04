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

async function mockSession(page) {
  let saves = 0;
  await page.route('**/api/status', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        connected: true,
        oauthConfigured: true,
        user: { id: 'theme-test', name: 'UI Test', email: 'ui@example.com' },
      }),
    }),
  );
  await page.route('**/api/settings', (route) => {
    if (route.request().method() === 'PUT') saves += 1;
    return route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(preferences),
    });
  });
  await page.route('**/api/recordings', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: '[]',
    }),
  );
  return () => saves;
}

test('legacy dark theme migrates to light without settings API writes',async({page})=>{
 const errors=[];page.on('pageerror',error=>errors.push(error.message));const saves=await mockSession(page);
 await page.addInitScript(()=>{if(!sessionStorage.getItem('theme-seeded')){localStorage.setItem('munnicato-theme','munnicato');sessionStorage.setItem('theme-seeded','1')}});
 await page.goto('/#settings');await page.getByRole('button',{name:'Workspace appearance',exact:true}).click();
 await expect(page.locator('html')).toHaveAttribute('data-theme','munnicato-light');await expect(page.locator('.workspace-shell')).toHaveAttribute('data-theme','munnicato-light');await expect(page.locator('.theme-palette-preview')).toBeVisible();await expect(page.getByRole('radio',{name:'Dark theme'})).toHaveCount(0);
 await page.reload();await expect(page.locator('html')).toHaveAttribute('data-theme','munnicato-light');expect(await page.evaluate(()=>localStorage.getItem('munnicato-theme'))).toBe('munnicato-light');expect(saves()).toBe(0);expect(errors).toEqual([]);
});

test('DaisyUI profile dropdown animates items and owns scrolling while open', async ({ page }) => {
  await mockSession(page);
  await page.goto('/#coach');
  await expect(page.getByRole('heading',{name:'Communication Coach',exact:true})).toBeVisible();
  const priorOverflow=await page.locator('body').evaluate(el=>el.style.overflow);
  await page.getByRole('button', { name: 'Open profile' }).click();
  const menu = page.getByRole('menu', { name: 'Profile' });
  await expect(menu).toBeVisible();
  expect(await menu.evaluate((el) => getComputedStyle(el).overflowY)).toBe('auto');
  expect(await page.locator('body').evaluate((el) => getComputedStyle(el).overflowY)).toBe(
    'hidden',
  );
  await expect(menu.locator('.dropdown-reveal-item')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(menu).toHaveCount(0);
  expect(await page.locator('body').evaluate(el=>el.style.overflow)).toBe(priorOverflow);
  await expect(page.getByRole('button',{name:'Open profile'})).toBeFocused();
});

test('collapsed sidebar has accessible labels and a bounded category dropdown', async ({
  page,
}) => {
  await mockSession(page);
  await page.goto('/#vocabulary-library');
  await page.getByRole('button', { name: 'Collapse sidebar' }).click();
  await expect(page.locator('.sidebar-desktop')).toHaveClass(/is-collapsed/);
  await expect(page.locator('.sidebar-active-dot')).toHaveCount(0);
  const coach = page
    .locator('.sidebar-desktop .sidebar-nav-entry')
    .filter({ has: page.getByRole('button', { name: 'Communication Coach',exact:true }) });
  await expect(coach).not.toHaveAttribute('data-tip', /Coach/);
  await expect(coach).not.toHaveClass(/tooltip/);
  await expect(coach.getByRole('button', { name: 'Communication Coach',exact:true })).toBeVisible();
  await page.getByRole('button',{name:'Expand sidebar'}).click();
  await page.getByRole('combobox', { name: 'Navigation category' }).click();
  const options = page.getByRole('listbox', { name: 'Navigation category' });
  await expect(options).toBeVisible();
  expect(await options.evaluate((el) => getComputedStyle(el).overflowY)).toBe('auto');
  expect(await page.locator('body').evaluate((el) => getComputedStyle(el).overflowY)).toBe(
    'hidden',
  );
  await page.getByRole('option', { name: 'Language skills' }).click();
  await expect(options).toHaveCount(0);
  await expect(page.getByRole('combobox', { name: 'Navigation category' })).toContainText('Language skills');
});

test('vocabulary uses keyboard-reachable word selection', async ({ page }) => {
  await mockSession(page);
  await page.goto('/#vocabulary');
  const rows=page.locator('.vocab-word-rows [data-scroll-selection-row]');await expect(rows).toHaveCount(10);
  const second=await rows.nth(1).locator('strong').innerText();await rows.nth(1).focus();await expect(rows.nth(1)).toBeFocused();await page.keyboard.press('Enter');await expect(page.locator('.vocab-word-title h2')).toHaveText(second);await expect(rows.nth(1)).toHaveAttribute('aria-current','true');
  await expect(page.getByRole('button',{name:/Hear pronunciation/}).first()).toBeVisible();
});
