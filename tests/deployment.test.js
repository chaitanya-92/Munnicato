import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { FirestoreSessionStore } from '../server/session-store.js';
import { validateDirectUpload, MAX_DIRECT_UPLOAD_BYTES } from '../server/direct-upload.js';

describe('Production Firestore sessions', () => {
  it('encrypts OAuth tokens and round-trips the contents', () => {
    const store = new FirestoreSessionStore('a'.repeat(48));
    const original = {
      cookie: { expires: new Date(Date.now() + 100000) },
      tokens: { refresh_token: 'private-refresh-token' },
      user: { email: 'approved@example.com' },
    };
    const encrypted = store.encode(original);
    assert.ok(!encrypted.includes('private-refresh-token'));
    assert.ok(!encrypted.includes('approved@example.com'));
    assert.deepEqual(store.decode(encrypted), JSON.parse(JSON.stringify(original)));
  });

  it('detects ciphertext tampering and rejects short session secrets', () => {
    assert.throws(() => new FirestoreSessionStore('short'), /32/);
    const store = new FirestoreSessionStore('b'.repeat(48));
    const ciphertext = store.encode({ user: { id: '123' } });
    const [iv, tag, body] = ciphertext.split('.');
    const damagedTag = (tag[0] === 'A' ? 'B' : 'A') + tag.slice(1);
    assert.throws(() => store.decode([iv, damagedTag, body].join('.')));
  });
});

describe('Direct-to-Drive Vercel upload validation', () => {
  const valid = {
    kind: 'video',
    mime: 'video/webm;codecs=vp8,opus',
    size: 2048,
    mode: 'free',
    title: 'Test',
    prompt: 'Speak',
    duration: 120,
  };

  it('accepts genuine recording metadata and normalizes the MIME type', () => {
    const data = validateDirectUpload(valid);
    assert.equal(data.mime, 'video/webm');
    assert.equal(data.kind, 'video');
    assert.equal(data.duration, 120);
    assert.equal(data.aiConsent, false);
  });
  it('rejects oversized data and unsupported media', () => {
    assert.throws(() => validateDirectUpload({ ...valid, size: MAX_DIRECT_UPLOAD_BYTES + 1 }));
    assert.throws(() => validateDirectUpload({ ...valid, mime: 'application/octet-stream' }));
    assert.throws(() => validateDirectUpload({ ...valid, kind: 'audio' }));
    assert.throws(() => validateDirectUpload({ ...valid, duration: 0 }));
    assert.throws(() => validateDirectUpload({ ...valid, mode: 'not-a-real-mode' }));
  });
  it('sanitizes user labels and enables explicit consent only', () => {
    const data = validateDirectUpload({ ...valid, title: 'X'.repeat(200), aiConsent: 'true' });
    assert.equal(data.title.length, 80);
    assert.equal(data.aiConsent, false);
  });
});
