import React, { memo, useEffect, useRef, useState } from 'react';
import { Pause, Play, ArrowUpRight } from 'lucide-react';
import { EVERYDAY_QUESTIONS } from '../../config/everydayQuestions.js';
import '../../styles/question-wall.css';
function QuestionWall({ questions = EVERYDAY_QUESTIONS, onSelect, compact = false, paused = false }) {
  const root = useRef(null);
  const [visible, setVisible] = useState(false);
  const [stopped, setStopped] = useState(false);
  const [foreground, setForeground] = useState(() => !document.hidden);
  useEffect(() => {
    const observer = typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver(entries => setVisible(entries.some(e => e.isIntersecting))) : null;
    if (observer) observer.observe(root.current); else setVisible(true);
    const change = () => setForeground(!document.hidden);
    document.addEventListener('visibilitychange', change);
    return () => { observer?.disconnect(); document.removeEventListener('visibilitychange', change); };
  }, []);
  const count = compact ? 1 : 3;
  const items = questions.filter(q => q.type === 'communication' && q.text).slice(0,12);
  if (!items.length) return null;
  return <section ref={root} className={'question-wall' + (compact ? ' question-wall--compact' : '')} aria-label="Practice question inspiration">
    <header><div><strong>Questions in motion</strong><p>Choose a prompt to practise.</p></div><button type="button" className="btn btn-ghost btn-xs" aria-label={stopped ? 'Resume moving questions' : 'Pause moving questions'} onClick={() => setStopped(v => !v)}>{stopped ? <Play size={14}/> : <Pause size={14}/>}</button></header>
    <div className="question-wall-viewport" data-paused={stopped || paused || !visible || !foreground} data-static={stopped || paused}>
      {Array.from({length:count}, (_, col) => {
        const list = items.filter((_,i) => i % count === col);
        return <div className="question-wall-column" key={col}><div className="question-wall-track" style={{ '--wall-duration': (32 + col * 7) + 's' }}>
          {[false,true].map(duplicate => <div key={String(duplicate)} className="question-wall-group" aria-hidden={duplicate || undefined}>{list.map(q => <button type="button" key={q.id} tabIndex={duplicate ? -1 : 0} onPointerDown={duplicate ? e => e.preventDefault() : undefined} className="question-wall-card" onClick={() => onSelect(q, 'wall')}><span>{q.title || q.topic}</span><strong>{q.text}</strong><ArrowUpRight size={13}/></button>)}</div>)}
        </div></div>;
      })}
    </div>
  </section>;
}
export default memo(QuestionWall);
