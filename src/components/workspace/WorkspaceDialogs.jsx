import ProductLoader from '../ui/ProductLoader.jsx';
import React from 'react';
import RecordingModeDialog from '../RecordingModeDialog.jsx';
const VideoEditor = React.lazy(() => import('../VideoEditor.jsx'));
const RecordingDetails = React.lazy(() => import('../RecordingDetails.jsx'));
const RecordingEditDialog = React.lazy(() => import('../RecordingEditDialog.jsx'));
const DeleteConfirm = React.lazy(() => import('../DeleteConfirm.jsx'));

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
  upsertRecording,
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
    <React.Suspense
      fallback={
        <ProductLoader variant="dialog" label="Preparing recording workspace" />
      }
    >
      {practiceChoice && (
        <RecordingModeDialog
          exercise={practiceChoice}
          onClose={() => setPracticeChoice(null)}
          onChoose={choosePracticeMedia}
        />
      )}
      {editing && videoBlob && (
        <React.Suspense fallback={<ProductLoader variant="dialog" label="Preparing video editor" />}>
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
          onUpdate={record=>{upsertRecording(record);setSelected(record);}}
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
    </React.Suspense>
  );
}
