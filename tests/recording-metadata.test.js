import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { validateRecordingMetadata } from '../server/recording-metadata.js';

describe('Recording metadata updates', () => {
  it('accepts trimmed title and personal notes', () => {
    assert.deepEqual(
      validateRecordingMetadata({
        title: '  Interview practice  ',
        notes: '  Pause after key points.  ',
      }),
      { title: 'Interview practice', notes: 'Pause after key points.' },
    );
  });

  it('allows editing a single field without accidentally clearing the other', () => {
    assert.deepEqual(validateRecordingMetadata({ notes: '' }), { notes: '' });
    assert.deepEqual(validateRecordingMetadata({ title: 'Improved title' }), {
      title: 'Improved title',
    });
  });

  it('rejects empty or overlong titles, invalid types, and invalid payloads', () => {
    for (const payload of [
      null,
      [],
      {},
      { title: '' },
      { title: '    ' },
      { title: 7 },
      { title: 'x'.repeat(81) },
      { notes: 'x'.repeat(1201) },
      { notes: {} },
    ]) {
      assert.throws(() => validateRecordingMetadata(payload));
    }
  });

  it('prevents users from overwriting media ownership, original prompts, and AI evaluation', () => {
    for (const field of [
      'driveFileId',
      'userId',
      'id',
      'mime',
      'analysis',
      'prompt',
      'kind',
      'createdAt',
      'mode',
    ]) {
      assert.throws(() => validateRecordingMetadata({ title: 'OK', [field]: 'tampered' }));
    }
  });
});
