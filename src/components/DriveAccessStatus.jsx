import React, { useRef, useState } from 'react';
import { CheckCircle2, RefreshCw, ShieldCheck } from 'lucide-react';
import { request } from '../lib/api.js';
import DriveUploadNotice from './DriveUploadNotice.jsx';

/**
 * Optional, explicitly user-initiated Drive health check.
 * Never call readiness just because someone visits Studio/Voice/Settings.
 * The real upload endpoint already validates permission when saving.
 */
export default function DriveAccessStatus({ connected }) {
  const inFlight = useRef(false);
  const [state, setState] = useState({ checking: false, checked: false, issue: null });

  const checkAccess = async () => {
    if (!connected || inFlight.current) return;
    inFlight.current = true;
    setState({ checking: true, checked: false, issue: null });
    try {
      await request('/api/drive/readiness');
      setState({ checking: false, checked: true, issue: null });
    } catch (error) {
      setState({
        checking: false,
        checked: true,
        issue: {
          message: error.message || 'Google Drive access could not be verified.',
          code: error.code || null,
          action: error.action || (error.httpStatus === 401 ? 'reconnect_google' : 'retry'),
          helpUrl: error.helpUrl || null,
        },
      });
    } finally {
      inFlight.current = false;
    }
  };

  if (!connected) return null;
  return (
    <div className="space-y-2" aria-label="Google Drive access verification">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={checkAccess}
          disabled={state.checking}
        >
          {state.checking ? (
            <span className="loading loading-spinner loading-xs" aria-hidden="true" />
          ) : (
            <RefreshCw size={14} aria-hidden="true" />
          )}
          {state.checking
            ? 'Checking Drive…'
            : state.checked
              ? 'Check Drive again'
              : 'Check Drive access'}
        </button>
        {state.checked && !state.issue && !state.checking && (
          <span className="badge badge-success badge-outline gap-1" role="status">
            <CheckCircle2 size={13} aria-hidden="true" /> Drive ready
          </span>
        )}
        {!state.checked && (
          <span className="text-xs text-base-content/55 flex items-center gap-1">
            <ShieldCheck size={13} aria-hidden="true" /> Only checks when clicked
          </span>
        )}
      </div>
      {state.issue && <DriveUploadNotice issue={state.issue} preflight onRetry={checkAccess} />}
    </div>
  );
}
