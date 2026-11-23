/**
 * Translate Google Drive upload failures into safe, actionable responses.
 * Do not echo Google's raw error messages, OAuth tokens or resumable URLs.
 */
export function driveErrorDetails(error) {
  const httpStatus = Number(error?.response?.status || error?.status || 0) || 0;
  const detail = error?.response?.data?.error;
  const rawReason =
    detail?.errors?.[0]?.reason ||
    detail?.details?.find?.((part) => typeof part?.reason === 'string')?.reason ||
    error?.reason ||
    error?.code ||
    '';
  const reason = String(rawReason)
    .replace(/[^a-zA-Z0-9_-]/g, '')
    .slice(0, 70);
  const message = String(detail?.message || error?.message || '').slice(0, 2000);
  return { httpStatus, reason, message };
}

/**
 * Link the app owner to the Drive API for the Cloud project used by OAuth.
 * The Firebase ID is a fallback for existing Munnicato deployments. If the
 * OAuth credentials belong to a different Cloud project, configure
 * GOOGLE_CLOUD_PROJECT_ID explicitly.
 */
export function googleDriveApiSetupUrl(
  projectId = process.env.GOOGLE_CLOUD_PROJECT_ID || process.env.FIREBASE_PROJECT_ID,
) {
  const url = new URL('https://console.cloud.google.com/apis/library/drive.googleapis.com');
  if (typeof projectId === 'string' && /^[a-z][a-z0-9-]{4,62}$/.test(projectId)) {
    url.searchParams.set('project', projectId);
  }
  return url.toString();
}

export function classifyDriveUploadError(error, stage = 'start', projectId) {
  const { httpStatus, reason, message } = driveErrorDetails(error);
  const hint = (reason + ' ' + message).toLowerCase();
  const ownerSetup =
    /accessnotconfigured|service[_-]?disabled|api[_ -]?not[_ -]?enabled|api has not been used|drive api.*disabled|driv(e|e.googleapis.com).*not.*enabled/.test(
      hint,
    );
  if (ownerSetup)
    return {
      status: 503,
      code: 'DRIVE_API_DISABLED',
      action: 'admin_setup',
      error:
        'Google Drive uploads are not enabled for Munnicato yet. The app owner must enable the Google Drive API in the Google Cloud project used for Google sign-in. This is a one-time setup, not something each user must do.',
      helpUrl: googleDriveApiSetupUrl(projectId),
    };

  if (
    httpStatus === 401 ||
    /insufficientpermissions|insufficientauthenticationscopes|invalidcredentials|autherror|invalid_grant|unauthorized_client|token.*expired|invalid.*token/i.test(
      hint,
    )
  )
    return {
      status: 403,
      code: 'DRIVE_REAUTHORIZE',
      action: 'reconnect_google',
      error:
        'Google Drive access is missing or expired for this account. Reconnect your Google account and approve Munnicato’s permission to create its recording files.',
    };

  if (/storagequotaexceeded|quota.*storage|storage.*full|outofspace/i.test(hint))
    return {
      status: 507,
      code: 'DRIVE_STORAGE_FULL',
      action: 'manage_storage',
      error:
        'Your Google Drive storage appears to be full. Free up space, then try saving the recording again.',
      helpUrl: 'https://one.google.com/storage',
    };

  if (/domainpolicy|domainpolicyblocked|appaccessblocked|administratordisabled/i.test(hint))
    return {
      status: 403,
      code: 'DRIVE_ACCOUNT_POLICY',
      action: 'contact_admin',
      error:
        'Your Google Workspace administrator has restricted Drive access for this app. Contact your organization’s administrator.',
    };

  if (
    httpStatus === 429 ||
    /ratelimitexceeded|userratelimitexceeded|quotaexceeded|backenderror/i.test(hint)
  )
    return {
      status: 503,
      code: 'DRIVE_TEMPORARILY_UNAVAILABLE',
      action: 'retry',
      error:
        'Google Drive is temporarily busy. Your recording is still available locally; try again shortly.',
    };

  if (httpStatus === 403)
    return {
      status: 403,
      code: 'DRIVE_ACCESS_DENIED',
      action: 'reconnect_google',
      error:
        'Google Drive denied this upload. Check that your Google account can use Drive, then reconnect Google and grant the requested permission. Some managed accounts require administrator approval.',
    };

  if (httpStatus === 404)
    return {
      status: 502,
      code: 'DRIVE_NOT_FOUND',
      action: 'retry',
      error:
        'Google Drive could not find the requested upload resource. Retry saving the recording.',
    };

  return {
    status: httpStatus === 400 ? 502 : 503,
    code: stage === 'save_pending' ? 'UPLOAD_METADATA_FAILED' : 'DRIVE_UPLOAD_INIT_FAILED',
    action: stage === 'save_pending' ? 'contact_admin' : 'retry',
    ...(stage !== 'save_pending' ? { helpUrl: googleDriveApiSetupUrl(projectId) } : {}),
    error:
      stage === 'save_pending'
        ? 'Google Drive was contacted, but the upload session could not be saved. Please contact the Munnicato administrator.'
        : 'Could not initialize Google Drive upload. The recording has not been sent; retry or contact the Munnicato administrator.',
  };
}
