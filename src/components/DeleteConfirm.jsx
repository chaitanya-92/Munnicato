import React, { useEffect, useRef } from 'react';
import { Trash2 } from 'lucide-react';
function DeleteConfirm({ record, cancel, confirm }) {
  const ref = useRef(null);
  useEffect(() => {
    ref.current?.showModal();
    return () => ref.current?.close();
  }, []);
  return (
    <dialog ref={ref} className="modal" onClose={cancel}>
      <div className="modal-box max-w-md">
        <h3 className="font-semibold text-xl">Delete this recording?</h3>
        <p className="py-3 text-sm text-base-content/70">
          This removes the video from your Google Drive and deletes its stored feedback. This cannot
          be undone.
        </p>
        <div className="modal-action">
          <button className="btn btn-ghost" onClick={cancel}>
            Cancel
          </button>
          <button className="btn btn-error" onClick={confirm}>
            <Trash2 size={16} /> Delete permanently
          </button>
        </div>
      </div>
      <form method="dialog" className="modal-backdrop">
        <button onClick={cancel}>Close</button>
      </form>
    </dialog>
  );
}

export default DeleteConfirm;
