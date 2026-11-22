import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { detectRecordingMime, recordingExtension } from '../server/media-validation.js';

const webm = Buffer.concat([Buffer.from([0x1a, 0x45, 0xdf, 0xa3]), Buffer.alloc(20)]);
const mp4 = Buffer.concat([Buffer.alloc(4), Buffer.from('ftyp'), Buffer.alloc(12)]);

describe('recording upload format detection', () => {
  it('recognizes valid WebM with generic or incorrect multipart content-type', () => {
    assert.equal(
      detectRecordingMime({ buffer: webm, mimetype: 'application/octet-stream' }, 'video'),
      'video/webm',
    );
    assert.equal(
      detectRecordingMime({ buffer: webm, mimetype: 'video/mp4' }, 'audio'),
      'audio/webm',
    );
  });
  it('recognizes MP4/M4A containers and their field type', () => {
    assert.equal(detectRecordingMime({ buffer: mp4 }, 'video'), 'video/mp4');
    assert.equal(detectRecordingMime({ buffer: mp4 }, 'audio'), 'audio/mp4');
    assert.equal(recordingExtension('audio/mp4'), 'm4a');
  });
  it('rejects unknown or empty upload bytes', () => {
    assert.equal(
      detectRecordingMime({ buffer: Buffer.from('not a media file at all') }, 'video'),
      null,
    );
    assert.equal(detectRecordingMime({ buffer: Buffer.alloc(0) }, 'video'), null);
    assert.equal(detectRecordingMime(null, 'audio'), null);
  });
  it('does not allow video uploads to masquerade as audio-only formats', () => {
    assert.equal(
      detectRecordingMime(
        { buffer: Buffer.concat([Buffer.from('OggS'), Buffer.alloc(12)]) },
        'video',
      ),
      null,
    );
  });
});
