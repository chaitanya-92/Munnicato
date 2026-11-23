import test from 'node:test';
import assert from 'node:assert/strict';
import { verifyPlayableVideoBlob } from '../src/lib/mediaValidation.js';

test('empty or non-video recordings are stopped before any Drive API call', async () => {
  await assert.rejects(
    verifyPlayableVideoBlob(new Blob([], { type: 'video/webm' })),
    /no usable video/i,
  );
  await assert.rejects(
    verifyPlayableVideoBlob(new Blob([new Uint8Array(800)], { type: 'audio/webm' })),
    /not a video/i,
  );
});

test('video upload guard checks a decodable first frame and releases object URL', async () => {
  const originalDocument = globalThis.document;
  const originalCreate = URL.createObjectURL;
  const originalRevoke = URL.revokeObjectURL;
  let created = 0,
    revoked = 0;
  try {
    globalThis.document = {
      createElement: (tag) => {
        assert.equal(tag, 'video');
        return {
          videoWidth: 640,
          videoHeight: 360,
          pause() {},
          removeAttribute() {},
          load() {
            queueMicrotask(() => this.onloadeddata?.());
          },
        };
      },
    };
    URL.createObjectURL = () => {
      created++;
      return 'blob:test-video';
    };
    URL.revokeObjectURL = (value) => {
      assert.equal(value, 'blob:test-video');
      revoked++;
    };
    await verifyPlayableVideoBlob(new Blob([new Uint8Array(800)], { type: 'video/webm' }), 100);
    assert.equal(created, 1);
    assert.equal(revoked, 1);
  } finally {
    globalThis.document = originalDocument;
    URL.createObjectURL = originalCreate;
    URL.revokeObjectURL = originalRevoke;
  }
});

test('video upload guard rejects locally undecodable recordings', async () => {
  const originalDocument = globalThis.document;
  const originalCreate = URL.createObjectURL;
  const originalRevoke = URL.revokeObjectURL;
  try {
    globalThis.document = {
      createElement: () => ({
        videoWidth: 0,
        videoHeight: 0,
        pause() {},
        removeAttribute() {},
        load() {
          queueMicrotask(() => this.onloadeddata?.());
        },
      }),
    };
    URL.createObjectURL = () => 'blob:broken-video';
    URL.revokeObjectURL = () => {};
    await assert.rejects(
      verifyPlayableVideoBlob(new Blob([new Uint8Array(800)], { type: 'video/webm' }), 100),
      /no decodable video frame/i,
    );
  } finally {
    globalThis.document = originalDocument;
    URL.createObjectURL = originalCreate;
    URL.revokeObjectURL = originalRevoke;
  }
});
