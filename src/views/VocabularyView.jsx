import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Mic,
  Check,
  Volume2,
  Shuffle,
  ArrowRight,
  Headphones,
  Layers3,
} from 'lucide-react';

// Text-only infinite menu loads only when someone explicitly explores the collection.
const VocabularyInfiniteMenu = React.lazy(
  () => import('../components/reactbits/VocabularyInfiniteMenu.jsx'),
);
import { LayoutGroup, motion, useReducedMotion } from 'motion/react';
import { AnimatedSegmentedControl, SlidingIndicator } from '../components/motion/PremiumMotion.jsx';
import DaisySelect from '../components/DaisySelect.jsx';
import useDailyLearning from '../hooks/useDailyLearning.js';
import { isWordPracticed, updateWordPractice } from '../lib/vocabularyProgress.js';
import { isGoogleEnglishVoice, recommendedGoogleVoice } from '../lib/googleVoices.js';
import { WORDS } from '../config/dailyLearning.js';
import {
  readVocabularyDeck,
  writeVocabularyDeck,
  nextVocabularyCard,
  replaceVocabularyCards,
} from '../lib/vocabularyDeck.js';

const DELIVERY_OPTIONS = [
  { value: 'natural', label: 'Natural · balanced' },
  { value: 'clear', label: 'Clear · slower' },
  { value: 'expressive', label: 'Expressive · lively' },
];
const DELIVERY = {
  natural: { rate: 0.92, pitch: 1 },
  clear: { rate: 0.8, pitch: 1 },
  expressive: { rate: 1.02, pitch: 1.06 },
};

function readPreference(key, fallback) {
  try {
    return window.localStorage.getItem(key) || fallback;
  } catch {
    return fallback;
  }
}
function storePreference(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Browser-only enhancement, never an API request.
  }
}
export default function VocabularyView({ connected, onPractice }) {
  const { date, state, saving, loading, error, save } = useDailyLearning(connected);
  const [deck, setDeck] = useState(() => readVocabularyDeck(date));
  const [practiceSentence, setPracticeSentence] = useState('');
  const [wheelOpen, setWheelOpen] = useState(false);
  const [selectedWord, setSelectedWord] = useState(null);
  const reduced = useReducedMotion();
  const [voices, setVoices] = useState([]);
  const [voiceUri, setVoiceUri] = useState(() =>
    readPreference('munnicato-pronunciation-voice', 'auto'),
  );
  const [delivery, setDelivery] = useState(() =>
    readPreference('munnicato-pronunciation-delivery', 'natural'),
  );
  const [pronunciationError, setPronunciationError] = useState('');
  const [changingWord, setChangingWord] = useState(null);

  useEffect(() => setDeck(readVocabularyDeck(date)), [date]);
  useEffect(() => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return undefined;
    const synth = window.speechSynthesis;
    const refresh = () => {
      const english = synth
        .getVoices()
        .filter(isGoogleEnglishVoice)
        .sort((a, b) => a.name.localeCompare(b.name));
      setVoices(english);
    };
    refresh();
    synth.addEventListener?.('voiceschanged', refresh);
    return () => {
      synth.removeEventListener?.('voiceschanged', refresh);
      synth.cancel();
    };
  }, []);

  const words = useMemo(
    () => deck.cards.map((name) => WORDS.find(({ word }) => word === name)).filter(Boolean),
    [deck],
  );
  const focused = words.find(w => w.word === selectedWord) || words[0];
  const completed = words.filter(({ word }) => isWordPracticed(state.practicedWords, word)).length;

  const changePractice = async (word, alreadyPracticed) => {
    if (loading || saving || changingWord || !connected) return;
    setChangingWord(word);
    try {
      await save({
        practicedWords: updateWordPractice(state.practicedWords, word, !alreadyPracticed),
      });
    } finally {
      setChangingWord(null);
    }
  };

  const updateDeck = (next) => {
    if (next === deck) return;
    setDeck(next);
    writeVocabularyDeck(date, next);
  };
  const chooseWheelWord = (word) => {
    const nextCards = [...deck.cards];
    const oldIndex = nextCards.indexOf(word);
    if (oldIndex > 0) {
      [nextCards[0], nextCards[oldIndex]] = [nextCards[oldIndex], nextCards[0]];
    } else if (oldIndex < 0) {
      nextCards[0] = word;
    }
    updateDeck({ ...deck, cards: nextCards });
    setWheelOpen(false);
  };

  const speak = (text) => {
    if (!voices.length) {
      setPronunciationError(
        'No Google English voice is available. Try Chrome with Google speech voices enabled.',
      );
      return;
    }
    if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
      setPronunciationError('Speech playback is not supported by this browser.');
      return;
    }
    setPronunciationError('');
    const synth = window.speechSynthesis;
    synth.cancel();
    const utterance = new window.SpeechSynthesisUtterance(text);
    const selected =
      voices.find((voice) => voice.voiceURI === voiceUri) || recommendedGoogleVoice(voices);
    if (!selected) {
      setPronunciationError('No Google English voice is available in this browser.');
      return;
    }
    utterance.voice = selected;
    utterance.lang = selected.lang;
    const profile = DELIVERY[delivery] || DELIVERY.natural;
    utterance.rate = profile.rate;
    utterance.pitch = profile.pitch;
    utterance.volume = 1;
    utterance.onerror = (event) => {
      if (event.error !== 'canceled' && event.error !== 'interrupted') {
        setPronunciationError('Unable to play this voice. Try another installed voice.');
      }
    };
    synth.speak(utterance);
  };

  const voiceOptions = [
    {
      value: 'auto',
      label: voices.length ? 'Recommended Google voice' : 'No Google voices available',
    },
    ...voices.map((voice) => ({
      value: voice.voiceURI,
      label: voice.name + ' · ' + voice.lang,
    })),
  ];

  return (
    <section
      className="vocabulary-page max-w-5xl mx-auto pt-5 pb-8 space-y-4"
      aria-label="Daily vocabulary"
    >
      <header className="flex justify-between items-center gap-3 flex-wrap">
        <div>
          <h1 className="text-lg font-semibold">Daily Vocabulary</h1>
          <p className="text-xs text-base-content/65 mt-1">
            Explore useful words, hear pronunciation and practice speaking naturally.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => setWheelOpen((value) => !value)}
            aria-expanded={wheelOpen}
            aria-controls="vocabulary-word-wheel"
          >
            <Layers3 size={15} aria-hidden="true" />{' '}
            {wheelOpen ? 'Close word wheel' : 'Explore word wheel'}
          </button>
          <span className="badge badge-primary badge-outline">
            {date} · {completed}/3 visible words practiced
          </span>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => updateDeck(replaceVocabularyCards(deck, state.practicedWords))}
            aria-label="Replace all three vocabulary cards"
          >
            <Shuffle size={15} aria-hidden="true" /> Replace all
          </button>
        </div>
      </header>
      <div className="vocabulary-learning-journey"><div><span className="premium-kicker">01 · DISCOVER</span><strong>Choose a word</strong></div><div><span className="premium-kicker">02 · UNDERSTAND</span><strong>Listen and explore</strong></div><div><span className="premium-kicker">03 · APPLY</span><strong>Speak in context</strong></div><div className="vocabulary-confirmed-progress"><strong>{loading ? 'Loading progress…' : completed + ' / 3 practiced'}</strong><progress className="progress progress-primary" max={3} value={loading ? 0 : completed} aria-label="Saved practice progress"/></div></div>
      {wheelOpen && (
        <div id="vocabulary-word-wheel">
          <React.Suspense
            fallback={
              <div
                className="skeleton h-44 rounded-lg"
                role="status"
                aria-label="Loading word wheel"
              />
            }
          >
            <VocabularyInfiniteMenu
              words={WORDS}
              onHear={speak}
              onChoose={chooseWheelWord}
              onClose={() => setWheelOpen(false)}
            />
          </React.Suspense>
        </div>
      )}
      <div className="vocabulary-pronunciation-toolbar card bg-base-100 border border-base-300 p-3">
        <div className="flex items-center gap-2 text-xs font-semibold">
          <Headphones size={16} className="text-primary" aria-hidden="true" />
          Pronunciation
          <span className="text-base-content/60 font-normal">
            Google English voices only · availability varies by browser
          </span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 mt-3">
          <label className="flex flex-col gap-1.5 text-xs font-medium min-w-0">
            Voice
            <DaisySelect
              label="Pronunciation voice"
              value={
                voiceUri === 'auto' || voices.some((voice) => voice.voiceURI === voiceUri)
                  ? voiceUri
                  : 'auto'
              }
              onChange={(value) => {
                setVoiceUri(value);
                storePreference('munnicato-pronunciation-voice', value);
              }}
              options={voiceOptions}
              disabled={!voices.length}
            />
          </label>
          <div className="flex flex-col gap-1.5 text-xs font-medium min-w-0">
            Delivery
            <AnimatedSegmentedControl ariaLabel="Pronunciation delivery" items={DELIVERY_OPTIONS.map(option => ({...option,label:option.label.split(' · ')[0]}))} value={DELIVERY[delivery] ? delivery : 'natural'} onChange={value => { setDelivery(value); storePreference('munnicato-pronunciation-delivery', value); }} itemClassName="btn btn-sm" rounded={false}/>
          </div>
        </div>
        {!voices.length && (
          <p role="status" className="text-xs text-base-content/60 mt-2">
            Google English voices are not available from this browser yet; pronunciation will be
            enabled when one is found.
          </p>
        )}
        {pronunciationError && (
          <p role="alert" className="text-xs text-error mt-2">
            {pronunciationError}
          </p>
        )}
      </div>
      {!connected && (
        <p className="alert text-xs bg-base-200 border border-base-300">
          Sign in to save your daily vocabulary progress. You can still browse and replace cards.
        </p>
      )}
      {error && (
        <p role="alert" className="learning-inline-error text-xs">
          {error}
        </p>
      )}
      <LayoutGroup id="vocabulary-word-selection"><div className="grid md:grid-cols-3 gap-4 vocabulary-stack-grid">
        {words.map((word, index) => {
          const done = isWordPracticed(state.practicedWords, word.word);
          return (
            <div key={index} className="vocabulary-stack" style={{ '--card-index': index }}>
              <article
                key={word.word}
                className={"card vocabulary-stack-card bg-base-100 border border-base-300 p-4 space-y-3" + (focused?.word === word.word ? " is-focused-word" : "")}
              >
                {focused?.word === word.word && <SlidingIndicator active className="vocabulary-moving-outline" rounded={false} radius={12}/>}
                <div className="flex items-center justify-between gap-2">
                  <BookOpen size={17} className="text-primary" aria-hidden="true" />
                  <span
                    className={
                      'badge badge-sm ' + (done ? 'badge-success badge-outline' : 'badge-ghost')
                    }
                  >
                    {done ? 'Practiced' : 'New word'}
                  </span>
                </div>
                <div>
                  <h2 className="text-lg font-semibold">{word.word}</h2>
                  <button type="button" className="btn btn-ghost btn-xs" aria-pressed={focused?.word === word.word} onClick={() => setSelectedWord(word.word)}>Explore word <ArrowRight size={13}/></button>
                  <p className="text-sm text-base-content/75 mt-1">{word.meaning}</p>
                </div>
                <div className="vocabulary-example rounded-lg bg-base-200 p-3 text-sm italic">
                  “{word.example}”
                </div>
                <p className="text-xs text-base-content/70">{word.prompt}</p>
                <div className="flex gap-2 flex-wrap mt-auto">
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    disabled={!voices.length}
                    onClick={() => speak(word.word)}
                    aria-label={'Hear ' + word.word}
                  >
                    <Volume2 size={15} aria-hidden="true" /> Hear
                  </button>
                  {connected && <button
                    type="button"
                    disabled={saving || loading || Boolean(changingWord)}
                    onClick={() => changePractice(word.word, done)}
                    aria-label={(done ? 'Undo practice for ' : 'Mark practiced ') + word.word}
                    className={'btn btn-sm ' + (done ? 'btn-outline' : 'btn-primary')}
                  >
                    <Check size={14} aria-hidden="true" />
                    {changingWord === word.word ? 'Saving…' : done ? 'Undo' : 'Mark practiced'}
                  </button>}
                  {done && (
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() =>
                        updateDeck(nextVocabularyCard(deck, index, state.practicedWords))
                      }
                      aria-label={'Next word after ' + word.word}
                    >
                      Next word <ArrowRight size={14} aria-hidden="true" />
                    </button>
                  )}
                </div>
              </article>
            </div>
          );
        })}
      </div></LayoutGroup>
      {focused && <motion.section key={focused.word} initial={reduced ? false : {opacity:0,y:5}} animate={{opacity:1,y:0}} transition={{duration:reduced ? 0 : .2}} className="vocabulary-focus-panel"><div><span className="premium-kicker">UNDERSTAND · FOCUSED WORD</span><h2>{focused.word}</h2><p>{focused.meaning}</p></div><div><p>“{focused.example}”</p><p>{focused.prompt}</p><div className="flex flex-wrap gap-2"><button className="btn btn-outline btn-sm" disabled={!voices.length} onClick={() => speak(focused.example)}><Volume2 size={15}/> Hear example</button><button className="btn btn-primary btn-sm" onClick={() => onPractice({mode:'free',prompt:focused.prompt || focused.example,label:'Vocabulary · '+focused.word})}><Mic size={15}/> Speak this word</button></div></div></motion.section>}
      <section className="card bg-base-100 border border-base-300 p-4 space-y-3">
        <h2 className="font-semibold text-sm">Apply Your Learning</h2>
        <p className="text-xs text-base-content/65">
          Use at least one visible word in a clear sentence, then speak it aloud.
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
            <Mic size={15} aria-hidden="true" /> Practice in Studio
          </button>
        </div>
      </section>
      <p className="text-[11px] text-base-content/60">
        Replacing cards changes only this browser's daily deck. Previously practiced words remain in
        your learning history; a replacement does not trigger an API request.
      </p>
    </section>
  );
}
