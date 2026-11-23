import React, { useState } from 'react';
import { FilePenLine, AlertTriangle, X, Check, RotateCcw } from 'lucide-react';
import AppModal from './AppModal.jsx';

const TITLE_MAX = 80;
const NOTES_MAX = 1200;

/** Metadata edits never modify the saved video/audio, original prompt or AI scores. */
export default function RecordingEditDialog({ record, onClose, onSave }) {
  const [title, setTitle] = useState(record.title || '');
  const [notes, setNotes] = useState(record.notes || '');
  const [saving, setSaving] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [error, setError] = useState('');
  const cleanedTitle = title.trim();
  const cleanedNotes = notes.trim();
  const dirty = cleanedTitle !== (record.title || '') || cleanedNotes !== (record.notes || '');
  const valid =
    cleanedTitle.length > 0 && cleanedTitle.length <= TITLE_MAX && cleanedNotes.length <= NOTES_MAX;

  const requestClose = () => {
    if (saving) return;
    if (dirty) setConfirmDiscard(true);
    else onClose();
  };

  const save = async (event) => {
    event.preventDefault();
    if (!valid || !dirty || saving) return;
    setSaving(true);
    setError('');
    try {
      await onSave(record, { title: cleanedTitle, notes: cleanedNotes });
    } catch (cause) {
      setError(cause.message || 'Recording details could not be updated.');
      setSaving(false);
    }
  };

  return (
    <>
      <AppModal
        label="Edit recording details"
        onClose={requestClose}
        locked={saving}
        className="recording-edit-modal max-w-lg p-0"
      >
        <div className="recording-edit-header">
          <div className="recording-edit-title">
            <span className="recording-edit-icon" aria-hidden="true">
              <FilePenLine size={19} />
            </span>
            <div>
              <h2 className="text-base font-semibold">Edit recording details</h2>
              <p className="text-xs text-base-content/60 mt-1">
                Update how this session appears in your library.
              </p>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-sm btn-square"
            onClick={requestClose}
            disabled={saving}
            aria-label="Close editing"
          >
            <X size={17} />
          </button>
        </div>
        <form onSubmit={save} className="recording-edit-body">
          <label className="recording-edit-label" htmlFor="recording-edit-title">
            Recording title <span className="text-primary">*</span>
          </label>
          <input
            id="recording-edit-title"
            className="input input-bordered w-full"
            maxLength={TITLE_MAX}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            required
            autoFocus
            disabled={saving}
            placeholder="e.g. Monday speaking practice"
          />
          <p className="recording-edit-counter">
            {title.length}/{TITLE_MAX} characters
          </p>
          <label className="recording-edit-label mt-3" htmlFor="recording-edit-notes">
            Personal notes{' '}
            <span className="text-base-content/50 text-xs font-normal">(optional)</span>
          </label>
          <textarea
            id="recording-edit-notes"
            className="textarea textarea-bordered w-full"
            rows={4}
            maxLength={NOTES_MAX}
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            disabled={saving}
            placeholder="What went well? What should you improve next time?"
          />
          <p className="recording-edit-counter">
            {notes.length}/{NOTES_MAX} characters
          </p>
          <div className="recording-edit-info">
            The original recording, practice prompt and AI feedback will not change.
          </div>
          {error && (
            <div className="recording-edit-error" role="alert">
              {error}
            </div>
          )}
          <div className="recording-edit-actions">
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={requestClose}
              disabled={saving}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary btn-sm"
              disabled={!valid || !dirty || saving}
            >
              {saving ? (
                <span className="loading loading-spinner loading-xs" />
              ) : (
                <Check size={15} />
              )}
              {saving ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        </form>
      </AppModal>

      {confirmDiscard && (
        <AppModal
          label="Discard unsaved changes"
          onClose={() => setConfirmDiscard(false)}
          className="recording-discard-modal max-w-sm p-5"
        >
          <div className="flex items-start gap-3">
            <span className="recording-discard-icon" aria-hidden="true">
              <AlertTriangle size={20} />
            </span>
            <div>
              <h2 className="text-base font-semibold">Discard changes?</h2>
              <p className="mt-2 text-sm text-base-content/70 leading-relaxed">
                Your edits to <strong>{record.title}</strong> have not been saved. Leaving now will
                discard them.
              </p>
            </div>
          </div>
          <div className="mt-5 flex flex-wrap justify-end gap-2">
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => setConfirmDiscard(false)}
            >
              Keep editing
            </button>
            <button type="button" className="btn btn-error btn-sm" onClick={onClose}>
              <RotateCcw size={14} /> Discard changes
            </button>
          </div>
        </AppModal>
      )}
    </>
  );
}
