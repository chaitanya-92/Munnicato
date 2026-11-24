import ProgressIndicator from '../components/ui/ProgressIndicator.jsx';
import '../styles/pronunciation-studio.css';
import React, { useState } from 'react';
import { AudioLines } from 'lucide-react';
import { SOUND_LESSONS, PRONUNCIATION_SOURCES } from '../config/pronunciation.js';
import Heading from '../components/Heading.jsx';
import SoundIndex from '../features/pronunciation/SoundIndex.jsx';
import SoundLesson from '../features/pronunciation/SoundLesson.jsx';
import PracticeMirror from '../features/pronunciation/PracticeMirror.jsx';
import PracticeSession from '../features/pronunciation/PracticeSession.jsx';
import usePracticeCapture from '../features/pronunciation/usePracticeCapture.js';
import useSampleVoice from '../features/pronunciation/useSampleVoice.js';
import usePronunciationProgress from '../features/pronunciation/usePronunciationProgress.js';

function PronunciationWorkspace({ userId, onPracticeMedia }) {
  const [selected, setSelected] = useState(SOUND_LESSONS[0].id);
  const { completed, complete } = usePronunciationProgress(userId);
  const capture = usePracticeCapture();
  const voice = useSampleVoice();
  const lesson = SOUND_LESSONS.find((item) => item.id === selected);

  return (
    <section className="pron-studio mt-5">
      <header className="pron-header">
        <Heading
          title="Pronunciation Studio"
          detail="Train English mouth movements, articulation and effortless vocal projection."
        />
        <div className="pron-progress">
          <AudioLines size={20} />
          <div>
            <strong>
              {completed.length}/{SOUND_LESSONS.length} practiced
            </strong>
            <ProgressIndicator value={completed.length} max={SOUND_LESSONS.length} label="Pronunciation sounds completed"/>
          </div>
        </div>
      </header>
      <div className="pron-intro">
        <strong>Clarity before accent.</strong> Choose one sound, copy its mouth position,
        exaggerate gently, then return to your natural speech. Aim for comfortable audibility, not
        shouting or an artificially high pitch.
      </div>
      <div className="pron-grid">
        <SoundIndex
          selected={selected}
          completed={completed}
          onSelect={(id) => {
            voice.stop();
            setSelected(id);
          }}
        />
        <div className="pron-center">
          <SoundLesson lesson={lesson} voice={voice} />
          <PracticeSession
            key={lesson.id}
            lesson={lesson}
            voice={voice}
            onComplete={complete}
            onPracticeMedia={onPracticeMedia}
            onBeforeRecord={() => {
              capture.stop();
              voice.stop();
            }}
          />
        </div>
        <PracticeMirror capture={capture} />
      </div>
      <footer className="pron-sources">
        <strong>Training references</strong>
        {PRONUNCIATION_SOURCES.map((source) => (
          <a key={source.url} href={source.url} target="_blank" rel="noopener noreferrer">
            {source.label}
          </a>
        ))}
        <p>
          Independent educational exercises inspired by published coaching techniques. No
          affiliation, automated pronunciation diagnosis or verified articulation score.
        </p>
      </footer>
    </section>
  );
}
export default function PronunciationView(props) {
  return <PronunciationWorkspace key={props.userId} {...props} />;
}
