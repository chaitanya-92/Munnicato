import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { extractDriveResumableSessionUrl } from '../server/drive-resumable.js';

const safe =
  'https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&upload_id=redacted-id';

describe('Google Drive resumable session header', () => {
  it('reads WHATWG Headers returned by newer Google auth clients', () => {
    const response = {
      status: 200,
      headers: new Headers({ Location: safe }),
    };
    assert.equal(extractDriveResumableSessionUrl(response), safe);
    // The previous implementation returned undefined in this case.
    assert.equal(response.headers.location, undefined);
  });

  it('reads plain object header maps returned by legacy Google clients', () => {
    assert.equal(
      extractDriveResumableSessionUrl({
        status: 200,
        headers: { location: safe },
      }),
      safe,
    );
    assert.equal(
      extractDriveResumableSessionUrl({
        status: 200,
        headers: { Location: safe },
      }),
      safe,
    );
  });

  it('rejects invalid or missing Location values without leaking upload capabilities', () => {
    for (const value of [
      undefined,
      '',
      'http://www.googleapis.com/upload/drive/v3/files?upload_id=abc',
      'https://www.googleapis.com.evil.example/upload/drive/v3/files?upload_id=abc',
      'https://evil.example/upload/drive/v3/files?upload_id=abc',
      'https://www.googleapis.com/drive/v3/files?upload_id=abc',
      'https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable',
      'javascript:alert(1)',
    ]) {
      assert.equal(
        extractDriveResumableSessionUrl({
          status: 200,
          headers: { location: value },
        }),
        null,
      );
    }
  });

  it('works with a mock fetch Response and preserves opaque upload IDs', () => {
    const response = new Response(null, {
      status: 200,
      headers: { location: safe },
    });
    assert.equal(extractDriveResumableSessionUrl(response), safe);
  });
});
