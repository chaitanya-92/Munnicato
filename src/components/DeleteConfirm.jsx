import DialogHeader from './ui/DialogHeader.jsx';
import AsyncButton from './ui/AsyncButton.jsx';
import InlineError from './ui/InlineError.jsx';
import React from 'react';
import AppModal from './AppModal.jsx';
import { Trash2, AlertTriangle } from 'lucide-react';

export default function DeleteConfirm({ record, cancel, confirm, deleting = false, error = '' }) {
  return (
    <AppModal
      label="Delete recording confirmation"
      onClose={cancel}
      locked={deleting}
      className="delete-confirm-modal max-w-md p-0"
    >
      <DialogHeader title="Delete recording?" description="This action cannot be undone." icon={AlertTriangle} onClose={cancel} closeLabel="Close confirmation" locked={deleting} className="delete-confirm-header" headingClassName="delete-confirm-heading" iconClassName="delete-confirm-icon" closeClassName="delete-confirm-close"/>
      <p className="delete-confirm-description">
        <strong>{record?.title || 'This recording'}</strong> and its saved feedback will be
        permanently removed from Google Drive and your recording library.
      </p>
      <InlineError message={error} className="delete-confirm-error"/>
      <div className="delete-confirm-actions">
        <button
          type="button"
          className="btn btn-outline delete-confirm-cancel"
          data-modal-initial-focus
          onClick={cancel}
          disabled={deleting}
        >
          Cancel
        </button>
        <AsyncButton className="btn btn-error delete-confirm-action" onClick={confirm} pending={deleting} pendingLabel="Deleting…" icon={Trash2}>Delete permanently</AsyncButton>
      </div>
    </AppModal>
  );
}
