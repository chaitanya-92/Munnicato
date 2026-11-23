import React from 'react';
import AppModal from './AppModal.jsx';
import { Trash2, X, AlertTriangle } from 'lucide-react';

export default function DeleteConfirm({ record, cancel, confirm, deleting = false, error = '' }) {
  return (
    <AppModal
      label="Delete recording confirmation"
      onClose={cancel}
      locked={deleting}
      className="delete-confirm-modal max-w-md p-0"
    >
      <div className="delete-confirm-header">
        <div className="delete-confirm-icon" aria-hidden="true">
          <AlertTriangle size={20} />
        </div>
        <div className="delete-confirm-heading">
          <h2 id="delete-recording-title" className="text-base font-semibold">
            Delete recording?
          </h2>
          <p className="text-xs">This action cannot be undone.</p>
        </div>
        <button
          type="button"
          aria-label="Close confirmation"
          className="delete-confirm-close"
          onClick={cancel}
          disabled={deleting}
        >
          <X size={18} />
        </button>
      </div>
      <p className="delete-confirm-description">
        <strong>{record?.title || 'This recording'}</strong> and its saved feedback will be
        permanently removed from Google Drive and your recording library.
      </p>
      {error && (
        <div className="delete-confirm-error" role="alert">
          {error}
        </div>
      )}
      <div className="delete-confirm-actions">
        <button
          type="button"
          className="delete-confirm-cancel"
          onClick={cancel}
          disabled={deleting}
        >
          Cancel
        </button>
        <button
          type="button"
          className="delete-confirm-action"
          onClick={confirm}
          disabled={deleting}
        >
          {deleting ? (
            <span className="loading loading-spinner loading-xs" />
          ) : (
            <Trash2 size={15} />
          )}
          {deleting ? 'Deleting…' : 'Delete permanently'}
        </button>
      </div>
    </AppModal>
  );
}
