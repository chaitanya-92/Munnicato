import { test, expect } from '@playwright/test';

const readyStatus = {
  connected: true,
  oauthConfigured: true,
  persistent: true,
  user: { id: 'example', email: 'approved@example.com', name: 'Approved Speaker' },
};

async function mockSession(page, preflight) {
  await page.route('**/api/status', (route) =>
    route.fulfill({
      contentType: 'application/json',
      status: 200,
      body: JSON.stringify(readyStatus),
    }),
  );
  await page.route('**/api/recordings', (route) => {
    if (route.request().method() !== 'GET') return route.continue();
    return route.fulfill({
      contentType: 'application/json',
      status: 200,
      body: '[]',
    });
  });
  await page.route('**/api/drive/readiness', (route) =>
    route.fulfill({
      contentType: 'application/json',
      status: preflight.status || 200,
      body: JSON.stringify(preflight.body || { ready: true }),
    }),
  );
}

test('Explicit Drive readiness check explains owner-only API activation', async ({
  page,
}) => {
  await mockSession(page, {
    status: 503,
    body: {
      code: 'DRIVE_API_DISABLED',
      action: 'admin_setup',
      error: 'The app owner must enable the Google Drive API. This is a one-time setup.',
      helpUrl:
        'https://console.cloud.google.com/apis/library/drive.googleapis.com?project=munnicato-781ae',
    },
  });
  await page.goto('/#studio');
  await expect(page.getByRole('heading',{name:'Video Recorder',exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Settings',exact:true}).first().click();
  await page.getByRole('button',{name:'Account and integrations',exact:true}).click();
  await page.getByRole('button',{name:'Check Drive access'}).click();
  const note = page.getByRole('alert', { name: 'Google Drive upload problem' });
  await expect(note).toBeVisible();
  await expect(note.getByText('Google Drive connection needs attention')).toBeVisible();
  await expect(note.getByText(/one-time setup/)).toBeVisible();
  await expect(note.getByRole('link', { name: /Open Drive API enablement/ })).toHaveAttribute(
    'href',
    'https://console.cloud.google.com/apis/library/drive.googleapis.com?project=munnicato-781ae',
  );
  await expect(
    note.getByRole('link', { name: /Open the exact API settings page/ }),
  ).toHaveAttribute(
    'href',
    'https://console.cloud.google.com/apis/library/drive.googleapis.com?project=munnicato-781ae',
  );
  await expect(note.getByText(/Do not discard/)).toHaveCount(0);
});

test('failed upload preserves playable clip and backup link with retry action', async ({
  page,
}) => {
  await mockSession(page, { body: { ready: true } });
  let attempts = 0;
  await page.route('**/api/recordings', async (route) => {
    if (route.request().method() !== 'POST') {
      return route.fulfill({ contentType: 'application/json', status: 200, body: '[]' });
    }
    attempts++;
    if (attempts === 1)
      return route.fulfill({
        contentType: 'application/json',
        status: 503,
        body: JSON.stringify({
          code: 'DRIVE_API_DISABLED',
          action: 'admin_setup',
          error: 'The app owner must enable the Google Drive API once.',
          helpUrl:
            'https://console.cloud.google.com/apis/library/drive.googleapis.com?project=munnicato-781ae',
        }),
      });
    return route.fulfill({
      contentType: 'application/json',
      status: 201,
      body: JSON.stringify({
        id: 'a0000000-bbbb-4444-cccc-000000000001',
        kind: 'video',
        mime: 'video/webm',
        title: 'Free practice',
        mode: 'free',
        duration: 2,
        prompt: 'Speak about anything on your mind.',
        createdAt: new Date().toISOString(),
        driveUrl: 'https://drive.google.com/file/d/example/view',
      }),
    });
  });
  await page.goto('/#studio');
  const studio = page.locator('#studio');
  await studio.getByRole('button', { name: 'Enable camera' }).click();
  await expect(studio.getByRole('button',{name:'Start recording',exact:true})).toBeEnabled({timeout:15000});
  await studio.getByRole('button', { name: 'Start recording' }).click();
  await page.waitForTimeout(1400);
  await studio.getByRole('button', { name: 'Stop recording' }).click();
  await expect(studio.getByLabel('Review your recorded video')).toBeVisible({timeout:15000});
  await studio.getByRole('checkbox',{name:/I agree to required transcription/}).check();
  await studio.getByRole('button', { name: 'Save to Google Drive' }).click();

  const note = studio.getByRole('alert', { name: 'Google Drive upload problem' });
  await expect(note).toBeVisible();
  const backup = note.getByRole('link', { name: 'Download a backup' });
  await expect(backup).toHaveAttribute('download', /unsaved/);
  await expect(backup).toHaveAttribute('href', /^blob:/);
  await expect(studio.getByLabel('Review your recorded video')).toBeVisible();

  await note.getByRole('button', { name: 'Retry saving' }).click();
  await expect(page).toHaveURL(/#recordings$/);
  expect(attempts).toBe(2);
});
