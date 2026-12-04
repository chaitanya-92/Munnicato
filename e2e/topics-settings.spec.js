import { test, expect } from '@playwright/test';
import {SPEAKING_TOPICS,pickRandomTopic} from '../src/config/speakingTopics.js';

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

  await page.goto('/#voice');
  const panel=page.getByRole('region',{name:'Speaking topic'});
  await panel.getByRole('button',{name:'Suggest topic'}).click();
  const before=await panel.locator('p').textContent();
  await panel.getByRole('button',{name:'New topic'}).click();
  await expect(panel.locator('p')).not.toHaveText(before);
  await expect(page.getByRole('button',{name:'Start voice recording',exact:true})).toBeEnabled();
  await expect(page.getByRole('button',{name:'Stop recording',exact:true})).toBeDisabled();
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

test('all 330 topics remain reachable through the recorder suggestion pool',async({page})=>{
 expect(SPEAKING_TOPICS).toHaveLength(330);expect(new Set(SPEAKING_TOPICS.map(t=>t.id)).size).toBe(330);
 expect(new Set(SPEAKING_TOPICS.map((_,i)=>pickRandomTopic(SPEAKING_TOPICS,null,()=>(i+.5)/330).id)).size).toBe(330);
 await page.route('**/api/status',r=>r.fulfill({json:{connected:true,oauthConfigured:true,user:{id:'topic-expanded-test',name:'Tester'}}}));
 await page.route('**/api/settings',r=>r.fulfill({json:{}}));await page.route('**/api/recordings',r=>r.fulfill({json:[]}));
 await page.goto('/#topics');await expect(page).toHaveURL(/#studio$/);const topic=page.getByRole('region',{name:'Speaking topic'});
 await topic.getByRole('button',{name:'Suggest topic',exact:true}).click();await expect(topic.locator('small')).not.toBeEmpty();
 const titles=new Set([await topic.locator('p').innerText()]);for(let i=0;i<5;i++){const previous=await topic.locator('p').innerText();await topic.getByRole('button',{name:'New topic',exact:true}).click();await expect(topic.locator('p')).not.toHaveText(previous);titles.add(await topic.locator('p').innerText());}
 expect(titles.size).toBeGreaterThan(1);await expect(page.locator('.atlas-index-row')).toHaveCount(0);
 await topic.getByRole('button',{name:'Clear speaking topic'}).click();await expect(topic.getByRole('button',{name:'Suggest topic',exact:true})).toBeEnabled();
});
