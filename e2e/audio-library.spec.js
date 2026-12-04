import { test, expect } from '@playwright/test';

test('audio and video libraries have independent pages without duplicate list requests', async ({
  page,
}) => {
  const audioId = '15c0e011-3551-4ab6-aece-6dc2b0a9451e';
  const videoId = '15c0e011-3551-4ab6-aece-6dc2b0a9451f';
  let libraryReads = 0;
  let audioStreamReads = 0;
  const records = [
    {
      id: videoId,
      title: 'First video practice',
      kind: 'video',
      mime: 'video/webm',
      mode: 'free',
      prompt: 'A video talk',
      duration: 20,
      createdAt: '2026-11-23T06:40:00.000Z',
      driveUrl: 'https://drive.google.com/file/d/example-video/view',
    },
    {
      id: audioId,
      title: 'First voice practice',
      kind: 'audio',
      mime: 'audio/webm',
      mode: 'free',
      prompt: 'An audio talk',
      duration: 10,
      createdAt: '2026-11-23T06:45:00.000Z',
      driveUrl: 'https://drive.google.com/file/d/example-audio/view',
    },
  ];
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
  await page.route('**/api/recordings', (route) => {
    libraryReads += 1;
    return route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(records),
    });
  });
  await page.route('**/api/recordings/*/media', (route) => {
    if (route.request().url().includes(audioId)) audioStreamReads += 1;
    return route.fulfill({ status: 404, body: '' });
  });

  await page.goto('/#recordings');
  await expect(page.getByRole('heading', { name: 'Video Recordings' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'First video practice' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'First voice practice' })).toHaveCount(0);
  await expect.poll(() => libraryReads).toBe(1);

  await page.getByRole('tab', { name: 'Audio recordings' }).click();
  await expect(page).toHaveURL(/#audio-recordings$/);
  await expect(page.getByRole('heading', { name: 'Audio Recordings' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'First voice practice' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'First video practice' })).toHaveCount(0);
  expect(audioStreamReads).toBe(0);

  await page.getByRole('button', { name: 'Play audio' }).click();
  await expect.poll(() => audioStreamReads).toBeGreaterThan(0);
  await page.getByRole('button', { name: 'Review feedback' }).click();
  const review = page.getByRole('dialog', { name: 'Recording details' });
  await expect(review).toBeVisible();
  await expect(page.locator('audio')).toHaveCount(1);
  await expect(review.getByRole('heading',{name:'Recover missing transcript'})).toBeVisible();
  await expect(review.getByRole('checkbox',{name:/I agree to AI processing/})).not.toBeChecked();
  await expect(review.getByRole('button',{name:'Generate transcript & feedback'})).toBeDisabled();
  await review.getByRole('button', { name: 'Close recording details', exact: true }).click();
  await expect(page.locator('audio')).toHaveCount(1);
  await page.getByRole('tab', { name: 'Video recordings' }).click();
  await expect(page).toHaveURL(/#recordings$/);
  expect(libraryReads).toBe(1);
});

test('video player hides native download and Picture-in-Picture controls', async ({ page }) => {
  await page.route('**/api/status', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        connected: true,
        oauthConfigured: true,
        user: { id: '123456', name: 'Test User' },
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
      body: JSON.stringify([
        {
          id: '15c0e011-3551-4ab6-aece-6dc2b0a9451f',
          title: 'Video test',
          kind: 'video',
          mime: 'video/webm',
          duration: 30,
          createdAt: '2026-11-23T06:30:00.000Z',
        },
      ]),
    }),
  );
  await page.route('**/api/recordings/*/media', (route) =>
    route.fulfill({ status: 404, body: '' }),
  );
  await page.goto('/#recordings');
  const video = page.locator('.recording-video-player video').first();
  await expect(video).toBeAttached();
  expect(
    await video.evaluate((el) => ({
      controlsList: el.getAttribute('controlsList'),
      disablePiP: el.disablePictureInPicture,
      disableRemote: el.disableRemotePlayback,
    })),
  ).toEqual({
    controlsList: 'nodownload noplaybackrate noremoteplayback',
    disablePiP: true,
    disableRemote: true,
  });
});
