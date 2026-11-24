import { useEffect, useRef, useState } from 'react';
import { request } from '../lib/api.js';
import { localDateKey } from '../config/dailyLearning.js';

/** Firestore-backed learning progress. Anonymous sessions may preview but cannot save. */
export default function useDailyLearning(connected) {
  const date = localDateKey();
  const [state, setState] = useState({ date, practicedWords: [], questionPracticed: false });
  const [loading, setLoading] = useState(Boolean(connected));
  const [saving, setSaving] = useState(false);
  const inFlight = useRef(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    if (!connected) {
      setState({ date, practicedWords: [], questionPracticed: false });
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    request('/api/daily-learning/' + date)
      .then((value) => {
        if (active) setState(value);
      })
      .catch((cause) => {
        if (active) setError(cause.message || 'Could not load daily practice.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [connected, date]);

  async function save(changes) {
    if (!connected) {
      setError('Sign in with an approved account to save daily progress.');
      return false;
    }
    // Ignore overlapping requests: a fast second card click must not overwrite a pending update.
    if (inFlight.current || loading || state.date !== date) return false;
    inFlight.current = true;
    setSaving(true);
    setError('');
    try {
      const updated = await request('/api/daily-learning/' + date, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...state, ...changes }),
      });
      setState(updated);
      return true;
    } catch (cause) {
      setError(cause.message || 'Could not save practice.');
      return false;
    } finally {
      inFlight.current = false;
      setSaving(false);
    }
  }

  return { date, state, loading, saving, error, save };
}
