import { test, expect } from '@playwright/test';

test('speaking topics reach the existing voice recorder without becoming coach prompts', async ({
  page,
}) => {
  const pageErrors = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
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

  await page.route('**/api/status', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        connected: true,
        oauthConfigured: true,
        user: { id: '123456', name: 'Test User', email: 'example@gmail.com' },
      }),
    }),
  );
  await page.route('**/api/recordings', (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', body: '[]' }),
  );
  await page.route('**/api/settings', async (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(preferences),
    }),
  );

  await page.goto('/#topics');
  await expect(page.getByRole('heading', { name: 'Conversation Atlas.' })).toBeVisible();
  await expect(page.getByRole('button', { name: /Explore today’s pick/ })).toBeVisible();
  const before = await page.locator('.atlas-canvas-body h2').textContent();
  await page.getByRole('button', { name: 'Surprise me with a random conversation' }).click();
  const after = await page.locator('.atlas-canvas-body h2').textContent();
  expect(after).not.toBe(before);

  await page.getByRole('button', { name: 'Start speaking' }).click();
  const choice = page.getByRole('dialog', { name: 'Choose recording format' });
  await expect(choice).toBeVisible();
  await expect(choice.getByText('Five-minute topic:')).toBeVisible();
  await choice.getByRole('button', { name: 'Record voice' }).click();
  await expect(page).toHaveURL(/#voice$/);
  await expect(page.getByText('Your five-minute speaking topic:')).toBeVisible();
  await expect(page.getByText(after)).toBeVisible();
  expect(pageErrors).toEqual([]);
});

test('account settings can enable, preview and disable recurring learning cards', async ({
  page,
}) => {
  let preferences = {
    enabled: false,
    words: true,
    phrases: true,
    questions: true,
    intervalSeconds: 45,
    displaySeconds: 12,
    presentation: 'card',
    pauseDuringRecording: true,
  };
  const saved = [];
  await page.route('**/api/status', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        connected: true,
        oauthConfigured: true,
        user: { id: '123456', name: 'Test User', email: 'example@gmail.com' },
      }),
    }),
  );
  await page.route('**/api/recordings', (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', body: '[]' }),
  );
  await page.route('**/api/settings', async (route) => {
    if (route.request().method() === 'PUT') {
      preferences = route.request().postDataJSON();
      saved.push(preferences);
    }
    return route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(preferences),
    });
  });

  await page.goto('/#settings');
  await expect(page.getByRole('heading', { name: 'Settings', exact: true })).toBeVisible();
  const toggle = page.getByRole('switch', { name: 'Continuous learning pop-ups' });
  await expect(toggle).not.toBeChecked();
  await toggle.check();
  await page.getByRole('combobox', { name: 'Popup frequency' }).click();
  await page.getByRole('option', { name: '20 seconds' }).click();
  await page.getByRole('button', { name: 'Bottom ticker' }).click();
  // Local changes must not trigger any API writes until explicit Save.
  expect(saved).toHaveLength(0);
  await expect(page.getByRole('group', { name: 'Save learning settings' })).toBeVisible();
  await page.getByRole('button', { name: 'Save settings' }).click();
  await expect.poll(() => saved.length).toBe(1);
  await expect.poll(() => preferences.enabled).toBe(true);
  expect(preferences.intervalSeconds).toBe(20);
  expect(preferences.presentation).toBe('ticker');
  await page.getByRole('button', { name: 'Show sample pop-up' }).click();
  const preview = page.getByRole('region', { name: 'Learning Companion sample' });
  await expect(preview).toBeVisible();
  await preview.getByRole('button', { name: 'Close preview' }).click();
  await expect(preview).toHaveCount(0);
  await toggle.uncheck();
  expect(saved).toHaveLength(1);
  await page.getByRole('button', { name: 'Save settings' }).click();
  await expect.poll(() => saved.length).toBe(2);
  await expect.poll(() => preferences.enabled).toBe(false);
  await expect(preview).toHaveCount(0);
});

test('expanded topic library filters across pages and caps rendered index',async({page})=>{
 await page.route('**/api/status',r=>r.fulfill({json:{connected:true,oauthConfigured:true,user:{id:'topic-expanded-test',name:'Tester'}}}));
 await page.route('**/api/settings',r=>r.fulfill({json:{}}));await page.route('**/api/recordings',r=>r.fulfill({json:[]}));await page.route('**/api/activity',r=>r.fulfill({json:{ok:true}}));
 await page.goto('/#topics');await expect(page.locator('.atlas-index-count')).toHaveText('330');
 expect(await page.locator('.atlas-index-row').count()).toBeLessThanOrEqual(40);
 const pager=page.locator('.atlas-index-pagination');const next=pager.getByRole('button',{name:'Next',exact:true});if(await next.isEnabled()){const before=await page.locator('.atlas-canvas-body h2').textContent();await next.click();await expect(page.locator('.atlas-canvas-body h2')).not.toHaveText(before);}
 await page.getByRole('combobox',{name:'Topic category'}).click();await page.getByRole('option',{name:'Interviews',exact:true}).click();await expect(page.locator('.atlas-index-count')).toHaveText('12');
 await page.getByRole('combobox',{name:'Topic difficulty'}).click();await page.getByRole('option',{name:'Hard',exact:true}).click();await expect(page.locator('.atlas-index-count')).toHaveText('4');
});
