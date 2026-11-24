import { useEffect, useState } from 'react';
import { SOUND_LESSONS } from '../../config/pronunciation.js';
function loadProgress(userId) {
  try {
    const saved = JSON.parse(localStorage.getItem('munnicato-pronunciation:' + userId) || '[]');
    return Array.isArray(saved)
      ? saved.filter((id) => SOUND_LESSONS.some((lesson) => lesson.id === id))
      : [];
  } catch {
    return [];
  }
}
export default function usePronunciationProgress(userId) {
  const [completed, setCompleted] = useState(() => loadProgress(userId));
  useEffect(() => {
    try {
      localStorage.setItem('munnicato-pronunciation:' + userId, JSON.stringify(completed));
    } catch {}
  }, [userId, completed]);
  function complete(id) {
    if (!SOUND_LESSONS.some((lesson) => lesson.id === id)) return;
    setCompleted((old) => (old.includes(id) ? old : [...old, id]));
  }
  return { completed, complete };
}
