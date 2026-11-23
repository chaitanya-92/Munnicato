import React, { useEffect, useState } from 'react';
import { LoaderCircle } from 'lucide-react';
import { request } from '../lib/api.js';
import DriveUploadNotice from './DriveUploadNotice.jsx';

/**
 * Verifies Drive permissions before the user records anything.
 * This does not alter OAuth tokens or upload files. Approval remains on Google.
 */
export default function DriveAccessStatus({ connected }) {
  const [check, setCheck] = useState(0);
  const [state, setState] = useState({ checking: false, issue: null });

  useEffect(() => {
    if (!connected) {
      setState({ checking: false, issue: null });
      return undefined;
    }
    let active = true;
    setState({ checking: true, issue: null });
    request('/api/drive/readiness')
      .then(() => {
        if (active) setState({ checking: false, issue: null });
      })
      .catch((error) => {
        if (!active) return;
        setState({
          checking: false,
          issue: {
            message: error.message || 'Google Drive access could not be verified.',
            code: error.code || null,
            action: error.action || (error.httpStatus === 401 ? 'reconnect_google' : 'retry'),
            helpUrl: error.helpUrl || null,
          },
        });
      });
    return () => {
      active = false;
    };
  }, [connected, check]);

  if (!connected) return null;
  if (state.checking) {
    return (
      <div className="drive-access-check" role="status">
        <LoaderCircle size={15} className="animate-spin" />
        Checking Google Drive upload permissions…
      </div>
    );
  }
  if (!state.issue) return null;
  return (
    <DriveUploadNotice
      issue={state.issue}
      preflight
      onRetry={() => setCheck((current) => current + 1)}
    />
  );
}
