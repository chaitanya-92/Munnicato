import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BellOff,
  BookOpen,
  Lightbulb,
  MessageCircleQuestion,
  Settings2,
  Sparkles,
  X,
} from 'lucide-react';
import { activeLearningCards, LEARNING_CARDS } from '../config/learningNudges.js';

const ICONS = { words: BookOpen, phrases: Sparkles, questions: MessageCircleQuestion };

export default function LearningNudgeOverlay({
  settings,
  paused = false,
  previewVersion = 0,
  previewSettings = null,
  onDisable,
  onOpenSettings,
  onOpenLearning,
}) {
  const [card, setCard] = useState(null);
  const [previewing, setPreviewing] = useState(false);
  const lastId = useRef('');
  const unseenIds = useRef([]);
  const pauseRef = useRef(false);
  const eligible = useMemo(
    () => activeLearningCards(settings),
    [settings.words, settings.phrases, settings.questions],
  );

  const nextCard = useCallback(
    (allowFallback = false, usePreview = false) => {
      const chosen = usePreview && previewSettings
        ? activeLearningCards(previewSettings)
        : eligible;
      const available = chosen.length
        ? chosen
        : allowFallback
          ? LEARNING_CARDS.filter((item) => item.kind === 'words')
          : [];
      if (!available.length) return;
      const validIds = new Set(available.map((item) => item.id));
      unseenIds.current = unseenIds.current.filter((id) => validIds.has(id));
      // Shuffle a complete deck of enabled cards before allowing repeats.
      // When refilling, do not show the last card twice in succession.
      if (!unseenIds.current.length) {
        const shuffled = available.map((item) => item.id);
        for (let index = shuffled.length - 1; index > 0; index -= 1) {
          const swap = Math.floor(Math.random() * (index + 1));
          [shuffled[index], shuffled[swap]] = [shuffled[swap], shuffled[index]];
        }
        if (shuffled.length > 1 && shuffled[0] === lastId.current) {
          [shuffled[0], shuffled[1]] = [shuffled[1], shuffled[0]];
        }
        unseenIds.current = shuffled;
      }
      const nextId = unseenIds.current.shift();
      const next = available.find((item) => item.id === nextId);
      if (!next) return;
      lastId.current = next.id;
      setPreviewing(usePreview);
      setCard(next);
    },
    [eligible, previewSettings],
  );

  useEffect(() => {
    if (!settings.enabled || paused) {
      setCard(null);
      return undefined;
    }
    const showCard = () => {
      if (!document.hidden && !pauseRef.current) nextCard();
    };
    const first = window.setTimeout(showCard, 4000);
    const interval = window.setInterval(showCard, settings.intervalSeconds * 1000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(interval);
    };
  }, [settings.enabled, settings.intervalSeconds, paused, nextCard]);

  useEffect(() => {
    if (previewVersion > 0 && !paused) nextCard(true, true);
  }, [previewVersion]);

  useEffect(() => {
    if (!card) return undefined;
    const seconds = previewing && previewSettings ? previewSettings.displaySeconds : settings.displaySeconds;
    const timer = window.setTimeout(() => setCard(null), seconds * 1000);
    return () => window.clearTimeout(timer);
  }, [card, settings.displaySeconds, previewing, previewSettings]);

  useEffect(() => {
    const clearHidden = () => {
      if (document.hidden) setCard(null);
    };
    document.addEventListener('visibilitychange', clearHidden);
    return () => document.removeEventListener('visibilitychange', clearHidden);
  }, []);

  if (!card || paused) return null;
  const displayed = previewing && previewSettings ? previewSettings : settings;
  const Icon = ICONS[card.kind] || Lightbulb;
  const learnPage = card.kind === 'questions' ? 'questions' : 'vocabulary';
  return (
    <aside
      className={
        'learning-nudge-overlay ' + (displayed.presentation === 'ticker' ? 'is-ticker' : 'is-card')
      }
      aria-label={'Learning reminder: ' + card.type}
      aria-live="off"
      onMouseEnter={() => {
        pauseRef.current = true;
      }}
      onMouseLeave={() => {
        pauseRef.current = false;
      }}
    >
      <div className="learning-nudge-accent" aria-hidden="true" />
      <div className="learning-nudge-main">
        <span className="learning-nudge-symbol">
          <Icon size={19} />
        </span>
        <div className="learning-nudge-copy">
          <p className="learning-nudge-type">
            {card.type} <span>· Try using this today</span>
          </p>
          <h3 className="learning-nudge-word">{card.title}</h3>
          <p className="learning-nudge-meaning">{card.meaning}</p>
          <p className="learning-nudge-example">“{card.example}”</p>
        </div>
        <button
          type="button"
          className="learning-nudge-close"
          aria-label="Dismiss learning pop-up"
          onClick={() => setCard(null)}
          title="Dismiss"
        >
          <X size={17} />
        </button>
      </div>
      <div className="learning-nudge-actions">
        <button
          type="button"
          onClick={() => onOpenLearning(learnPage)}
          className="learning-nudge-link"
        >
          Learn more <ArrowRight size={13} />
        </button>
        <button
          type="button"
          onClick={onOpenSettings}
          className="learning-nudge-link"
          title="Change how often these appear"
        >
          <Settings2 size={13} /> Settings
        </button>
        <button type="button" onClick={onDisable} className="learning-nudge-link is-stop">
          <BellOff size={13} /> Turn off
        </button>
      </div>
      <div
        key={card.id + displayed.displaySeconds}
        className="learning-nudge-timeline"
        style={{ animationDuration: displayed.displaySeconds + 's' }}
        aria-hidden="true"
      />
    </aside>
  );
}
