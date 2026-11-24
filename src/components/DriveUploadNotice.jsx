import React from 'react';
import {
  AlertTriangle,
  CloudCog,
  Download,
  ExternalLink,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react';

/**
 * A recording-safe recovery path: users can download their unsaved file,
 * reauthorize Drive in a separate browser tab, and retry without losing media.
 * No raw credentials, private Drive IDs or resumable URLs are displayed.
 */
export default function DriveUploadNotice({
  issue,
  localUrl,
  kind = 'video',
  onRetry,
  disabled = false,
  preflight = false,
}) {
  if (!issue?.message) return null;

  const action = issue.action || 'retry';
  const downloadName = 'munnicato-unsaved-' + (kind === 'audio' ? 'audio.webm' : 'video.webm');
  const needsReauth = action === 'reconnect_google';

  return (
    <section className="drive-upload-notice" role="alert" aria-label="Google Drive upload problem">
      <div className="drive-upload-notice-heading">
        <ShieldAlert size={18} aria-hidden="true" />
        <strong>
          {preflight
            ? 'Google Drive connection needs attention'
            : issue.code?.startsWith('TRANSCRIPTION_') ? 'Transcription required to finish saving' : 'Recording save incomplete'}
        </strong>
      </div>
      <p>{issue.message}</p>

      {action === 'admin_setup' && (
        <div className="drive-upload-notice-detail">
          <CloudCog size={16} aria-hidden="true" />
          <span>
            Munnicato's Google Cloud project administrator must enable the Drive API once. Invited
            users do not need to enable it in their own Google Cloud projects.
            {issue.helpUrl && (
              <>
                {' '}
                <a
                  className="drive-upload-inline-link"
                  href={issue.helpUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Open the exact API settings page <ExternalLink size={13} aria-hidden="true" />
                </a>
                .
              </>
            )}{' '}
            On that page, select <strong>Enable</strong> if available. If you only see{' '}
            <strong>Try this API</strong>, check
            <strong> APIs &amp; Services → Enabled APIs &amp; services</strong> for the project
            before changing anything.
          </span>
        </div>
      )}

      {needsReauth && (
        <p className="drive-upload-notice-hint">
          Reconnecting opens Google in another tab, so this page stays open. Approve Munnicato’s
          Drive file permission, then return and
          {preflight ? ' recheck access.' : ' retry saving.'}
        </p>
      )}

      <div className="drive-upload-notice-actions">
        {localUrl && (
          <a className="drive-upload-notice-button" href={localUrl} download={downloadName}>
            <Download size={15} /> Download a backup
          </a>
        )}
        {needsReauth && (
          <a
            className="drive-upload-notice-button primary"
            href="/auth/google"
            target="_blank"
            rel="noopener noreferrer"
          >
            Reconnect Google Drive <ExternalLink size={14} />
          </a>
        )}
        {issue.helpUrl &&
          (action === 'admin_setup' ||
            action === 'manage_storage' ||
            issue.code === 'DRIVE_UPLOAD_INIT_FAILED') && (
            <a
              className="drive-upload-notice-button"
              href={issue.helpUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              {action === 'admin_setup'
                ? 'Open Drive API enablement (app owner)'
                : issue.code === 'DRIVE_UPLOAD_INIT_FAILED'
                  ? 'App owner: check Drive API settings'
                  : 'Manage Google storage'}
              <ExternalLink size={14} />
            </a>
          )}
        {typeof onRetry === 'function' && (
          <button
            type="button"
            className="drive-upload-notice-button primary"
            onClick={onRetry}
            disabled={disabled}
          >
            <RefreshCw size={15} /> {preflight ? 'Check again' : 'Retry saving'}
          </button>
        )}
      </div>
      {!preflight && (
        <div className="drive-upload-notice-caption">
          <AlertTriangle size={14} />
          Do not discard or retake until the recording is saved or downloaded.
        </div>
      )}
    </section>
  );
}
