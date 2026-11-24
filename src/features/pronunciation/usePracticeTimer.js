import { useEffect, useRef, useState } from 'react';
import { PRACTICE_STAGES } from '../../config/pronunciation.js';

export default function usePracticeTimer() {
  const [index, setIndex] = useState(0);
  const [remaining, setRemaining] = useState(PRACTICE_STAGES[0].seconds);
  const [running, setRunning] = useState(false);
  const deadline = useRef(0);
  function select(next) {
    setRunning(false);
    setIndex(next);
    setRemaining(PRACTICE_STAGES[next].seconds);
  }
  function toggle() {
    if (running) {
      setRemaining(Math.max(0, Math.ceil((deadline.current - Date.now()) / 1000)));
      setRunning(false);
    } else if (remaining > 0) {
      deadline.current = Date.now() + remaining * 1000;
      setRunning(true);
    }
  }
  useEffect(() => {
    if (!running) return;
    function tick() {
      const next = Math.max(0, Math.ceil((deadline.current - Date.now()) / 1000));
      setRemaining(next);
      if (!next) setRunning(false);
    }
    tick();
    const interval = setInterval(tick, 250);
    return () => clearInterval(interval);
  }, [running]);
  return { index, stage: PRACTICE_STAGES[index], remaining, running, select, toggle };
}
