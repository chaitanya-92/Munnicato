import FavouriteButton,{FavouriteHeading} from '../../components/ui/FavouriteButton.jsx';
import React from 'react';
import { Volume2, Square } from 'lucide-react';
import MouthGuide from './MouthGuide.jsx';
import SelectControl from '../../components/ui/SelectControl.jsx';

export default function SoundLesson({ lesson, voice }) {
  return (
    <section className="pron-panel pron-lesson">
      <div className="pron-panel-heading">
        <div>
          <p className="pron-kicker studio-fade" key={lesson.id}>{lesson.group} · General American reference</p>
          <h2 className="studio-fade" key={lesson.id+'-title'}>
            <span className="pron-lesson-ipa">/{lesson.ipa}/</span> {lesson.name}
          </h2>
        </div>
        <FavouriteButton kind="pronunciation" item={lesson} title={lesson.name} compact/>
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
        <div className="pron-muted pron-passage-select"><SelectControl size="small" label="Sample playback speed" value={voice.rate} onChange={voice.setRate} options={[{value:.65,label:"Slow"},{value:.8,label:"Practice"},{value:1,label:"Natural"}]}/></div>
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
      <section className="pron-sentence"><span className="pron-kicker">4. Transfer into natural speech</span><p>Listen to the sentence once, repeat it with comfortable clarity, then say a new sentence using two of the example words. Record both versions and compare them for intelligibility, not accent similarity.</p><p><strong>Self-check:</strong> Can you hear the intended contrast? Are the words understandable in a whole sentence? If not, return to the contrasting words and try again slowly.</p></section>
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
