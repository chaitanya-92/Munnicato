import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  BellOff,
  BookOpen,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  Clock3,
  MessageCircleQuestion,
  Quote,
  Settings2,
  X,
} from 'lucide-react';
import usePageVisibility from '../hooks/usePageVisibility.js';
import { activeLearningCards, LEARNING_CARDS } from '../config/learningNudges.js';

const ICONS = { words: BookOpen, phrases: Quote, questions: MessageCircleQuestion };
const SPRING = { type: 'spring', stiffness: 420, damping: 36, mass: 0.8 };
const RECENT_LIMIT = 7;
const MUTE_MS = 15 * 60 * 1000;

/**
 * Persistent companion presentation for the existing scheduler. The native
 * notification/recording systems are unchanged; this component only chooses
 * which of the existing content cards to display.
 */
export default function LearningNudgeOverlay({
  settings,
  paused = false,
  previewVersion = 0,
  previewSettings = null,
  onDisable,
  onOpenSettings,
  onOpenLearning,
}) {
  const reduced = useReducedMotion();
  const pageVisible = usePageVisibility();
  const [history, setHistory] = useState([]);
  const [selected, setSelected] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [tickerVisible, setTickerVisible] = useState(false);
  const [unread, setUnread] = useState(false);
  const [muteUntil, setMuteUntil] = useState(0);
  const [remaining, setRemaining] = useState(0);
  const [held, setHeld] = useState(false);
  const [previewing, setPreviewing] = useState(false);
  const deckRef = useRef([]);
  const lastIdRef = useRef('');
  const lastPreviewRef = useRef(0);
  const enabledWasRef = useRef(settings.enabled);
  const inputPaused = useRef(false);
  const pointerHeldRef = useRef(false);
  const focusHeldRef = useRef(false);
  const expandedFromUserRef = useRef(false);
  const collapseControlRef = useRef(null);
  const openControlRef = useRef(null);
  const restoreOpenFocusRef = useRef(false);
  const presentation =
    previewing && previewSettings ? previewSettings.presentation : settings.presentation;
  const displaySeconds =
    previewing && previewSettings ? previewSettings.displaySeconds : settings.displaySeconds;
  const eligible = useMemo(
    () => activeLearningCards(settings),
    [settings.words, settings.phrases, settings.questions],
  );
  const active = history[selected] || history[0] || null;
  const isTicker = presentation === 'ticker';
  const visible = (settings.enabled || previewing) && !paused;
  const cardTimer = Math.max(1, displaySeconds) * 1000;
  const isMuted = muteUntil > Date.now();

  const selectNext = useCallback(
    (usePreview = false) => {
      const pool = usePreview && previewSettings ? activeLearningCards(previewSettings) : eligible;
      const fallback = usePreview ? LEARNING_CARDS.filter((card) => card.kind === 'words') : [];
      const options = pool.length ? pool : fallback;
      if (!options.length) return;
      const validIds = new Set(options.map((item) => item.id));
      deckRef.current = deckRef.current.filter((id) => validIds.has(id));
      if (!deckRef.current.length) {
        const deck = options.map((item) => item.id);
        for (let i = deck.length - 1; i > 0; i--) {
          const swap = Math.floor(Math.random() * (i + 1));
          [deck[i], deck[swap]] = [deck[swap], deck[i]];
        }
        if (deck.length > 1 && deck[0] === lastIdRef.current) {
          [deck[0], deck[1]] = [deck[1], deck[0]];
        }
        deckRef.current = deck;
      }
      const id = deckRef.current.shift();
      const card = options.find((item) => item.id === id);
      if (!card) return;
      lastIdRef.current = id;
      setHistory((old) => [card, ...old.filter((item) => item.id !== id)].slice(0, RECENT_LIMIT));
      setSelected(0);
      setUnread(true);
      setPreviewing(usePreview);
      setRemaining(
        (usePreview && previewSettings ? previewSettings.displaySeconds : settings.displaySeconds) *
          1000,
      );
      if (usePreview) {
        setExpanded(true);
        setTickerVisible(true);
        setUnread(false);
      } else if (isTicker) {
        // Bottom ticker is the deliberately transient alternative to the capsule.
        setTickerVisible(true);
        setExpanded(true);
      }
      // In capsule mode the user decides when content opens. No focus stealing.
    },
    [eligible, previewSettings, settings.displaySeconds, isTicker],
  );

  // Keep one scheduler for the entire workspace. While paused or temporarily
  // muted, no reminder is consumed from the shuffled deck or duplicated.
  useEffect(() => {
    if (!settings.enabled || paused || !pageVisible) return undefined;
    const offer = () => {
      if (document.hidden || inputPaused.current || Date.now() < muteUntil) return;
      selectNext();
    };
    const first = window.setTimeout(offer, 4000);
    const ticker = window.setInterval(offer, settings.intervalSeconds * 1000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(ticker);
    };
  }, [settings.enabled, settings.intervalSeconds, paused, muteUntil, selectNext, pageVisible]);

  // Settings preview is intentional and expands immediately, even with reminders off.
  useEffect(() => {
    if (previewVersion <= 0 || previewVersion === lastPreviewRef.current || paused) return;
    lastPreviewRef.current = previewVersion;
    selectNext(true);
  }, [previewVersion, paused, selectNext]);

  // A deliberate sample preview works even while recurring reminders are off.
  // But if reminders transition from enabled to disabled (including Turn off),
  // discard the active preview and history immediately.
  useEffect(() => {
    const wasEnabled = enabledWasRef.current;
    enabledWasRef.current = settings.enabled;
    if (wasEnabled && !settings.enabled) {
      setPreviewing(false);
      setExpanded(false);
      setTickerVisible(false);
      setHistory([]);
      setUnread(false);
    }
  }, [settings.enabled]);

  // A display-duration countdown is meaningful only while expanded, never
  // destroys history, and pauses during hover, keyboard focus or background tabs.
  useEffect(() => {
    if (!expanded || held || paused || !pageVisible) return undefined;
    let previous = performance.now();
    const tick = () => {
      const now = performance.now();
      const elapsed = Math.min(250, now - previous);
      previous = now;
      if (document.hidden) return;
      setRemaining((old) => Math.max(0, old - elapsed));
    };
    // Four updates/sec is enough for a smooth progress indicator and avoids
    // redrawing the global companion ten times per second during practice.
    const timer = window.setInterval(tick, 250);
    return () => window.clearInterval(timer);
  }, [expanded, held, paused, pageVisible]);

  useEffect(() => {
    if (remaining > 0 || !expanded || held) return;
    if (isTicker) setTickerVisible(false);
    setExpanded(false);
    setPreviewing(false);
  }, [remaining, expanded, held, isTicker]);

  const show = () => {
    if (!active) return;
    expandedFromUserRef.current = true;
    setSelected(0);
    setExpanded(true);
    setTickerVisible(true);
    setUnread(false);
    setRemaining(cardTimer);
  };
  const collapse = () => {
    if (expandedFromUserRef.current) restoreOpenFocusRef.current = true;
    expandedFromUserRef.current = false;
    setExpanded(false);
    if (previewing) setPreviewing(false);
    if (isTicker) setTickerVisible(false);
  };
  const dismiss = () => {
    setHistory((old) => old.filter((item) => item.id !== active?.id));
    setSelected(0);
    setRemaining(cardTimer);
    if (history.length <= 1) collapse();
  };
  const browse = (delta) => {
    setSelected((index) => Math.max(0, Math.min(history.length - 1, index + delta)));
    setRemaining(cardTimer);
    setUnread(false);
  };
  const temporaryMute = () => {
    if (muteUntil > Date.now()) {
      setMuteUntil(0);
      return;
    }
    setMuteUntil(Date.now() + MUTE_MS);
    collapse();
  };
  const navigateFromCompanion = (target) => {
    setExpanded(false);
    setPreviewing(false);
    expandedFromUserRef.current = false;
    if (isTicker) setTickerVisible(false);
    if (target === 'settings') onOpenSettings();
    else onOpenLearning(target);
  };

  useEffect(() => {
    if (!expanded) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') collapse();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [expanded, isTicker]);

  // Only user-triggered expansion may move keyboard focus; automatic
  // reminders and Settings previews never do.
  useEffect(() => {
    if (expanded && expandedFromUserRef.current) {
      requestAnimationFrame(() => collapseControlRef.current?.focus());
    } else if (!expanded && restoreOpenFocusRef.current) {
      restoreOpenFocusRef.current = false;
      requestAnimationFrame(() => openControlRef.current?.focus());
    }
  }, [expanded]);

  if (!visible || !active || (isTicker && !tickerVisible)) return null;
  const Icon = ICONS[active.kind] || BookOpen;
  const learnPage = active.kind === 'questions' ? 'questions' : 'vocabulary';
  const interaction = (kind, next) => {
    if (kind === 'pointer') pointerHeldRef.current = next;
    else focusHeldRef.current = next;
    const nowHeld = pointerHeldRef.current || focusHeldRef.current;
    inputPaused.current = nowHeld;
    setHeld(nowHeld);
  };
  const onFocusIn = () => interaction('focus', true);
  const onFocusOut = (event) => {
    if (!event.currentTarget.contains(event.relatedTarget)) interaction('focus', false);
  };

  return (
    <LayoutGroup id="learning-companion">
      <motion.aside
        layout={!reduced}
        className={
          'learning-nudge-overlay learning-companion' +
          (isTicker ? ' is-ticker' : ' is-card') +
          (expanded ? ' is-expanded' : ' is-collapsed')
        }
        aria-label="Learning Companion"
        aria-live="off"
        initial={reduced ? false : { opacity: 0, y: 15, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={reduced ? { duration: 0 } : SPRING}
        onMouseEnter={() => interaction('pointer', true)}
        onMouseLeave={() => interaction('pointer', false)}
        onFocusCapture={onFocusIn}
        onBlurCapture={onFocusOut}
      >
        {!expanded && !isTicker ? (
          <div className="learning-companion-compact">
            <span role="status" aria-live="polite" className="sr-only">
              {unread ? 'A new learning suggestion is ready.' : ''}
            </span>
            <button
              type="button"
              className="learning-companion-open"
              ref={openControlRef}
              aria-label="Open Learning Companion"
              aria-expanded="false"
              onClick={show}
            >
              <span className="learning-companion-mark">
                <BookOpen size={17} aria-hidden="true" />
              </span>
              <span className="learning-companion-compact-label">
                <strong>Learning Companion</strong>
                <small>
                  {isMuted
                    ? 'Reminders muted · tap to review'
                    : unread
                      ? 'New suggestion ready'
                      : 'Your practice companion'}
                </small>
              </span>
              {unread && (
                <span className="learning-companion-indicator" aria-label="New suggestion" />
              )}
              <ChevronUp size={15} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="learning-companion-compact-close"
              title={isMuted ? 'Resume reminders' : 'Mute for 15 minutes'}
              aria-label={
                isMuted
                  ? 'Resume Learning Companion reminders'
                  : 'Mute Learning Companion for 15 minutes'
              }
              onClick={temporaryMute}
            >
              <BellOff size={15} aria-hidden="true" />
            </button>
          </div>
        ) : (
          <motion.div
            key="expanded"
            className="learning-companion-detail"
            drag={isTicker || reduced ? false : 'x'}
            dragDirectionLock
            dragElastic={0.13}
            dragConstraints={{ left: 0, right: 0 }}
            onDragEnd={(_, info) => {
              if (Math.abs(info.offset.x) > 95 || Math.abs(info.velocity.x) > 650) dismiss();
            }}
          >
            <div className="learning-companion-top">
              <div className="learning-companion-heading">
                <span className="learning-companion-mark">
                  <Icon size={17} aria-hidden="true" />
                </span>
                <div>
                  <strong>Learning Companion</strong>
                  <small>{active.type}</small>
                </div>
              </div>
              <div className="learning-companion-top-actions">
                {!isTicker && (
                  <button
                    type="button"
                    ref={collapseControlRef}
                    title="Collapse"
                    aria-label="Collapse Learning Companion"
                    onClick={collapse}
                  >
                    <ChevronDown size={17} />
                  </button>
                )}
                <button
                  type="button"
                  title="Dismiss suggestion"
                  aria-label="Dismiss learning pop-up"
                  onClick={dismiss}
                >
                  <X size={17} />
                </button>
              </div>
            </div>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={active.id}
                className="learning-companion-content learning-nudge-copy"
                initial={reduced ? false : { opacity: 0, y: 7 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
                transition={{ duration: reduced ? 0 : 0.19 }}
              >
                <div className="learning-nudge-type">
                  {active.kind === 'words'
                    ? 'VOCABULARY'
                    : active.kind === 'phrases'
                      ? 'USEFUL PHRASE'
                      : 'BETTER QUESTION'}
                </div>
                <h3 className="learning-nudge-word">{active.title}</h3>
                <p className="learning-nudge-meaning">{active.meaning}</p>
                <p className="learning-nudge-example">“{active.example}”</p>
              </motion.div>
            </AnimatePresence>
            <div className="learning-companion-actions">
              <button
                type="button"
                className="learning-companion-primary"
                onClick={() => navigateFromCompanion(learnPage)}
              >
                Practice this <ArrowRight size={15} aria-hidden="true" />
              </button>
              <div className="learning-companion-history">
                <button
                  type="button"
                  aria-label="Previous learning suggestion"
                  disabled={selected >= history.length - 1}
                  onClick={() => browse(1)}
                >
                  <ChevronLeft size={16} />
                </button>
                <span aria-label={'Suggestion ' + (selected + 1) + ' of ' + history.length}>
                  {selected + 1}/{history.length}
                </span>
                <button
                  type="button"
                  aria-label="Next learning suggestion"
                  disabled={selected === 0}
                  onClick={() => browse(-1)}
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
            <div className="learning-companion-secondary">
              <button
                type="button"
                className="learning-nudge-link"
                onClick={() => navigateFromCompanion('settings')}
              >
                <Settings2 size={14} /> Settings
              </button>
              <button type="button" className="learning-nudge-link" onClick={temporaryMute}>
                <Clock3 size={14} /> {isMuted ? 'Resume reminders' : 'Mute 15 min'}
              </button>
              <button type="button" className="learning-nudge-link is-stop" onClick={onDisable}>
                <BellOff size={14} /> Turn off
              </button>
            </div>
            <div
              className="learning-companion-progress"
              role="progressbar"
              aria-label="Learning suggestion time remaining"
              aria-valuemin={0}
              aria-valuemax={cardTimer}
              aria-valuenow={Math.round(remaining)}
            >
              <span
                style={{
                  transform: 'scaleX(' + Math.max(0, Math.min(1, remaining / cardTimer)) + ')',
                }}
              />
            </div>
          </motion.div>
        )}
      </motion.aside>
    </LayoutGroup>
  );
}
