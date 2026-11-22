import React, { useEffect, useRef } from 'react';
import { Trash2, X } from 'lucide-react';

export default function DeleteConfirm({ record, cancel, confirm, deleting = false }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => {
      if (dialog?.open) dialog.close();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      className="modal"
      aria-labelledby="delete-recording-title"
      onCancel={(event) => {
        if (deleting) event.preventDefault();
      }}
      onClose={() => {
        if (!deleting && !ref.current?.open) cancel();
      }}
    >
      <div className="modal-box max-w-md p-5">
        <div className="flex justify-between items-start gap-3">
          <h2 id="delete-recording-title" className="text-base font-semibold">
            Delete this recording?
          </h2>
          <button
            type="button"
            aria-label="Close confirmation"
            className="btn btn-ghost btn-sm btn-square"
            onClick={cancel}
            disabled={deleting}
          >
            <X size={17} />
          </button>
        </div>
        <p className="py-3 text-sm text-base-content/70">
          {record?.kind === 'audio' ? 'This audio recording' : 'This video recording'} and its
          stored feedback will be removed from Google Drive and your library. This action cannot be
          undone.
        </p>
        <div className="modal-action mt-2">
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={cancel}
            disabled={deleting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-error btn-sm"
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
      </div>
      <form method="dialog" className="modal-backdrop">
        <button type="button" onClick={cancel} disabled={deleting} aria-label="Cancel deletion">
          Close
        </button>
      </form>
    </dialog>
  );
}
