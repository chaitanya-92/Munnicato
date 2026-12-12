import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';

export default function PracticeDialog({
  title,
  dirty,
  saving,
  onClose,
  onPendingChange,
  children,
}) {
  const modal = useRef(null);
  const [confirm, setConfirm] = useState(false);
  useEffect(() => {
    const node = modal.current;
    node.showModal();
    onPendingChange?.(true);
    return () => {
      node.close();
      onPendingChange?.(false);
    };
  }, [onPendingChange]);
  useEffect(() => {
    if (!dirty) return;
    const warn = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);
  const close = () => {
    if (saving) return;
    if (!dirty) return onClose();
    setConfirm((old) => !old);
    modal.current.scrollTop = 0;
  };
  return (
    <dialog
      className="round-dialog"
      ref={modal}
      aria-label={title}
      data-no-word-lookup="true"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <div className="round-header">
        <strong>{title}</strong>
        <button
          type="button"
          aria-label="Close practice"
          className="btn btn-ghost btn-sm btn-square"
          onClick={close}
          disabled={saving}
        >
          <X size={18} />
        </button>
      </div>
      {confirm && dirty && (
        <div className="round-confirm" role="alert">
          <p>Leaving now will discard your unsaved answers and any local audio.</p>
          <div className="round-actions">
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => setConfirm(false)}
            >
              Keep practising
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              disabled={saving}
              onClick={onClose}
            >
              Discard & close
            </button>
          </div>
        </div>
      )}
      {children}
    </dialog>
  );
}
