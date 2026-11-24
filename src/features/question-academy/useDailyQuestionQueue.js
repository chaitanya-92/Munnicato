import { useEffect, useMemo, useRef, useState } from 'react';
import { getDailyQuestionQueue } from '../../config/questionAcademy.js';
import { request } from '../../lib/api.js';

/** A single calendar-day selection. Firestore is authoritative when signed in.
 * Local cache prevents reshuffling during navigation or offline practice.
 */
const keyFor = (userId, date) => 'munnicato-academy-today:' + userId + ':' + date;
function cachedIds(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}
function cacheIds(key, ids) {
  try {
    localStorage.setItem(key, JSON.stringify(ids));
  } catch {
    /* unavailable */
  }
}

export default function useDailyQuestionQueue({
  userId,
  date,
  connected,
  loaded,
  questions,
  progress,
  todayQuestion,
  remoteIds,
  onError,
}) {
  const [queue, setQueue] = useState({ key: null, ids: [] });
  const generation = useRef(0);
  const key = keyFor(userId, date);

  useEffect(() => {
    if (!loaded || queue.key === key) return undefined;
    const generationId = ++generation.current;
    const allIds = new Set(questions.map((item) => item.id));
    const available = (values) =>
      Array.isArray(values) ? values.filter((id) => allIds.has(id)) : [];
    const remote = available(remoteIds);
    const local = available(cachedIds(key));
    const candidates = [
      todayQuestion.id,
      ...getDailyQuestionQueue(questions, progress, date).map((item) => item.id),
    ];
    const initial = remote.length
      ? remote
      : local.length
        ? local
        : [...new Set(candidates)].slice(0, 6);
    setQueue({ key, ids: initial });
    cacheIds(key, initial);

    if (connected && !remote.length) {
      request('/api/daily-learning/' + date + '/academy-queue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questionIds: initial }),
      })
        .then((value) => {
          if (generation.current !== generationId) return;
          const pinned = available(value.questionIds);
          if (!pinned.length) return;
          setQueue({ key, ids: pinned });
          cacheIds(key, pinned);
        })
        .catch((cause) => {
          if (generation.current === generationId)
            onError(cause.message || 'Could not sync today’s question queue.');
        });
    }
  }, [
    loaded,
    queue.key,
    key,
    connected,
    date,
    questions,
    progress,
    todayQuestion,
    remoteIds,
    onError,
  ]);

  return useMemo(() => {
    const byId = new Map(questions.map((item) => [item.id, item]));
    return queue.key === key ? queue.ids.map((id) => byId.get(id)).filter(Boolean) : [];
  }, [queue, key, questions]);
}
