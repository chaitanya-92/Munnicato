import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  classifyDriveUploadError,
  driveErrorDetails,
  googleDriveApiSetupUrl,
} from '../server/drive-errors.js';

function googleError(status, reason, message = 'Google rejected this API call') {
  return {
    response: {
      status,
      data: { error: { message, errors: [{ reason }] } },
    },
  };
}

describe('Google Drive enablement link', () => {
  it('targets the Munnicato Google Cloud project', () => {
    assert.equal(
      googleDriveApiSetupUrl('munnicato-781ae'),
      'https://console.cloud.google.com/apis/library/drive.googleapis.com?project=munnicato-781ae',
    );
  });
  it('does not allow arbitrary untrusted redirect URLs as project IDs', () => {
    assert.equal(
      googleDriveApiSetupUrl('https://attacker.example/?project=wrong'),
      'https://console.cloud.google.com/apis/library/drive.googleapis.com',
    );
  });
});

describe('Google Drive upload error classification', () => {
  it('explains one-time app owner setup rather than asking every user to enable Drive', () => {
    const response = classifyDriveUploadError(
      googleError(403, 'accessNotConfigured'),
      'create_folders',
      'munnicato-781ae',
    );
    assert.equal(response.status, 503);
    assert.equal(response.code, 'DRIVE_API_DISABLED');
    assert.equal(response.action, 'admin_setup');
    assert.match(response.error, /one-time setup/);
    assert.equal(
      response.helpUrl,
      'https://console.cloud.google.com/apis/library/drive.googleapis.com?project=munnicato-781ae',
    );
  });

  it('recognizes API_SERVICE_DISABLED and refuses to disclose raw token errors', () => {
    const response = classifyDriveUploadError({
      response: { status: 403, data: { error: { details: [{ reason: 'SERVICE_DISABLED' }] } } },
    });
    assert.equal(response.code, 'DRIVE_API_DISABLED');
    const privateError = googleError(403, 'insufficientPermissions', 'Bearer secret-token');
    const reason = classifyDriveUploadError(privateError);
    assert.equal(reason.action, 'reconnect_google');
    assert.doesNotMatch(JSON.stringify(reason), /secret-token/);
  });

  it('routes missing OAuth scope or authorization to Google reconnection', () => {
    assert.equal(
      classifyDriveUploadError(googleError(403, 'insufficientPermissions')).code,
      'DRIVE_REAUTHORIZE',
    );
    assert.equal(
      classifyDriveUploadError(googleError(401, 'authError')).action,
      'reconnect_google',
    );
    assert.equal(
      classifyDriveUploadError(googleError(403, 'domainPolicy')).action,
      'contact_admin',
    );
  });

  it('offers storage recovery and safe retry without exposing Google details', () => {
    assert.equal(
      classifyDriveUploadError(googleError(403, 'storageQuotaExceeded')).action,
      'manage_storage',
    );
    assert.equal(classifyDriveUploadError(googleError(429, 'rateLimitExceeded')).action, 'retry');
    assert.equal(
      classifyDriveUploadError(new Error('Upload token https://example.com/private')).action,
      'retry',
    );
    assert.equal(
      driveErrorDetails(googleError(403, 'accessNotConfigured')).reason,
      'accessNotConfigured',
    );
  });

  it('offers a project-specific diagnostic link for otherwise unknown Drive failures', () => {
    const result = classifyDriveUploadError(
      googleError(502, 'unexpectedError'),
      'start_resumable',
      'munnicato-781ae',
    );
    assert.equal(result.code, 'DRIVE_UPLOAD_INIT_FAILED');
    assert.equal(result.action, 'retry');
    assert.equal(
      result.helpUrl,
      'https://console.cloud.google.com/apis/library/drive.googleapis.com?project=munnicato-781ae',
    );
  });

  it('uses a distinct safe error for failure to persist the upload session', () => {
    assert.equal(
      classifyDriveUploadError(new Error('some private info'), 'save_pending').code,
      'UPLOAD_METADATA_FAILED',
    );
  });
});
