import { test, expect } from '@playwright/test';

const settings = {
  enabled: false,
  words: true,
  phrases: true,
  questions: true,
  intervalSeconds: 45,
  displaySeconds: 12,
  presentation: 'card',
  pauseDuringRecording: true,
};

async function mockAccount(page) {
  await page.route('**/api/status', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        connected: true,
        oauthConfigured: true,
        user: { id: 'voice-qa', name: 'Voice QA', email: 'voice@test.invalid' },
      }),
    }),
  );
  await page.route('**/api/settings', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(settings),
    }),
  );
  await page.route('**/api/recordings', (route) => {
    if (route.request().method() === 'GET')
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: '[]',
      });
    return route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        id: 'saved-voice',
        type: 'audio',
        title: 'Voice recording',
        duration: 1,
      }),
    });
  });
}

// This deterministic, test-only MediaRecorder fixture never runs in production.
async function installFakeRecorder(page, { permissionDenied = false } = {}) {
  await page.addInitScript(
    ({ permissionDenied: denied }) => {
      window.__voiceCalls = { permissions: 0, records: 0 };
      const track = {
        kind: 'audio',
        readyState: 'live',
        stop() {
          this.readyState = 'ended';
        },
      };
      Object.defineProperty(navigator, 'mediaDevices', {
        configurable: true,
        value: {
          getUserMedia: async () => {
            window.__voiceCalls.permissions += 1;
            if (denied) throw new DOMException('Permission denied by browser', 'NotAllowedError');
            return { getTracks: () => [track], getAudioTracks: () => [track] };
          },
        },
      });

      function wavBlob() {
        const sampleRate = 8000;
        const samples = 4000;
        const size = 44 + samples * 2;
        const bytes = new ArrayBuffer(size);
        const view = new DataView(bytes);
        const text = (offset, value) => {
          for (let i = 0; i < value.length; i += 1) view.setUint8(offset + i, value.charCodeAt(i));
        };
        text(0, 'RIFF');
        view.setUint32(4, size - 8, true);
        text(8, 'WAVE');
        text(12, 'fmt ');
        view.setUint32(16, 16, true);
        view.setUint16(20, 1, true);
        view.setUint16(22, 1, true);
        view.setUint32(24, sampleRate, true);
        view.setUint32(28, sampleRate * 2, true);
        view.setUint16(32, 2, true);
        view.setUint16(34, 16, true);
        text(36, 'data');
        view.setUint32(40, samples * 2, true);
        for (let i = 0; i < samples; i += 1) {
          // A reproducible valid audio sample for decoding-only tests.
          const amplitude = Math.sin(i * 0.12) * (0.3 + 0.1 * Math.sin(i * 0.01));
          view.setInt16(44 + i * 2, Math.round(amplitude * 32767), true);
        }
        return new Blob([bytes], { type: 'audio/wav' });
      }
      window.MediaRecorder = class {
        static isTypeSupported() {
          return false;
        }
        constructor() {
          this.state = 'inactive';
          this.mimeType = 'audio/wav';
        }
        start() {
          this.state = 'recording';
          window.__voiceCalls.records += 1;
        }
        stop() {
          if (this.state !== 'recording') return;
          this.state = 'inactive';
          this.ondataavailable?.({ data: wavBlob() });
          this.onstop?.();
        }
      };
    },
    { permissionDenied },
  );
}

test('Voice Capsule only starts one microphone capture; real recording state controls the pill', async ({
  page,
}) => {
  await mockAccount(page);
  await installFakeRecorder(page);
  await page.goto('/#voice');
  await expect(page.getByRole('heading', { name: 'Voice Recorder' })).toBeVisible();
  await expect(page.getByText('Ready to record', { exact: true }).first()).toBeVisible();
  await expect(page.getByRole('button', { name: 'Start voice recording' })).toHaveCount(1);
  await expect(page.getByRole('checkbox', { name: /I agree to required transcription/i })).toHaveCount(0);
  expect(await page.evaluate(() => window.__voiceCalls.permissions)).toBe(0);
  const restingBars = await page
    .locator('.voice-capsule-live-bar')
    .first()
    .evaluate((element) => element.getBoundingClientRect().height);
  expect(restingBars).toBeLessThanOrEqual(3);

  await page.getByRole('button', { name: 'Start voice recording' }).last().click();
  await expect(page.getByRole('button', { name: 'Stop recording',exact:true })).toBeEnabled();
  expect(await page.evaluate(() => window.__voiceCalls.permissions)).toBe(1);
  expect(await page.evaluate(() => window.__voiceCalls.records)).toBe(1);
  await page.getByRole('button', { name: 'Stop recording', exact: true }).click();

  await expect(page.getByRole('heading', { name: 'Listen before you save.' })).toBeVisible();
  const consent=page.getByRole('checkbox',{name:/I agree to required transcription/});
  await expect(consent).not.toBeChecked();
  await expect(page.getByRole('button', { name: 'Save to Google Drive' })).toBeDisabled();
  await consent.check();
  await expect(page.getByRole('button', { name: 'Save to Google Drive' })).toBeEnabled();
  await expect(page.getByRole('slider', { name: 'Seek within the voice recording' })).toBeVisible();
  await expect(page.getByText('Stored locally until you choose to upload.')).toBeVisible();
  expect(await page.evaluate(() => window.__voiceCalls.permissions)).toBe(1);
  await page.getByRole('button', { name: 'Retake' }).click();
  await expect(page.getByRole('button', { name: 'Start voice recording' }).last()).toBeVisible();
  expect(await page.evaluate(() => window.__voiceCalls.permissions)).toBe(1);
});

test('Denied microphone permission has a visible retry and no false meter', async ({ page }) => {
  await mockAccount(page);
  await installFakeRecorder(page, { permissionDenied: true });
  await page.goto('/#voice');
  await page.getByRole('button', { name: 'Start voice recording' }).last().click();
  await expect(
    page.getByRole('alert').filter({ hasText: /Permission denied by browser/ }),
  ).toBeVisible();
  await expect(page.getByRole('button', { name: 'Retry microphone' })).toBeVisible();
  await expect(page.locator('.voice-capsule-live-wave.is-active')).toHaveCount(0);
});

for (const size of [
  { width: 1440, height: 900 },
  { width: 820, height: 1050 },
  { width: 390, height: 844 },
]) {
  test('Voice Capsule has no horizontal overflow at ' + size.width + 'px', async ({ page }) => {
    await mockAccount(page);
    await page.setViewportSize(size);
    await page.goto('/#voice');
    await expect(page.getByRole('heading', { name: 'Voice Recorder' })).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(overflow).toBeLessThanOrEqual(2);
    await expect(page.getByRole('button', { name: 'Start voice recording' }).last()).toBeVisible();
  });
}

test('Drive upload error preserves the local recording and succeeds on retry', async ({ page }) => {
  await mockAccount(page);
  await installFakeRecorder(page);
  let uploads = 0;
  const recovered={id:'recovered-voice',kind:'audio',mime:'audio/wav',title:'Voice recording',duration:1,createdAt:new Date().toISOString(),transcript:'Recovered voice recording.'};
  await page.route('**/api/recordings', (route) => {
    if (route.request().method() === 'GET') {
      return route.fulfill({json:uploads>=2?[recovered]:[]});
    }
    uploads += 1;
    return route.fulfill({
      status: uploads === 1 ? 503 : 200,
      contentType: 'application/json',
      body:
        uploads === 1
          ? JSON.stringify({ error: 'Temporary Drive failure. Please retry.' })
          : JSON.stringify(recovered),
    });
  });
  await page.goto('/#voice');
  await page.getByRole('button', { name: 'Start voice recording' }).last().click();
  await expect(page.getByRole('button', { name: 'Stop recording', exact: true })).toBeEnabled();
  await page.getByRole('button', { name: 'Stop recording', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Listen before you save.' })).toBeVisible();
  await page.getByRole('checkbox',{name:/I agree to required transcription/}).check();
  await page.getByRole('button', { name: 'Save to Google Drive' }).click();
  await expect(page.getByRole('alert', { name: 'Google Drive upload problem' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Download a backup' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Retake' })).toBeVisible();
  expect(uploads).toBe(1);

  await page.getByRole('button', { name: 'Retry saving' }).click();
  await expect(page).toHaveURL(/#audio-recordings/);
  await expect(page.getByRole('heading',{name:'Audio Recordings',exact:true})).toBeVisible();
  await expect(page.getByText('Voice recording',{exact:true}).first()).toBeVisible();
  expect(uploads).toBe(2);
});
