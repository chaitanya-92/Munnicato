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

test('retired topic route redirects to video studio and topic suggestions never repeat immediately',async({page})=>{
 await setup(page);
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto('/#topics');
 await expect(page).toHaveURL(/#studio$/);
 const panel=page.getByRole('region',{name:'Speaking topic'});
 await expect(panel).toBeVisible();
 await expect(page.getByRole('button',{name:'Start recording',exact:true})).toBeDisabled();
 await expect(page.getByRole('button',{name:'Stop recording',exact:true})).toBeDisabled();
 await panel.getByRole('button',{name:'Suggest topic'}).click();
 const initial=await panel.locator('p').textContent();
 await panel.getByRole('button',{name:'New topic'}).click();
 await expect(panel.locator('p')).not.toHaveText(initial);
 await panel.getByRole('button',{name:'Clear speaking topic'}).click();
 await expect(panel.getByRole('button',{name:'Suggest topic'})).toBeVisible();
 expect(errors).toEqual([]);
});
test('voice recorder has the same topic panel and initial controls',async({page})=>{
 await setup(page);
 await page.goto('/#voice');
 const panel=page.getByRole('region',{name:'Speaking topic'});
 await expect(panel).toBeVisible();
 await expect(page.getByRole('button',{name:'Start voice recording',exact:true})).toBeEnabled();
 await expect(page.getByRole('button',{name:'Stop recording',exact:true})).toBeDisabled();
 await panel.getByRole('button',{name:'Suggest topic'}).click();
 await expect(panel.getByRole('button',{name:'New topic'})).toBeVisible();
});
