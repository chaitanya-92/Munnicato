import { useMemo, useState } from 'react';
import { totalScore } from '../lib/format.js';
export default function useRecordingCollection(records, view, search) {
  const [visibleCount, setVisibleCount] = useState(12);
  // Filter the one already-loaded library in memory. Switching Audio/Video tabs
  // never performs an additional Firestore or Google Drive request.
  // Recordings and insight summaries do not change on each recording-timer tick.
  // These arrays can contain hundreds of Drive records, so compute them only
  // when the underlying library/filter actually changes.
  const pageRecords = useMemo(
    () =>
      records.filter((r) =>
        view === 'audio-recordings'
          ? r.kind === 'audio' || r.mime?.startsWith('audio/')
          : r.kind !== 'audio' && !r.mime?.startsWith('audio/'),
      ),
    [records, view],
  );
  const filteredRecords = useMemo(() => {
    const query = search.trim().toLowerCase();
    return pageRecords.filter((r) =>
      [r.title, r.notes, r.prompt, r.topic, r.mode, r.kind]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(query),
    );
  }, [pageRecords, search]);
  const { todays, avg } = useMemo(() => {
    const today = new Date().toDateString();
    const todays = records.filter((r) => new Date(r.createdAt).toDateString() === today);
    const rated = records.map((r) => totalScore(r.analysis)).filter((x) => x != null);
    return {
      todays,
      avg: rated.length ? Math.round(rated.reduce((a, b) => a + b, 0) / rated.length) : null,
    };
  }, [records]);
  return { visibleCount, setVisibleCount, pageRecords, filteredRecords, todays, avg };
}
