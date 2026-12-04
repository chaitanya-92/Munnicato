import { expect, test } from '@playwright/test';

async function mockWorkspace(page, connected = true) {
  await page.route('**/api/status', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        connected,
        oauthConfigured: true,
        user: connected
          ? { id: 'reactbits-ui', name: 'UI Tester', email: 'user@example.invalid' }
          : null,
      }),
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
  await page.route('**/api/recordings', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: '[]',
    }),
  );
  await page.route('**/api/daily-learning/*', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ date: '2026-11-23', practicedWords: [], questionPracticed: false }),
    }),
  );
}

test('landing page renders lightweight React Bits animations with functional workspace CTA', async ({
  page,
}) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await mockWorkspace(page, false);
  await page.goto('/#welcome');
  await expect(page.getByTestId('landing-page')).toBeVisible();
  await expect(page.getByRole('heading', { name: /Speak with clarity/i })).toBeVisible();
  await expect(page.locator('.ml-journey-step')).toHaveCount(4);
  await expect(page.locator('.ml-native-card')).toHaveCount(17);
  await expect(page.getByRole('button', { name: /Open your workspace/ })).toBeVisible();
  await expect(page.getByText('WAVEFORM PLAYER')).toBeVisible();
  await expect(page.getByText('DELIVERY INSTRUMENT')).toBeVisible();
  await expect(page.getByText('PRACTICE DIMENSIONS')).toBeVisible();
  await expect(page.getByText('CONSISTENCY PREVIEW')).toBeVisible();
  await expect(page.getByText('SKILLS IN MOTION')).toBeVisible();
  await expect(page.locator('#landing-transform')).toBeVisible();
  await expect(page.getByText('YOUR GROWTH ENGINE')).toBeVisible();
  await page.getByRole('button', { name: 'See how it works' }).click();
  const tour=page.getByRole('dialog',{name:'Munnicato walkthrough'});
  await expect(tour).toBeVisible();
  await tour.locator('.practice-ai-footer').getByRole('button',{name:'Next',exact:true}).click();
  await expect(tour.getByRole('heading',{name:'Personalize your learning'})).toBeVisible();
  await tour.getByRole('button',{name:'Close walkthrough'}).click();
  await expect(tour).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('sidebar and motion dock are mutually exclusive with persistent browser-only layout preference', async ({
  page,
}) => {
  await mockWorkspace(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  page.on('pageerror', (error) => console.log('[dock] page error: ' + error.message));
  await page.goto('/#settings');
  console.log('[dock] settings loaded');
  await expect(page.locator('.sidebar-desktop')).toBeVisible({ timeout: 5000 });
  console.log('[dock] selecting dock');
  await page.getByRole('button', { name: 'Navigation and layout', exact: true }).click();
  await page.getByRole('button', { name: 'Floating dock' }).click({ timeout: 5000 });
  console.log('[dock] mode switched');
  await expect(page.locator('.workspace-shell')).toHaveClass(/shell-dock/);
  await expect(page.locator('.sidebar-desktop')).toBeHidden();
  const dock = page.getByRole('navigation', { name: 'Dock navigation' });
  await expect(dock).toBeVisible({ timeout: 5000 });
  console.log('[dock] navigation visible');
  const slider = page.getByRole('slider', { name: 'Dock motion intensity' });
  await expect(slider).toBeVisible();
  await slider.focus();
  await slider.press('ArrowLeft');
  console.log('[dock] motion slider changed');
  expect(await page.evaluate(() => localStorage.getItem('munnicato-motion-intensity'))).toBe('65');
  // Settings is intentionally explicit-save: navigation is guarded while edits are pending.
  await page.getByRole('button', { name: 'Save settings' }).click();
  await expect(page.locator('.settings-save-dock')).toHaveCount(0);
  console.log('[dock] navigating Insights');
  await dock.getByRole('button', { name: 'Insights',exact:true }).click({ timeout: 5000 });
  console.log('[dock] Insights selected');
  await expect(page).toHaveURL(/#insights$/);
  await expect(page.getByText('Total recordings')).toBeVisible();
  console.log('[dock] reloading');
  await page.reload();
  console.log('[dock] reloaded');
  await expect(page.locator('.workspace-shell')).toHaveClass(/shell-dock/);
  await expect(dock).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('munnicato-navigation-mode'))).toBe('dock');
  console.log('[dock] returning Settings');
  await page
    .getByRole('navigation', { name: 'Dock navigation' })
    .getByRole('button', { name: 'Settings' })
    .click({ timeout: 5000 });
  console.log('[dock] Settings selected');
  await page.getByRole('button', { name: 'Navigation and layout', exact: true }).click();
  await page.getByRole('button', { name: 'Sidebar', exact: true }).click({ timeout: 5000 });
  console.log('[dock] sidebar restored');
  await expect(page.locator('.sidebar-desktop')).toBeVisible();
  await expect(dock).toHaveCount(0);
});

test('Studio keeps a disabled pre-permission start; Voice Capsule offers working primary and capsule controls', async ({
  page,
}) => {
  await mockWorkspace(page);
  await page.goto('/#studio');
  const start = page.getByRole('button', { name: 'Start recording' });
  await expect(start).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Stop recording',exact:true })).toBeDisabled();
  expect(
    await start.evaluate((node) => parseFloat(getComputedStyle(node).borderRadius)),
  ).toBeLessThanOrEqual(12);
  await page.getByRole('button', { name: 'Voice Recorder' }).click();
  await expect(page.getByRole('heading', { name: 'Voice Recorder' })).toBeVisible();
  const voice = page.getByRole('group',{name:'Capture controls'}).getByRole('button',{name:'Start voice recording',exact:true});
  await expect(voice).toBeEnabled();await voice.click();
  const stop=page.getByRole('group',{name:'Capture controls'}).getByRole('button',{name:'Stop recording',exact:true});
  await expect(stop).toBeEnabled();await page.waitForTimeout(1200);await stop.click();
  await expect(page.getByRole('button',{name:'Play recording'})).toBeVisible();
});

test('vocabulary browser exposes unique paginated lessons and selects the visible word',async({page})=>{
 await mockWorkspace(page);await page.goto('/#vocabulary-library');
 const rows=page.locator('.vocab-word-rows [data-scroll-selection-row]');
 await expect(rows).toHaveCount(20);const names=await rows.locator('strong').allTextContents();expect(new Set(names).size).toBe(20);
 await page.getByRole('button',{name:'Next page',exact:true}).click();await expect(rows).toHaveCount(20);const next=await rows.locator('strong').allTextContents();expect(new Set(next).size).toBe(20);expect(next.every(word=>!names.includes(word))).toBe(true);
 await rows.nth(3).click();await expect(page.locator('.vocab-word-title h2')).toHaveText(next[3]);await expect(rows.nth(3)).toHaveAttribute('aria-current','true');
 await page.getByRole('button',{name:'Previous page',exact:true}).click();await expect(rows.locator('strong')).toHaveText(names);
});
