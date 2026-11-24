import { useRef, useState } from 'react';
import { request } from '../lib/api.js';

export default function useRecordingLibrary({ setError, setMessage }) {
  const [pendingDelete, setPendingDelete] = useState(null),
    [editingRecord, setEditingRecord] = useState(null),
    [deleting, setDeleting] = useState(false),
    [deleteError, setDeleteError] = useState('');
  const [status, setStatus] = useState(null),
    [libraryError, setLibraryError] = useState(''),
    [records, setRecords] = useState([]),
    [loadingRecords, setLoadingRecords] = useState(true);
  const [selected, setSelected] = useState(null);
  const libraryRequestId = useRef(0);

  const load = async () => {
    // StrictMode can start this request twice. Only the newest request may
    // update library state, including when an earlier request finishes last.
    const requestId = ++libraryRequestId.current;
    const isCurrent = () => requestId === libraryRequestId.current;
    setLoadingRecords(true);
    try {
      const data = await request('/api/status');
      if (!isCurrent()) return;
      setStatus(data);
      if (data.connected) {
        try {
          const recordings = await request('/api/recordings');
          if (isCurrent()) {
            setRecords(recordings);
            setLibraryError('');
          }
        } catch (e) {
          if (isCurrent()) {
            // A failed Refresh should not erase recordings already fetched.
            setLibraryError(
              'Your recordings could not be loaded. Check storage configuration or retry.',
            );
          }
        }
      } else if (isCurrent()) {
        setRecords([]);
        setLibraryError('');
      }
    } catch (e) {
      if (isCurrent()) {
        setStatus({ connected: false, oauthConfigured: false });
        setError(
          import.meta.env.PROD
            ? 'Munnicato is temporarily unavailable. Please try again shortly.'
            : 'Unable to reach the Munnicato backend. Start npm run dev and check port 3000.',
        );
        setLibraryError('');
      }
    } finally {
      if (isCurrent()) setLoadingRecords(false);
    }
  };
  // Manual Refresh only re-queries the library. Session status is already
  // known; re-check it only if the recording request reports expired auth.
  const refreshRecords = async () => {
    if (!status?.connected) return load();
    const requestId = ++libraryRequestId.current;
    setLoadingRecords(true);
    try {
      const recordings = await request('/api/recordings');
      if (requestId === libraryRequestId.current) {
        setRecords(recordings);
        setLibraryError('');
      }
    } catch (cause) {
      if (requestId !== libraryRequestId.current) return;
      if (cause.httpStatus === 401 || cause.httpStatus === 403) {
        await load();
        return;
      }
      setLibraryError(
        'Unable to refresh recordings. Your previously loaded sessions are still available.',
      );
    } finally {
      if (requestId === libraryRequestId.current) setLoadingRecords(false);
    }
  };

  const editSavedRecording = (record) => {
    setSelected(null);
    setEditingRecord(record);
  };
  const saveRecordingDetails = async (record, changes) => {
    const updated = await request('/api/recordings/' + encodeURIComponent(record.id), {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(changes),
    });
    setRecords((items) => items.map((item) => (item.id === record.id ? updated : item)));
    setSelected((current) => (current?.id === record.id ? updated : current));
    setEditingRecord(null);
    setMessage('Recording details saved.');
  };

  const remove = async (r) => {
    if (deleting) return;
    setDeleting(true);
    setDeleteError('');
    try {
      await request('/api/recordings/' + r.id, { method: 'DELETE' });
      setRecords((a) => a.filter((x) => x.id !== r.id));
      setSelected(null);
      setPendingDelete(null);
      setMessage('Recording deleted from Drive and library.');
    } catch (e) {
      setDeleteError('Could not delete recording: ' + e.message);
    } finally {
      setDeleting(false);
    }
  };
  const confirmDelete = (record) => {
    // A delete confirmation replaces (rather than stacks over) the detail viewer.
    setSelected(null);
    setDeleteError('');
    setPendingDelete(record);
  };

  function invalidateLibrary() {
    libraryRequestId.current += 1;
    setLoadingRecords(false);
    setRecords([]);
    setLibraryError('');
    setSelected(null);
  }
  return {
    status,
    setStatus,
    records,
    setRecords,
    loadingRecords,
    libraryError,
    selected,
    setSelected,
    pendingDelete,
    setPendingDelete,
    editingRecord,
    setEditingRecord,
    deleting,
    deleteError,
    setDeleteError,
    load,
    refreshRecords,
    editSavedRecording,
    saveRecordingDetails,
    remove,
    confirmDelete,
    invalidateLibrary,
  };
}
