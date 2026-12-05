import { useEffect, useRef, useState } from 'react';
import { needsRecordingLibrary } from '../config/recordingRoutes.js';
import { request } from '../lib/api.js';

export default function useRecordingLibrary({ view, setError, setMessage, requireIdentity=false }) {
  const [pendingDelete, setPendingDelete] = useState(null),
    [editingRecord, setEditingRecord] = useState(null),
    [deleting, setDeleting] = useState(false),
    [deleteError, setDeleteError] = useState('');
  const [status, setStatus] = useState(null),
    [libraryError, setLibraryError] = useState(''),
    [records, setRecords] = useState([]),
    [loadingRecords, setLoadingRecords] = useState(true);
  const [selected, setSelected] = useState(null);
  const [sessionChecking,setSessionChecking]=useState(true);
  const [sessionError,setSessionError]=useState('');
  const libraryRequestId = useRef(0);
  const statusRequestId = useRef(0);
  const loadedAccount = useRef(null);
  const account = useRef(null);
  const mutationVersion = useRef(0);
  const deletionInFlight = useRef(false);

  function clearDialogs() {
    setSelected(null);
    setPendingDelete(null);
    setEditingRecord(null);
    setDeleteError('');
    setDeleting(false);
    deletionInFlight.current = false;
  }
  function upsertRecording(record) {
    mutationVersion.current += 1;
    setRecords(items => [record, ...items.filter(item => item.id !== record.id)]);
  }

  const load = async () => {
    const requestId = ++statusRequestId.current;
    setSessionError('');
    // Only block startup/recovery; ordinary activity checks do not flash a loader.
    if(!status?.connected)setSessionChecking(true);
    try {
      const data = await request('/api/status');
      if(typeof data?.connected!=='boolean'||(requireIdentity&&data.connected&&(typeof data.user?.id!=='string'||!data.user.id)))throw Error('Invalid session response');
      if (requestId !== statusRequestId.current) return;
      const nextAccount = data.connected ? data.user?.id || 'connected' : null;
      if (account.current !== nextAccount) {
        libraryRequestId.current++;
        loadedAccount.current = null;
        account.current = nextAccount;
        setRecords([]);
        clearDialogs();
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
      clearDialogs();
      setStatus(null);
      setLoadingRecords(false);
      setLibraryError('');
      setSessionError(import.meta.env.PROD?'The service is temporarily unavailable.':'Unable to reach the Munnicato backend. Check that the development server is running.');
    } finally {
      if(requestId===statusRequestId.current)setSessionChecking(false);
    }
  };

  const refreshRecords = async () => {
    if (!status?.connected) return load();
    const owner = account.current;
    const version = mutationVersion.current;
    const requestId = ++libraryRequestId.current;
    setLoadingRecords(true);
    try {
      const recordings = await request('/api/recordings');
      if (requestId !== libraryRequestId.current || account.current !== owner) return;
      if (!Array.isArray(recordings)) throw new Error('Invalid recording library response');
      if (version !== mutationVersion.current) return;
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
        loadedAccount.current === owner
          ? 'Unable to refresh recordings. Your previously loaded sessions are still available.'
          : 'Unable to load recordings. Retry to retrieve your saved sessions.',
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
    const owner = account.current;
    const updated = await request('/api/recordings/' + encodeURIComponent(record.id), {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(changes),
    });
    if (owner !== account.current) return;
    mutationVersion.current += 1;
    setRecords((items) => items.map((item) => (item.id === record.id ? updated : item)));
    setSelected((current) => (current?.id === record.id ? updated : current));
    setEditingRecord(null);
    setMessage('Recording details saved.');
  };

  const remove = async (r) => {
    if (deletionInFlight.current) return;
    const owner = account.current;
    deletionInFlight.current = true;
    setDeleting(true);
    setDeleteError('');
    try {
      await request('/api/recordings/' + encodeURIComponent(r.id), { method: 'DELETE' });
      if (owner !== account.current) return;
      mutationVersion.current += 1;
      setRecords((a) => a.filter((x) => x.id !== r.id));
      setSelected(null);
      setPendingDelete(null);
      setMessage('Recording deleted from Drive and library.');
    } catch (e) {
      if (owner === account.current) setDeleteError('Could not delete recording: ' + e.message);
    } finally {
      if (owner === account.current) {
        deletionInFlight.current = false;
        setDeleting(false);
      }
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
    clearDialogs();
  }
  return {
    status,
    sessionChecking,
    sessionError,
    setStatus,
    records,
    setRecords,
    upsertRecording,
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
