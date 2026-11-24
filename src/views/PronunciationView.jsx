import React, { useMemo, useState } from 'react';
import { AudioLines, CheckCircle2, Search, Volume2, Square } from 'lucide-react';
import { LayoutGroup, motion, useReducedMotion } from 'motion/react';
import { SOUND_GROUPS, SOUND_LESSONS, PRONUNCIATION_SOURCES } from '../config/pronunciation.js';
import Heading from '../components/Heading.jsx';
import MouthGuide from '../features/pronunciation/MouthGuide.jsx';
import PracticeMirror from '../features/pronunciation/PracticeMirror.jsx';
import PracticeSession from '../features/pronunciation/PracticeSession.jsx';
import usePracticeCapture from '../features/pronunciation/usePracticeCapture.js';
import useSampleVoice from '../features/pronunciation/useSampleVoice.js';

function loadProgress(userId) {
  try {
    const saved = JSON.parse(localStorage.getItem('munnicato-pronunciation:' + userId) || '[]');
    return Array.isArray(saved) ? saved.filter((id) => SOUND_LESSONS.some((lesson) => lesson.id === id)) : [];
  } catch { return []; }
}

function SoundIndex({ selected, onSelect, completed }) {
  const [search, setSearch] = useState('');
  const [group, setGroup] = useState(SOUND_GROUPS[0]);
  const reduced = useReducedMotion();
  const visible = useMemo(() => SOUND_LESSONS.filter((lesson) => (group === SOUND_GROUPS[0] || lesson.group === group) && [lesson.ipa, lesson.name, ...lesson.words].join(' ').toLowerCase().includes(search.trim().toLowerCase())), [search, group]);
  return <section className="pron-panel pron-index"><div className="pron-panel-heading"><h2>Sound library</h2><span className="pron-muted">{visible.length} sounds</span></div>
    <label className="input input-bordered"><Search size={15}/><input type="search" aria-label="Search pronunciation sounds" placeholder="Find a sound or word" value={search} onChange={(event) => setSearch(event.target.value)}/></label>
    <div className="pron-groups" role="group" aria-label="Sound groups">{SOUND_GROUPS.map((item) => <button type="button" key={item} className={'btn btn-xs ' + (item === group ? 'btn-primary' : 'btn-ghost')} aria-pressed={group === item} onClick={() => setGroup(item)}>{item}</button>)}</div>
    <LayoutGroup id="pronunciation-index"><div className="pron-sound-list">{visible.map((lesson) => <button type="button" key={lesson.id} aria-pressed={selected === lesson.id} className="pron-sound-row" onClick={() => onSelect(lesson.id)}>{selected === lesson.id && <motion.span className="pron-sound-active" layoutId={reduced ? undefined : 'active-sound'} transition={{duration: reduced ? 0 : .22}}/>}<span className="pron-ipa">/{lesson.ipa}/</span><span><strong>{lesson.name}</strong><small>{lesson.words.join(' · ')}</small></span>{completed.includes(lesson.id) && <CheckCircle2 size={15} className="text-success"/>}</button>)}{!visible.length && <p className="pron-muted p-3">No matching sounds.</p>}</div></LayoutGroup>
  </section>;
}

function SoundLesson({ lesson, voice }) {
  return <section className="pron-panel pron-lesson">
    <div className="pron-panel-heading"><div><p className="pron-kicker">{lesson.group} · General American reference</p><h2><span className="pron-lesson-ipa">/{lesson.ipa}/</span> {lesson.name}</h2></div><button type="button" className="btn btn-primary btn-sm" onClick={() => voice.playing ? voice.stop() : voice.speak(lesson.words.join('. '))}>{voice.playing ? <Square size={15}/> : <Volume2 size={15}/>} {voice.playing ? 'Stop sample' : 'Hear examples'}</button></div>
    <MouthGuide lesson={lesson}/>
    <div className="pron-cues">{[['Lips',lesson.lips],['Tongue',lesson.tongue],['Jaw',lesson.jaw],['Air & voice',lesson.air]].map(([label,value]) => <div key={label}><strong>{label}</strong><p>{value}</p></div>)}</div>
    <p className="pron-tip"><strong>Watch for:</strong> {lesson.mistake}</p>
    <div className="pron-panel-heading"><h3>Minimal-pair practice</h3><label className="pron-muted">Speed <select className="select select-xs" aria-label="Sample playback speed" value={voice.rate} onChange={(event) => voice.setRate(Number(event.target.value))}><option value=".65">Slow</option><option value=".8">Practice</option><option value="1">Natural</option></select></label></div>
    <div className="pron-pairs">{lesson.pairs.map((pair) => <div key={pair.join('-')}>{pair.map((word) => <button type="button" className="btn btn-outline btn-sm" key={word} onClick={() => voice.speak(word)}>{word}<Volume2 size={13}/></button>)}</div>)}</div>
    <div className="pron-sentence"><span className="pron-kicker">Practice sentence</span><p>{lesson.sentence}</p><button type="button" className="btn btn-ghost btn-sm" onClick={() => voice.speak(lesson.sentence)}><Volume2 size={15}/> Listen</button></div>
    {voice.error && <p role="alert" className="text-xs text-error">{voice.error}</p>}
    <p className="pron-muted">Examples use your browser's English speech voice; exact accent and quality depend on available voices.</p>
  </section>;
}

function PronunciationWorkspace({ userId, onPracticeMedia }) {
  const [selected, setSelected] = useState(SOUND_LESSONS[0].id);
  const [completed, setCompleted] = useState(() => loadProgress(userId));
  const capture = usePracticeCapture();
  const voice = useSampleVoice();
  const lesson = SOUND_LESSONS.find((item) => item.id === selected);
  function complete(id) {
    setCompleted((old) => { const next = Array.from(new Set([...old,id])); try { localStorage.setItem('munnicato-pronunciation:' + userId, JSON.stringify(next)); } catch {} return next; });
  }
  return <section className="pron-studio mt-5">
    <header className="pron-header"><Heading title="Pronunciation Studio" detail="Train English mouth movements, articulation and effortless vocal projection."/><div className="pron-progress"><AudioLines size={20}/><div><strong>{completed.length}/{SOUND_LESSONS.length} practiced</strong><progress className="progress progress-primary" value={completed.length} max={SOUND_LESSONS.length}/></div></div></header>
    <div className="pron-intro"><strong>Clarity before accent.</strong> Choose one sound, copy its mouth position, exaggerate gently, then return to your natural speech. Aim for comfortable audibility, not shouting or an artificially high pitch.</div>
    <div className="pron-grid"><SoundIndex selected={selected} completed={completed} onSelect={(id) => { voice.stop(); setSelected(id); }}/><div className="pron-center"><SoundLesson lesson={lesson} voice={voice}/><PracticeSession key={lesson.id} lesson={lesson} voice={voice} onComplete={complete} onPracticeMedia={onPracticeMedia} onBeforeRecord={() => { capture.stop(); voice.stop(); }}/></div><PracticeMirror capture={capture}/></div>
    <footer className="pron-sources"><strong>Training references</strong>{PRONUNCIATION_SOURCES.map((source) => <a key={source.url} href={source.url} target="_blank" rel="noopener noreferrer">{source.label}</a>)}<p>Independent educational exercises inspired by published coaching techniques. No affiliation, automated pronunciation diagnosis or verified articulation score.</p></footer>
  </section>;
}
export default function PronunciationView(props) { return <PronunciationWorkspace key={props.userId} {...props}/>; }
