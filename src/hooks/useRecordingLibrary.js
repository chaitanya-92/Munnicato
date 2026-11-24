import { useEffect, useRef, useState } from 'react';
import { needsRecordingLibrary } from '../config/recordingRoutes.js';
import { request } from '../lib/api.js';

export default function useRecordingLibrary({ view, setError, setMessage }) {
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
  const statusRequestId = useRef(0);
  const loadedAccount = useRef(null);
  const account = useRef(null);

  const load = async () => {
    const requestId = ++statusRequestId.current;
    try {
      const data = await request('/api/status');
      if (requestId !== statusRequestId.current) return;
      const nextAccount = data.connected ? data.user?.id || 'connected' : null;
      if (account.current !== nextAccount) {
        libraryRequestId.current++;
        loadedAccount.current = null;
        account.current = nextAccount;
        setRecords([]);
        setSelected(null);
        setLibraryError('');
        setLoadingRecords(Boolean(nextAccount));
      }
      if (!nextAccount) setLoadingRecords(false);
      setStatus(data);
    } catch {
      if (requestId !== statusRequestId.current) return;
      libraryRequestId.current++;
      account.current = null;
      loadedAccount.current = null;
      setRecords([]);
      setSelected(null);
      setStatus({ connected: false, oauthConfigured: false });
      setLoadingRecords(false);
      setLibraryError('');
      setError(
        import.meta.env.PROD
          ? 'Munnicato is temporarily unavailable. Please try again shortly.'
          : 'Unable to reach the Munnicato backend. Start npm run dev and check port 3000.',
      );
    }
  };

  const refreshRecords = async () => {
    if (!status?.connected) return load();
    const owner = account.current;
    const requestId = ++libraryRequestId.current;
    setLoadingRecords(true);
    try {
      const recordings = await request('/api/recordings');
      if (requestId !== libraryRequestId.current || account.current !== owner) return;
      setRecords(recordings);
      loadedAccount.current = owner;
      setLibraryError('');
    } catch (cause) {
      if (requestId !== libraryRequestId.current || account.current !== owner) return;
      if (cause.httpStatus === 401 || cause.httpStatus === 403) {
        await load();
        if (account.current !== owner) return;
      }
      setLibraryError(
        'Unable to refresh recordings. Your previously loaded sessions are still available.',
      );
    } finally {
      if (requestId === libraryRequestId.current) setLoadingRecords(false);
    }
  };

  useEffect(() => {
    if (
      !status?.connected ||
      !needsRecordingLibrary(view) ||
      loadedAccount.current === account.current
    )
      return;
    void refreshRecords();
  }, [view, status?.connected, status?.user?.id]);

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
    statusRequestId.current += 1;
    libraryRequestId.current += 1;
    account.current = null;
    loadedAccount.current = null;
    setLoadingRecords(false);
    setRecords([]);
    setLibraryError('');
    setSelected(null);
    setPendingDelete(null);
    setEditingRecord(null);
    setDeleteError('');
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
