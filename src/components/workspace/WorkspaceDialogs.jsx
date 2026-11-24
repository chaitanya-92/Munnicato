import React from 'react';
import RecordingModeDialog from '../RecordingModeDialog.jsx';
const VideoEditor = React.lazy(() => import('../VideoEditor.jsx'));
import RecordingDetails from '../RecordingDetails.jsx';
import RecordingEditDialog from '../RecordingEditDialog.jsx';
import DeleteConfirm from '../DeleteConfirm.jsx';

export default function WorkspaceDialogs({
  practiceChoice,
  setPracticeChoice,
  choosePracticeMedia,
  editing,
  videoBlob,
  seconds,
  setEditing,
  applyVideoEdit,
  selected,
  setSelected,
  confirmDelete,
  editSavedRecording,
  editingRecord,
  setEditingRecord,
  saveRecordingDetails,
  pendingDelete,
  setPendingDelete,
  setDeleteError,
  remove,
  deleting,
  deleteError,
}) {
  return (
    <>
      {practiceChoice && (
        <RecordingModeDialog
          exercise={practiceChoice}
          onClose={() => setPracticeChoice(null)}
          onChoose={choosePracticeMedia}
        />
      )}
      {editing && videoBlob && (
        <React.Suspense fallback={null}>
          <VideoEditor
            videoBlob={videoBlob}
            recordedSeconds={seconds}
            onClose={() => setEditing(false)}
            onApply={applyVideoEdit}
          />
        </React.Suspense>
      )}
      {selected && (
        <RecordingDetails
          key={selected.id}
          record={selected}
          close={() => setSelected(null)}
          remove={confirmDelete}
          edit={editSavedRecording}
        />
      )}
      {editingRecord && (
        <RecordingEditDialog
          key={editingRecord.id}
          record={editingRecord}
          onClose={() => setEditingRecord(null)}
          onSave={saveRecordingDetails}
        />
      )}
      {pendingDelete && (
        <DeleteConfirm
          key={pendingDelete.id}
          record={pendingDelete}
          cancel={() => {
            setPendingDelete(null);
            setDeleteError('');
          }}
          confirm={() => remove(pendingDelete)}
          deleting={deleting}
          error={deleteError}
        />
      )}
    </>
  );
}
