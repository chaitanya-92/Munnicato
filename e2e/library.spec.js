import { test, expect } from '@playwright/test';

test('authenticated library can search, review, seek transcript and delete a recording', async ({
  page,
}) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));

  let deleteRequests = 0;
  const id = '15c0e011-3551-4ab6-aece-6dc2b0a9451e';
  const item = {
    id,
    title: 'Practice presentation',
    kind: 'video',
    mime: 'video/webm',
    prompt: 'Explain your recent project.',
    mode: 'presentation',
    duration: 12,
    createdAt: '2026-11-22T08:30:00.000Z',
    driveUrl: 'https://drive.google.com/file/d/example/view',
    transcript: 'Um, the first milestone was completed.',
    transcriptSegments: [
      { id: 0, start: 0, end: 2, text: 'Um, the first milestone was completed.' },
    ],
    findings: [
      {
        id: 'filler-0',
        skill: 'Filler reduction',
        description: '1 filler expression in this transcript segment.',
        timestamp: 0,
        evidence: 'Um, the first milestone was completed.',
        recommendation: 'Pause instead of using a filler.',
        availability: 'estimated-transcription',
      },
    ],
    metrics: { wordCount: 7, wordsPerMinute: 35, fillerCount: 1, fillerPer100Words: 14.3 },
    analysis: null,
  };

  await page.route('**/api/status', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        connected: true,
        oauthConfigured: true,
        user: { name: 'Test User' },
      }),
    }),
  );
  await page.route('**/api/recordings', (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([item]) }),
  );
  await page.route('**/api/recordings/' + id, (route) => {
    if (route.request().method() === 'DELETE') {
      deleteRequests += 1;
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ ok: true }),
      });
    }
    return route.continue();
  });

  await page.goto('/#recordings');
  await expect(page.getByRole('heading', { name: 'Practice presentation' })).toBeVisible();
  await page.getByRole('searchbox', { name: 'Search recordings' }).fill('no-match');
  await expect(page.getByText('No matching recordings')).toBeVisible();
  await page.getByRole('searchbox', { name: 'Search recordings' }).fill('practice');
  await page.getByRole('button', { name: 'View recording Practice presentation' }).click();

  const dialog = page.getByRole('dialog').first();
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText('Speaking statistics')).toBeVisible();
  await expect(dialog.getByRole('heading',{name:'Coaching feedback not yet generated'})).toBeVisible();
  await expect(dialog.getByRole('checkbox',{name:/I agree to AI processing/})).not.toBeChecked();
  await expect(dialog.getByRole('button',{name:'Retry analysis'})).toBeDisabled();
  await expect(dialog.locator('video')).toHaveCount(1);
  await dialog.locator('video').evaluate((node) => {
    node.dataset.reviewInstance = 'original-player';
  });
  const close = dialog.getByRole('button', { name: 'Close recording details', exact: true });
  await expect
    .poll(() =>
      close.evaluate((node) => {
        const box = node.getBoundingClientRect();
        return node.contains(
          document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2),
        );
      }),
    )
    .toBe(true);
  await dialog.getByRole('tab', { name: 'Transcript' }).click();
  await expect(dialog.getByText('Transcript review')).toBeVisible();
  await expect(dialog.getByText('Transcript-supported observations')).toBeVisible();

  await dialog.getByRole('tab', { name: 'Watch muted' }).click();
  await expect(dialog.locator('video')).toBeVisible();
  await expect(dialog.locator('video')).toHaveAttribute('data-review-instance', 'original-player');
  await expect.poll(() => dialog.locator('video').evaluate((video) => video.muted)).toBe(true);
  await dialog.getByRole('button', { name: 'Delete recording' }).click();
  await expect(page.getByText('Delete recording?')).toBeVisible();
  await page.getByRole('button', { name: 'Delete permanently' }).click();
  await expect.poll(() => deleteRequests).toBe(1);
  await expect(page.getByText('Recording deleted from Drive and library.')).toBeVisible();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByText('No matching recordings')).toBeVisible();
  await page.getByRole('button', { name: 'Clear search' }).click();
  await expect(page.getByRole('searchbox', { name: 'Search recordings' })).toHaveValue('');
  await expect(page.getByText('Your video library is ready')).toBeVisible();
  expect(errors).toEqual([]);
});
