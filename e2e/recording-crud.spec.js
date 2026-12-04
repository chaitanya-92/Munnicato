import { test, expect } from '@playwright/test';

const original = {
  id: 'b979a31b-6831-4c42-af01-58bb162a30b3',
  kind: 'video',
  mime: 'video/webm',
  mode: 'free',
  title: 'First practice',
  prompt: 'Speak about a recent challenge.',
  notes: '',
  duration: 52,
  createdAt: '2026-11-23T04:00:00.000Z',
  driveUrl: 'https://drive.google.com/file/d/example-file/view',
  analysis: null,
  analysisError: 'Recording saved without AI analysis, as requested.',
};

async function setupLibrary(page, { failDelete = false, failEdit = false } = {}) {
  let recordings = [{ ...original }];
  const requests = { edits: [], deletes: [] };
  await page.route('**/api/status', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        connected: true,
        oauthConfigured: true,
        user: { id: 'recording-crud-test', name: 'Approved tester', email: 'approved@example.com' },
      }),
    }),
  );
  await page.route('**/api/drive/readiness', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: '{"ready":true}',
    }),
  );
  await page.route('**/api/recordings', route=>route.fulfill({json:recordings}));
  await page.route('**/api/recordings/'+original.id, (route) => {
    const method = route.request().method();
    const url = new URL(route.request().url());

    if (method === 'GET') {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(recordings),
      });
    }
    if (method === 'PATCH') {
      const fields = route.request().postDataJSON();
      requests.edits.push(fields);
      if (failEdit)
        return route.fulfill({
          status: 503,
          contentType: 'application/json',
          body: '{"error":"Could not save recording details."}',
        });
      recordings = recordings.map((r) =>
        r.id === original.id ? { ...r, ...fields, updatedAt: new Date().toISOString() } : r,
      );
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(recordings[0]),
      });
    }
    if (method === 'DELETE') {
      requests.deletes.push(url.pathname);
      if (failDelete)
        return route.fulfill({
          status: 503,
          contentType: 'application/json',
          body: '{"error":"Google Drive is temporarily unavailable."}',
        });
      recordings = [];
      return route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' });
    }
    return route.fulfill({ status: 404, body: 'Not found' });
  });
  return requests;
}

test('recording library has a new-recording action with voice/video choices', async ({ page }) => {
  await setupLibrary(page);
  await page.goto('/#recordings');
  await expect(page.getByRole('heading',{name:'Video Recordings',exact:true})).toBeVisible();
  await expect(page.getByRole('button',{name:'View recording First practice',exact:true})).toBeVisible();
  await page.getByRole('button', { name: 'New recording' }).first().click();
  const chooser = page.getByRole('dialog', { name: 'Choose recording format' });
  await expect(chooser).toBeVisible();
  await expect(chooser.getByText('Choose video or voice to start a new recording.')).toBeVisible();
  await chooser.getByRole('button', { name: 'Record voice' }).click();
  await expect(page).toHaveURL(/#voice$/);
  await expect(page.getByRole('heading', { name: 'Voice Recorder' })).toBeVisible();
});

test('recording edit saves title and notes while preserving original prompt', async ({ page }) => {
  const requests = await setupLibrary(page);
  await page.goto('/#recordings');
  await expect(page.getByRole('heading',{name:'Video Recordings',exact:true})).toBeVisible();
  await expect(page.getByRole('button',{name:'View recording First practice',exact:true})).toBeVisible();
  await page.getByRole('button', { name: 'More actions for First practice' }).click();
  await page.getByRole('button', { name: 'Edit recording First practice' }).click();
  const editor = page.getByRole('dialog', { name: 'Edit recording details', exact: true });
  await expect(editor).toBeVisible();
  await editor.getByLabel('Recording title').fill('My improved speech');
  await editor.getByLabel('Personal notes').fill('Keep an even pace.');
  await editor.getByRole('button', { name: 'Save changes' }).click();
  await expect(editor).toHaveCount(0);
  await expect(page.getByText('My improved speech').first()).toBeVisible();
  await expect(page.getByText(/Keep an even pace/).first()).toBeVisible();
  expect(requests.edits).toEqual([{ title: 'My improved speech', notes: 'Keep an even pace.' }]);

  await page.getByRole('button', { name: 'View recording My improved speech' }).click();
  const details = page.getByRole('dialog', { name: 'Recording details', exact: true });
  await expect(details.getByText('Speak about a recent challenge.')).toBeVisible();
  await expect(details.getByText('Keep an even pace.')).toBeVisible();
  await details.getByRole('button', { name: 'Edit details' }).click();
  await expect(page.getByRole('dialog', { name: 'Edit recording details', exact: true })).toBeVisible();
  await expect(details).toHaveCount(0);
});

test('unsaved metadata changes require explicit confirmation before discard', async ({ page }) => {
  const requests = await setupLibrary(page);
  await page.goto('/#recordings');
  await expect(page.getByRole('heading',{name:'Video Recordings',exact:true})).toBeVisible();
  await expect(page.getByRole('button',{name:'View recording First practice',exact:true})).toBeVisible();
  await page.getByRole('button', { name: 'More actions for First practice' }).click();
  await page.getByRole('button', { name: 'Edit recording First practice' }).click();
  const editor = page.getByRole('dialog', { name: 'Edit recording details', exact: true });
  await editor.getByLabel('Recording title').fill('Unsaved name');
  await editor.getByRole('button', { name: 'Cancel' }).click();
  const confirm = page.getByRole('dialog', { name: 'Discard unsaved changes' });
  await expect(confirm).toBeVisible();
  await confirm.getByRole('button', { name: 'Keep editing' }).click();
  await expect(confirm).toHaveCount(0);
  await expect(editor).toBeVisible();
  await editor.getByRole('button', { name: 'Close editing' }).click();
  await confirm.getByRole('button', { name: 'Discard changes' }).click();
  await expect(editor).toHaveCount(0);
  await expect(page.getByText('First practice').first()).toBeVisible();
  expect(requests.edits).toHaveLength(0);
});

test('delete is protected by confirmation; cancel keeps recording, confirm removes it', async ({
  page,
}) => {
  const requests = await setupLibrary(page);
  await page.goto('/#recordings');
  await expect(page.getByRole('heading',{name:'Video Recordings',exact:true})).toBeVisible();
  await expect(page.getByRole('button',{name:'View recording First practice',exact:true})).toBeVisible();
  await page.getByRole('button', { name: 'More actions for First practice' }).click();
  await page.getByRole('button', { name: 'Delete recording First practice' }).click();
  const confirmation = page.getByRole('dialog', { name: 'Delete recording confirmation' });
  await expect(confirmation.getByText('This action cannot be undone.')).toBeVisible();
  await confirmation.getByRole('button', { name: 'Cancel' }).click();
  await expect(confirmation).toHaveCount(0);
  await expect(page.getByText('First practice').first()).toBeVisible();
  expect(requests.deletes).toHaveLength(0);

  await page.getByRole('button', { name: 'More actions for First practice' }).click();
  await page.getByRole('button', { name: 'Delete recording First practice' }).click();
  await confirmation.getByRole('button', { name: 'Delete permanently' }).click();
  await expect(confirmation).toHaveCount(0);
  await expect(page.getByText('First practice')).toHaveCount(0);
  expect(requests.deletes).toEqual(['/api/recordings/' + original.id]);
});

test('failed update and deletion keep the recording and display retryable errors', async ({
  page,
}) => {
  const requests = await setupLibrary(page, { failDelete: true, failEdit: true });
  await page.goto('/#recordings');
  await expect(page.getByRole('heading',{name:'Video Recordings',exact:true})).toBeVisible();
  await expect(page.getByRole('button',{name:'View recording First practice',exact:true})).toBeVisible();
  await page.getByRole('button', { name: 'More actions for First practice' }).click();
  await page.getByRole('button', { name: 'Edit recording First practice' }).click();
  const editor = page.getByRole('dialog', { name: 'Edit recording details', exact: true });
  await editor.getByLabel('Recording title').fill('Do not lose this');
  await editor.getByRole('button', { name: 'Save changes' }).click();
  await expect(editor.getByRole('alert')).toContainText('Could not save recording details.');
  await expect(editor.getByLabel('Recording title')).toHaveValue('Do not lose this');
  await editor.getByRole('button', { name: 'Close editing' }).click();
  await page
    .getByRole('dialog', { name: 'Discard unsaved changes' })
    .getByRole('button', { name: 'Discard changes' })
    .click();

  await page.getByRole('button', { name: 'More actions for First practice' }).click();
  await page.getByRole('button', { name: 'Delete recording First practice' }).click();
  const confirmation = page.getByRole('dialog', { name: 'Delete recording confirmation' });
  await confirmation.getByRole('button', { name: 'Delete permanently' }).click();
  await expect(confirmation.getByRole('alert')).toContainText('Google Drive is temporarily unavailable.');
  expect(requests.edits).toEqual([{title:'Do not lose this',notes:''}]);
  expect(requests.deletes).toEqual(['/api/recordings/'+original.id]);
  await expect(confirmation).toBeVisible();
  await expect(page.getByText('First practice').first()).toBeVisible();
  await confirmation.getByRole('button', { name: 'Cancel' }).click();
});


test('recording review opens in transcript mode and retains playback tabs', async ({ page }) => {
  await setupLibrary(page);
  await page.goto('/#recordings');
  await expect(page.getByRole('heading',{name:'Video Recordings',exact:true})).toBeVisible();
  await expect(page.getByRole('button',{name:'View recording First practice',exact:true})).toBeVisible();
  await page.getByRole('button', { name: 'View recording First practice' }).click();
  const dialog = page.getByRole('dialog', { name: 'Recording details', exact: true });
  await expect(dialog.getByRole('tab', { name: 'Transcript' })).toHaveAttribute('aria-selected', 'true');
  await expect(dialog.getByText('No transcript available')).toBeVisible();
  await dialog.getByRole('tab', { name: 'Watch muted' }).click();
  await expect(dialog.getByRole('tab', { name: 'Watch muted' })).toHaveAttribute('aria-selected', 'true');
  expect(await dialog.locator('video').evaluate(video => video.muted)).toBe(true);
  await dialog.getByRole('tab', { name: 'Original' }).click();
  expect(await dialog.locator('video').evaluate(video => video.muted)).toBe(false);
});
