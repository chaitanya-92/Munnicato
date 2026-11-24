import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { request } from '../lib/api.js';
import { BUILTIN_QUESTIONS } from '../config/questionAcademy.js';

/** One account-scoped source of truth for imported questions, response history
 * and bookmarks. Existing curated content always remains available offline. */
export default function useQuestionAcademy(connected) {
  const [custom, setCustom] = useState([]);
  const [progress, setProgress] = useState({});
  const [loading, setLoading] = useState(Boolean(connected));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [lastImport, setLastImport] = useState(null);
  const busyRef = useRef(false);
  const questions = useMemo(() => [...BUILTIN_QUESTIONS, ...custom], [custom]);

  useEffect(() => {
    let alive = true;
    if (!connected) {
      setCustom([]);
      setProgress({});
      setLoading(false);
      return undefined;
    }
    setLoading(true);
    setError('');
    request('/api/question-academy')
      .then((value) => {
        if (!alive) return;
        setCustom(Array.isArray(value.questions) ? value.questions : []);
        setProgress(value.progress && typeof value.progress === 'object' ? value.progress : {});
      })
      .catch((cause) => {
        if (alive) setError(cause.message || 'Unable to load questions.');
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [connected]);

  const updatePreference = useCallback(
    async (id, changes) => {
      if (!connected) {
        setError('Sign in to save changes to your Question Academy.');
        return false;
      }
      setError('');
      const previous = progress[id] || {};
      setProgress((all) => ({ ...all, [id]: { ...all[id], ...changes } }));
      try {
        const updated = await request('/api/question-academy/' + encodeURIComponent(id), {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(changes),
        });
        setProgress((all) => ({ ...all, [id]: updated }));
        return true;
      } catch (cause) {
        setProgress((all) => ({ ...all, [id]: previous }));
        setError(cause.message || 'Unable to save question preference.');
        return false;
      }
    },
    [connected, progress],
  );

  const submit = useCallback(
    async (id, response) => {
      if (!connected) {
        setError('Sign in to save question attempts across sessions.');
        return null;
      }
      if (!response.trim()) {
        setError('Enter a response before completing this question.');
        return null;
      }
      if (busyRef.current) return null;
      busyRef.current = true;
      setBusy(true);
      setError('');
      try {
        const result = await request(
          '/api/question-academy/' + encodeURIComponent(id) + '/attempts',
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ response: response.trim() }),
          },
        );
        setProgress((all) => ({ ...all, [id]: result.progress }));
        return result;
      } catch (cause) {
        setError(cause.message || 'Your answer was not saved. Please retry.');
        return null;
      } finally {
        busyRef.current = false;
        setBusy(false);
      }
    },
    [connected],
  );

  const attemptsFor = useCallback(
    async (id) => {
      if (!connected) return [];
      try {
        const rows = await request('/api/question-academy/' + encodeURIComponent(id) + '/attempts');
        return Array.isArray(rows) ? rows : [];
      } catch (cause) {
        setError(cause.message || 'Practice history is unavailable.');
        return [];
      }
    },
    [connected],
  );

  const importQuestions = useCallback(
    async (items) => {
      if (!connected) {
        setError('Sign in to import questions.');
        return null;
      }
      if (busyRef.current) return null;
      busyRef.current = true;
      setBusy(true);
      setError('');
      try {
        const result = await request('/api/question-academy/import', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ questions: items }),
        });
        const inserted = Array.isArray(result.questions) ? result.questions : [];
        setCustom((existing) => {
          const byId = new Map(existing.map((item) => [item.id, item]));
          inserted.forEach((item) => byId.set(item.id, item));
          return [...byId.values()];
        });
        setLastImport({ inserted: result.inserted, duplicates: result.duplicates });
        return result;
      } catch (cause) {
        setError(cause.message || 'Questions could not be imported.');
        return null;
      } finally {
        busyRef.current = false;
        setBusy(false);
      }
    },
    [connected],
  );

  return {
    questions,
    progress,
    loading,
    busy,
    error,
    setError,
    lastImport,
    updatePreference,
    submit,
    attemptsFor,
    importQuestions,
  };
}
