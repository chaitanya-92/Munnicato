import React, { useMemo, useState } from 'react';
import { BookOpen, Mic, Check, Volume2, CircleHelp } from 'lucide-react';
import useDailyLearning from '../hooks/useDailyLearning.js';
import { dailyLearning } from '../config/dailyLearning.js';

function speak(text) {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'en-US';
  utterance.rate = 0.85;
  window.speechSynthesis.speak(utterance);
}

export default function VocabularyView({ connected, onPractice }) {
  const { date, state, saving, loading, error, save } = useDailyLearning(connected);
  const { words } = useMemo(() => dailyLearning(date), [date]);
  const [practiceSentence, setPracticeSentence] = useState('');

  const completed = words.filter((word) =>
    state.practicedWords.includes(word.word.toLowerCase()),
  ).length;

  return (
    <section className="max-w-5xl mx-auto pt-5 pb-8 space-y-4" aria-label="Daily vocabulary">
      <header className="flex justify-between items-center gap-3 flex-wrap">
        <div>
          <h1 className="text-lg font-semibold">Daily Vocabulary</h1>
          <p className="text-xs text-base-content/55 mt-1">
            Three useful words a day. Understand, say, and use them naturally.
          </p>
        </div>
        <span className="badge badge-primary badge-outline">
          {date} · {completed}/3 practiced
        </span>
      </header>
      {!connected && (
        <p className="alert text-xs bg-base-200 border border-base-300">
          Sign in to save your daily vocabulary progress to Firestore.
        </p>
      )}
      {error && (
        <p role="alert" className="learning-inline-error text-xs">
          {error}
        </p>
      )}
      <div className="grid md:grid-cols-3 gap-4 vocabulary-stack-grid">
        {words.map((word, index) => {
          const done = state.practicedWords.includes(word.word.toLowerCase());
          return (
            <div
              key={word.word}
              className="stack vocabulary-stack"
              style={{ '--card-index': index }}
            >
              <div className="vocabulary-stack-back vocabulary-stack-back-two" aria-hidden="true" />
              <div className="vocabulary-stack-back vocabulary-stack-back-one" aria-hidden="true" />
              <article className="card vocabulary-stack-card bg-base-100 border border-base-300 p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <BookOpen size={17} className="text-primary" />
                  <span
                    className={
                      'badge badge-sm ' + (done ? 'badge-success badge-outline' : 'badge-ghost')
                    }
                  >
                    {done ? 'Practiced' : 'Today'}
                  </span>
                </div>
                <div>
                  <h2 className="text-lg font-semibold">{word.word}</h2>
                  <p className="text-sm text-base-content/65 mt-1">{word.meaning}</p>
                </div>
                <div className="rounded-lg bg-base-200 p-3 text-sm italic">“{word.example}”</div>
                <p className="text-xs text-base-content/65">{word.prompt}</p>
                <div className="flex gap-2 flex-wrap mt-auto">
                  <button
                    type="button"
                    className="btn btn-outline btn-sm tooltip tooltip-top"
                    data-tip={'Hear how to pronounce ' + word.word}
                    onClick={() => speak(word.word)}
                    aria-label={'Hear ' + word.word}
                  >
                    <Volume2 size={15} /> Hear
                  </button>
                  <button
                    type="button"
                    disabled={saving || loading || !connected}
                    onClick={() =>
                      save({
                        practicedWords: done
                          ? state.practicedWords.filter((w) => w !== word.word.toLowerCase())
                          : [...state.practicedWords, word.word.toLowerCase()],
                      })
                    }
                    className={'btn btn-sm ' + (done ? 'btn-outline' : 'btn-primary')}
                  >
                    <Check size={14} />
                    {done ? 'Undo' : 'Mark practiced'}
                  </button>
                </div>
              </article>
            </div>
          );
        })}
      </div>
      <section className="card bg-base-100 border border-base-300 p-4 space-y-3 ui-reveal">
        <h2 className="font-semibold text-sm">Make your own sentence</h2>
        <p className="text-xs text-base-content/60">
          Use at least one of today’s words in a clear sentence, then speak it aloud.
        </p>
        <textarea
          className="textarea textarea-bordered w-full text-sm"
          rows={2}
          value={practiceSentence}
          maxLength={400}
          onChange={(event) => setPracticeSentence(event.target.value)}
          placeholder="One useful sentence using today's vocabulary..."
        />
        <div className="flex justify-end">
          <button
            type="button"
            className="btn btn-primary btn-sm"
            disabled={!practiceSentence.trim()}
            onClick={() =>
              onPractice({
                mode: 'free',
                prompt:
                  'Say this sentence naturally, then explain it in your own words: ' +
                  practiceSentence.trim(),
              })
            }
          >
            <Mic size={15} /> Practice in Studio
          </button>
        </div>
      </section>
      <p className="text-[11px] text-base-content/45">
        Daily words are curated and repeat on a rotation for spaced review. Completion means
        practiced, not verified mastery.
      </p>
    </section>
  );
}
