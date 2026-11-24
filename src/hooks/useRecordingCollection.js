import { RECORDING_PAGE_SIZE } from '../config/recordingFilters.js';
import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { totalScore } from '../lib/format.js';
const EMPTY = Object.freeze([]);
const isAudio = (r) => r.kind === 'audio' || r.mime?.startsWith('audio/');
export function indexRecordings(records) {
  return records.map((record) => ({
    record,
    text: [record.title, record.notes, record.prompt, record.topic, record.mode, record.kind]
      .filter(Boolean)
      .join(' ')
      .toLowerCase(),
  }));
}
export default function useRecordingCollection(records, view, search) {
  const [visibleCount, setVisibleCount] = useState(RECORDING_PAGE_SIZE);
  const deferredSearch = useDeferredValue(search);
  useEffect(() => { setVisibleCount(RECORDING_PAGE_SIZE); }, [view, deferredSearch]);
  const isLibrary = view === 'recordings' || view === 'audio-recordings';
  const pageRecords = useMemo(
    () =>
      isLibrary
        ? records.filter((r) => Boolean(isAudio(r)) === (view === 'audio-recordings'))
        : EMPTY,
    [records, view, isLibrary],
  );
  const indexed = useMemo(() => indexRecordings(pageRecords), [pageRecords]);
  const filteredRecords = useMemo(() => {
    const query = deferredSearch.trim().toLowerCase();
    return query
      ? indexed.filter((entry) => entry.text.includes(query)).map((entry) => entry.record)
      : pageRecords;
  }, [indexed, deferredSearch, pageRecords]);
  const { todays, avg } = useMemo(() => {
    if (view !== 'insights') return { todays: EMPTY, avg: null };
    const today = new Date().toDateString();
    const todays = [];
    let sum = 0,
      count = 0;
    for (const record of records) {
      if (new Date(record.createdAt).toDateString() === today) todays.push(record);
      const score = totalScore(record.analysis);
      if (score != null) {
        sum += score;
        count++;
      }
    }
    return { todays, avg: count ? Math.round(sum / count) : null };
  }, [records, view]);
  return { visibleCount, setVisibleCount, pageRecords, filteredRecords, todays, avg };
}
