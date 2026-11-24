import React from 'react';
import { Volume2, Square } from 'lucide-react';
import MouthGuide from './MouthGuide.jsx';

export default function SoundLesson({ lesson, voice }) {
  return (
    <section className="pron-panel pron-lesson">
      <div className="pron-panel-heading">
        <div>
          <p className="pron-kicker">{lesson.group} · General American reference</p>
          <h2>
            <span className="pron-lesson-ipa">/{lesson.ipa}/</span> {lesson.name}
          </h2>
        </div>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => (voice.playing ? voice.stop() : voice.speak(lesson.words.join('. ')))}
        >
          {voice.playing ? <Square size={15} /> : <Volume2 size={15} />}{' '}
          {voice.playing ? 'Stop sample' : 'Hear examples'}
        </button>
      </div>
      <div className="pron-lesson-step"><strong>1. Listen and copy the mouth shape</strong><p>Look at the illustration, relax your jaw and repeat the example words slowly.</p></div>
      <MouthGuide lesson={lesson} />
      <div className="pron-cues">
        {[
          ['Lips', lesson.lips],
          ['Tongue', lesson.tongue],
          ['Jaw', lesson.jaw],
          ['Air & voice', lesson.air],
        ].map(([label, value]) => (
          <div key={label}>
            <strong>{label}</strong>
            <p>{value}</p>
          </div>
        ))}
      </div>
      <p className="pron-tip">
        <strong>Watch for:</strong> {lesson.mistake}
      </p>
      <div className="pron-panel-heading">
        <h3>2. Compare similar sounds</h3>
        <label className="pron-muted">
          Speed{' '}
          <select
            className="select select-xs"
            aria-label="Sample playback speed"
            value={voice.rate}
            onChange={(event) => voice.setRate(Number(event.target.value))}
          >
            <option value=".65">Slow</option>
            <option value=".8">Practice</option>
            <option value="1">Natural</option>
          </select>
        </label>
      </div>
      <div className="pron-pairs">
        {lesson.pairs.map((pair) => (
          <div key={pair.join('-')}>
            {pair.map((word) => (
              <button
                type="button"
                className="btn btn-outline btn-sm"
                key={word}
                onClick={() => voice.speak(word)}
              >
                {word}
                <Volume2 size={13} />
              </button>
            ))}
          </div>
        ))}
      </div>
      <div className="pron-sentence">
        <span className="pron-kicker">3. Say the practice sentence</span>
        <p>{lesson.sentence}</p>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => voice.speak(lesson.sentence)}
        >
          <Volume2 size={15} /> Listen
        </button>
      </div>
      {voice.error && (
        <p role="alert" className="text-xs text-error">
          {voice.error}
        </p>
      )}
      <p className="pron-muted">
        Examples use your browser's English speech voice; exact accent and quality depend on
        available voices.
      </p>
    </section>
  );
}
