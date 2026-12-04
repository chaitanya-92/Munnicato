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
  // A recording review, edit, and deletion are mutually exclusive. Key the
  // boundary by dialog purpose so a lazy edit cannot retain the review portal.
  const recordingDialogKey = pendingDelete ? 'delete:'+pendingDelete.id : editingRecord ? 'edit:'+editingRecord.id : selected ? 'review:'+selected.id : 'closed';
  return (
    <>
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
    </React.Suspense>
    <React.Suspense key={recordingDialogKey} fallback={<ProductLoader variant="dialog" label="Preparing recording workspace" />}>
      {selected && !editingRecord && !pendingDelete && (
        <RecordingDetails
          key={'review:'+selected.id}
          record={selected}
          onUpdate={record=>{upsertRecording(record);setSelected(record);}}
          close={() => setSelected(null)}
          remove={confirmDelete}
          edit={editSavedRecording}
        />
      )}
      {editingRecord && !pendingDelete && (
        <RecordingEditDialog
          key={'edit:'+editingRecord.id}
          record={editingRecord}
          onClose={() => setEditingRecord(null)}
          onSave={saveRecordingDetails}
        />
      )}
      {pendingDelete && (
        <DeleteConfirm
          key={'delete:'+pendingDelete.id}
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
    </>
  );
}
