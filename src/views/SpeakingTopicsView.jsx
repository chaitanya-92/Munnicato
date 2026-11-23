import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  Bookmark,
  ChevronDown,
  ChevronUp,
  Clock3,
  Compass,
  Focus,
  Search,
  Shuffle,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import DaisySelect from '../components/DaisySelect.jsx';
import {
  SPEAKING_TOPICS,
  TOPIC_CATEGORIES,
  TOPIC_DIFFICULTIES,
  topicOfTheDay,
  pickRandomTopic,
} from '../config/speakingTopics.js';

const SPRING = { type: 'spring', stiffness: 420, damping: 36, mass: 0.8 };
const NO_MOTION = { duration: 0 };
const ARC_RADIUS = 68;

function readFavorites(userId) {
  try {
    const raw = JSON.parse(localStorage.getItem('munnicato-topic-saved:' + userId) || '[]');
    return Array.isArray(raw) ? raw.filter((id) => typeof id === 'string') : [];
  } catch {
    return [];
  }
}
function wrapIndex(index, length) {
  return ((index % length) + length) % length;
}

/**
 * An original, accessible Motion-built arc browser. The Pro registry component
 * isn't bundled with this project, so this visual uses only our licensed Motion
 * dependency. Pointer drag uses velocity-based snapping; it never asks for an
 * independent data source or auto-advances. Wheel scrolling stays inside the arc.
 */
function ConversationArc({ topics, currentId, onSelect, reduced }) {
  const [offsetY, setOffsetY] = useState(0);
  const drag = useRef(null);
  const captured = useRef(false);
  const suppressClickUntil = useRef(0);
  const lastWheel = useRef(0);
  const arcRef = useRef(null);
  const selected = Math.max(
    0,
    topics.findIndex((topic) => topic.id === currentId),
  );
  const total = topics.length;
  const arcSlots = useMemo(() => {
    if (!total) return [];
    const span = Math.min(total, 7);
    const before = Math.floor(span / 2);
    return Array.from({ length: span }, (_, i) => {
      const delta = i - before;
      return { topic: topics[wrapIndex(selected + delta, total)], delta };
    });
  }, [topics, selected, total]);

  const step = (count) => {
    if (total < 2 || !Number.isFinite(count)) return;
    onSelect(topics[wrapIndex(selected + count, total)]);
  };
  const endDrag = (event) => {
    if (!drag.current) return;
    const difference = event.clientY - drag.current.startY;
    const elapsed = Math.max(24, Date.now() - drag.current.startedAt);
    const velocity = difference / elapsed;
    if (Math.abs(difference) > 10) {
      let steps = Math.round((difference + velocity * 130) / ARC_RADIUS);
      if (!steps) steps = Math.sign(difference);
      // A downward drag pulls previous topics into the selected slot.
      step(-Math.max(-4, Math.min(4, steps)));
      suppressClickUntil.current = Date.now() + 250;
    }
    drag.current = null;
    captured.current = false;
    setOffsetY(0);
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };
  useEffect(() => {
    const element = arcRef.current;
    if (!element || total < 2) return undefined;
    // Native non-passive listener is intentional: React's synthetic wheel
    // handler may be passive, causing scroll and throwing preventDefault
    // warnings when a keyboard-focused user scrolls the arc.
    const handleWheel = (event) => {
      // This is an independent wheel-driven control. While the pointer is
      // over Discovery, consume vertical scrolling even without keyboard focus
      // so the outer workspace never jumps during arc navigation.
      if (Math.abs(event.deltaY) < 2) return;
      event.preventDefault();
      if (Date.now() - lastWheel.current < 230) return;
      lastWheel.current = Date.now();
      const index = wrapIndex(selected + Math.sign(event.deltaY), total);
      onSelect(topics[index]);
    };
    element.addEventListener('wheel', handleWheel, { passive: false });
    return () => element.removeEventListener('wheel', handleWheel);
  }, [topics, total, selected, onSelect]);

  const handleKeys = (event) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
      event.preventDefault();
      step(1);
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
      event.preventDefault();
      step(-1);
    } else if (event.key === 'Home' && total) {
      event.preventDefault();
      onSelect(topics[0]);
    } else if (event.key === 'End' && total) {
      event.preventDefault();
      onSelect(topics[total - 1]);
    }
  };

  return (
    <div className="atlas-arc">
      <div className="atlas-arc-heading">
        <div>
          <span className="atlas-eyebrow">DISCOVERY / 01</span>
          <h2>Find your next thought.</h2>
        </div>
        <span className="atlas-arc-count" aria-label={total + ' matching topics'}>
          {total} topics
        </span>
      </div>
      <div
        ref={arcRef}
        className="atlas-arc-surface"
        role="listbox"
        tabIndex={0}
        aria-label="Conversation arc: drag to explore or use arrow keys"
        aria-activedescendant={total ? 'atlas-arc-' + currentId : undefined}
        onKeyDown={handleKeys}
        onPointerDown={(event) => {
          if (event.button !== 0 || total < 2) return;
          drag.current = { startY: event.clientY, startedAt: Date.now() };
          captured.current = false;
        }}
        onPointerMove={(event) => {
          if (!drag.current) return;
          const delta = event.clientY - drag.current.startY;
          // Capture only after a real drag begins; ordinary topic clicks still
          // reach their buttons and are never swallowed by the listbox.
          if (Math.abs(delta) > 8 && !captured.current) {
            captured.current = true;
            event.currentTarget.setPointerCapture(event.pointerId);
          }
          if (captured.current) setOffsetY(Math.max(-110, Math.min(110, delta)));
        }}
        onPointerUp={endDrag}
        onPointerCancel={() => {
          drag.current = null;
          captured.current = false;
          setOffsetY(0);
        }}
      >
        <span className="atlas-arc-track" aria-hidden="true" />
        <span className="atlas-arc-selection-rule" aria-hidden="true" />
        {arcSlots.map(({ topic, delta }) => {
          const active = delta === 0;
          const distance = Math.abs(delta);
          return (
            <motion.button
              key={topic.id}
              id={'atlas-arc-' + topic.id}
              type="button"
              role="option"
              aria-selected={active}
              className={'atlas-arc-item' + (active ? ' is-active' : '')}
              initial={false}
              animate={{
                x: 12 + distance * distance * 8,
                y: delta * ARC_RADIUS + (reduced ? 0 : offsetY * 0.32),
                scale: 1 - distance * 0.055,
                opacity: Math.max(0.28, 1 - distance * 0.21),
              }}
              transition={reduced ? NO_MOTION : SPRING}
              onClick={() => {
                if (Date.now() > suppressClickUntil.current) onSelect(topic);
              }}
            >
              <span className="atlas-arc-item-title">{topic.title}</span>
              {active && <span className="atlas-arc-current" aria-hidden="true" />}
            </motion.button>
          );
        })}
        {!total && <p className="atlas-arc-empty">No conversations match these filters.</p>}
      </div>
      <div className="atlas-arc-footer">
        <span>Drag to explore · ↑ ↓ to navigate</span>
        <div className="atlas-arc-steppers">
          <button
            type="button"
            aria-label="Previous conversation"
            disabled={total < 2}
            onClick={() => step(-1)}
          >
            <ChevronUp size={17} aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Next conversation"
            disabled={total < 2}
            onClick={() => step(1)}
          >
            <ChevronDown size={17} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}

function SurpriseDeck({ onSurprise, disabled, nonce, reduced }) {
  return (
    <motion.button
      type="button"
      className="atlas-surprise"
      onClick={onSurprise}
      disabled={disabled}
      whileTap={reduced ? undefined : { scale: 0.985 }}
      aria-label="Surprise me with a random conversation"
    >
      <span className="atlas-surprise-visual" aria-hidden="true">
        <motion.span
          animate={{ rotate: nonce % 2 ? -8 : -5, x: nonce % 2 ? -1 : 1 }}
          transition={reduced ? NO_MOTION : SPRING}
        />
        <motion.span
          animate={{ rotate: nonce % 2 ? 6 : 4, x: nonce % 2 ? 2 : -2 }}
          transition={reduced ? NO_MOTION : SPRING}
        />
        <motion.span
          key={nonce}
          initial={reduced ? false : { rotate: -8, y: -7 }}
          animate={{ rotate: 0, y: 0 }}
          transition={reduced ? NO_MOTION : SPRING}
        >
          <Shuffle size={18} />
        </motion.span>
      </span>
      <span className="atlas-surprise-copy">
        <strong>Surprise me</strong>
        <small>Pick another question at random</small>
      </span>
      <ArrowRight size={17} className="atlas-surprise-arrow" aria-hidden="true" />
    </motion.button>
  );
}

function ConversationCanvas({
  current,
  dailyId,
  saved,
  onSaved,
  onPractice,
  onFocus,
  reduced,
  focusOpen,
  focusButtonRef,
}) {
  if (!current) {
    return (
      <div className="atlas-canvas atlas-canvas-empty">
        <Compass size={29} aria-hidden="true" />
        <h2>No conversations found.</h2>
        <p>Change your filters or search to continue exploring.</p>
      </div>
    );
  }
  if (focusOpen) return <div className="atlas-canvas-placeholder" aria-hidden="true" />;
  return (
    <motion.article
      className="atlas-canvas"
      layoutId="atlas-focus-canvas"
      transition={reduced ? NO_MOTION : SPRING}
      aria-label="Selected conversation"
    >
      <div className="atlas-canvas-top">
        <span className="atlas-eyebrow">THE CONVERSATION / 02</span>
        <span className="atlas-canvas-duration">
          <Clock3 size={14} aria-hidden="true" /> 05 MIN
        </span>
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={current.id}
          className="atlas-canvas-body"
          initial={reduced ? false : { opacity: 0, y: 9 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, y: -7 }}
          transition={reduced ? NO_MOTION : { duration: 0.22 }}
        >
          <div className="atlas-canvas-meta">
            <span>{current.category}</span>
            <span className="atlas-meta-dot" aria-hidden="true" />
            <span>{current.difficulty}</span>
            {current.id === dailyId && <span className="atlas-daily-word">Today’s pick</span>}
          </div>
          <h2>{current.title}</h2>
          <p className="atlas-canvas-description">
            Take a position, tell a story, or explore both sides. Your perspective is the starting
            point.
          </p>
        </motion.div>
      </AnimatePresence>
      <div className="atlas-canvas-bottom">
        <div className="atlas-canvas-rule" aria-hidden="true">
          <span />
        </div>
        <p>
          <span>01</span> Think it through <span>02</span> Say it aloud <span>03</span> Reflect
        </p>
        <div className="atlas-canvas-actions">
          <button
            className="btn btn-primary atlas-practice-btn"
            type="button"
            onClick={() => onPractice(current)}
          >
            Start speaking <ArrowRight size={16} aria-hidden="true" />
          </button>
          <button className="atlas-focus-btn" ref={focusButtonRef} type="button" onClick={onFocus}>
            <Focus size={16} aria-hidden="true" /> Focus view
          </button>
          <button
            className={'atlas-bookmark' + (saved ? ' is-saved' : '')}
            type="button"
            aria-label={saved ? 'Remove saved topic' : 'Save topic'}
            aria-pressed={saved}
            onClick={() => onSaved(current.id)}
          >
            <Bookmark size={18} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
          </button>
        </div>
      </div>
    </motion.article>
  );
}

function FocusOverlay({ current, saved, onSaved, onPractice, onClose, reduced, closeRef }) {
  const dialogRef = useRef(null);
  const cardRef = useRef(null);
  useEffect(() => {
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    cardRef.current?.focus();
    const onKey = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
      if (event.key !== 'Tab') return;
      const nodes = Array.from(dialogRef.current?.querySelectorAll('button:not([disabled])') || []);
      if (!nodes.length) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = oldOverflow;
      document.removeEventListener('keydown', onKey);
    };
  }, [onClose]);
  return createPortal(
    <motion.div
      className="atlas-focus-overlay"
      role="presentation"
      initial={reduced ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={reduced ? NO_MOTION : { duration: 0.21 }}
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <motion.div
        ref={dialogRef}
        className="atlas-focus-panel"
        role="dialog"
        aria-modal="true"
        aria-label="Focused conversation"
        layoutId="atlas-focus-canvas"
        transition={reduced ? NO_MOTION : SPRING}
      >
        <div className="atlas-focus-top">
          <span className="atlas-eyebrow">A CONVERSATION WORTH EXPLORING</span>
          <button
            type="button"
            ref={cardRef}
            className="atlas-focus-close"
            onClick={onClose}
            aria-label="Close focus view"
          >
            <X size={19} aria-hidden="true" />
          </button>
        </div>
        <div className="atlas-focus-content">
          <p className="atlas-focus-meta">
            {current.category} / {current.difficulty} / FIVE MINUTES
          </p>
          <h2>{current.title}</h2>
          <p>You don't need a perfect answer. Give yourself room to discover what you think.</p>
        </div>
        <div className="atlas-focus-actions">
          <button className="btn btn-primary" type="button" onClick={() => onPractice(current)}>
            Start a five-minute conversation <ArrowRight size={17} />
          </button>
          <button
            type="button"
            className="atlas-focus-save"
            onClick={() => onSaved(current.id)}
            aria-pressed={saved}
          >
            <Bookmark size={16} fill={saved ? 'currentColor' : 'none'} />{' '}
            {saved ? 'Saved' : 'Save for later'}
          </button>
        </div>
      </motion.div>
    </motion.div>,
    document.body,
  );
}

export default function SpeakingTopicsView({ userId = 'guest', onPractice }) {
  const reduced = useReducedMotion();
  const [category, setCategory] = useState('All');
  const [difficulty, setDifficulty] = useState('All');
  const [savedOnly, setSavedOnly] = useState(false);
  const [search, setSearch] = useState('');
  const daily = useMemo(() => topicOfTheDay(), []);
  const [currentId, setCurrentId] = useState(() => daily.id);
  const [favorites, setFavorites] = useState(() => readFavorites(userId));
  const [focusOpen, setFocusOpen] = useState(false);
  const [deckNonce, setDeckNonce] = useState(0);
  const focusTriggerRef = useRef(null);
  const searchRef = useRef(null);
  const indexRef = useRef(null);
  const currentItemRef = useRef(null);

  useEffect(() => {
    setFavorites(readFavorites(userId));
  }, [userId]);

  const available = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return SPEAKING_TOPICS.filter(
      (topic) =>
        (category === 'All' || topic.category === category) &&
        (difficulty === 'All' || topic.difficulty === difficulty) &&
        (!savedOnly || favorites.includes(topic.id)) &&
        (!query ||
          [topic.title, topic.category, topic.difficulty].some((part) =>
            part.toLocaleLowerCase().includes(query),
          )),
    );
  }, [category, difficulty, savedOnly, favorites, search]);

  const current = available.find((item) => item.id === currentId) || available[0] || null;

  useEffect(() => {
    if (available.length && !available.some((item) => item.id === currentId)) {
      setCurrentId(available[0].id);
    }
  }, [available, currentId]);

  const savedIds = useMemo(() => new Set(favorites), [favorites]);
  const selectTopic = (topic) => {
    setFocusOpen(false);
    setCurrentId(topic.id);
  };
  const toggleSaved = (id) => {
    const next = savedIds.has(id) ? favorites.filter((value) => value !== id) : [...favorites, id];
    setFavorites(next);
    try {
      localStorage.setItem('munnicato-topic-saved:' + userId, JSON.stringify(next));
    } catch {
      // Bookmarks still work for this browser session when storage is blocked.
    }
  };
  const resetFilters = () => {
    setCategory('All');
    setDifficulty('All');
    setSavedOnly(false);
    setSearch('');
  };
  const showDaily = () => {
    resetFilters();
    setCurrentId(daily.id);
  };
  const surprise = () => {
    const random = pickRandomTopic(available, current?.id);
    if (!random) return;
    setDeckNonce((value) => value + 1);
    selectTopic(random);
  };
  const openFocus = () => setFocusOpen(true);
  const closeFocus = useCallback(() => {
    setFocusOpen(false);
    // Focused canvas remounts after the shared-layout morph. Restore keyboard
    // focus to the new trigger, not to the detached old DOM node.
    requestAnimationFrame(() => focusTriggerRef.current?.focus());
  }, []);

  useEffect(() => {
    if (!current || !indexRef.current) return;
    // Limit automatic selection scrolling to the list viewport. Calling
    // scrollIntoView here also scrolls the outer workspace unexpectedly.
    const viewport = indexRef.current;
    const row = currentItemRef.current;
    if (!row) return;
    const top =
      row.getBoundingClientRect().top - viewport.getBoundingClientRect().top + viewport.scrollTop;
    const bottom = top + row.offsetHeight;
    if (top < viewport.scrollTop) {
      viewport.scrollTo({ top, behavior: reduced ? 'instant' : 'smooth' });
    } else if (bottom > viewport.scrollTop + viewport.clientHeight) {
      viewport.scrollTo({
        top: bottom - viewport.clientHeight,
        behavior: reduced ? 'instant' : 'smooth',
      });
    }
  }, [current?.id, reduced]);

  return (
    <LayoutGroup id="munnicato-conversation-atlas">
      <section className="conversation-atlas" aria-label="Speaking topics">
        <header className="atlas-page-header">
          <div>
            <div className="atlas-eyebrow atlas-page-eyebrow">
              <span aria-hidden="true" /> MUNNICATO / SPEAKING PRACTICE
            </div>
            <h1>
              Conversation <em>Atlas.</em>
            </h1>
            <p>Explore ideas worth talking about. Find a question. Make it yours.</p>
          </div>
          <div className="atlas-header-right">
            <button type="button" className="atlas-today-link" onClick={showDaily}>
              <span>TODAY'S QUESTION</span>
              <strong>Explore today’s pick</strong>
              <ArrowRight size={17} aria-hidden="true" />
            </button>
            <span className="atlas-header-stat">
              {SPEAKING_TOPICS.length} QUESTIONS <i aria-hidden="true" /> 5 MIN / SESSION
            </span>
          </div>
        </header>

        <div className="atlas-filterbar">
          <div className="atlas-search">
            <Search size={17} aria-hidden="true" />
            <input
              ref={searchRef}
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search ideas, subjects, or perspectives"
              aria-label="Search speaking topics"
            />
            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  searchRef.current?.focus();
                }}
                aria-label="Clear search"
              >
                <X size={16} aria-hidden="true" />
              </button>
            )}
          </div>
          <div className="atlas-select">
            <DaisySelect
              label="Topic category"
              value={category}
              options={TOPIC_CATEGORIES.map((value) => ({
                value,
                label: value === 'All' ? 'All categories' : value,
              }))}
              onChange={setCategory}
            />
          </div>
          <div className="atlas-select">
            <DaisySelect
              label="Topic difficulty"
              value={difficulty}
              options={TOPIC_DIFFICULTIES.map((value) => ({
                value,
                label: value === 'All' ? 'All levels' : value,
              }))}
              onChange={setDifficulty}
            />
          </div>
          <button
            type="button"
            className={'atlas-saved-filter' + (savedOnly ? ' is-active' : '')}
            aria-pressed={savedOnly}
            onClick={() => setSavedOnly((value) => !value)}
          >
            <Bookmark size={16} fill={savedOnly ? 'currentColor' : 'none'} aria-hidden="true" />
            <span>Saved</span>
            <small>{favorites.length}</small>
          </button>
        </div>

        <div className="atlas-main">
          <div className="atlas-discovery">
            <ConversationArc
              topics={available}
              currentId={current?.id}
              onSelect={selectTopic}
              reduced={reduced}
            />
            <SurpriseDeck
              onSurprise={surprise}
              disabled={available.length < 2}
              nonce={deckNonce}
              reduced={reduced}
            />
          </div>

          <ConversationCanvas
            current={current}
            dailyId={daily.id}
            saved={Boolean(current && savedIds.has(current.id))}
            onSaved={toggleSaved}
            onPractice={onPractice}
            onFocus={openFocus}
            reduced={reduced}
            focusOpen={focusOpen}
            focusButtonRef={focusTriggerRef}
          />

          <aside className="atlas-index" aria-label="Conversation index">
            <div className="atlas-index-heading">
              <div>
                <span className="atlas-eyebrow">THE INDEX / 03</span>
                <h2>All conversations</h2>
              </div>
              <span className="atlas-index-count" aria-live="polite">
                {available.length}
              </span>
            </div>
            <div className="atlas-index-meta">
              <span>
                {search || category !== 'All' || difficulty !== 'All' || savedOnly
                  ? 'Matching conversations'
                  : 'Full collection'}
              </span>
              <span>Select to explore</span>
            </div>
            <div className="atlas-index-scroll" ref={indexRef}>
              {available.length ? (
                <ul className="atlas-index-list">
                  <AnimatePresence initial={false}>
                    {available.map((topic, i) => {
                      const active = current?.id === topic.id;
                      const isSaved = savedIds.has(topic.id);
                      return (
                        <motion.li
                          key={topic.id}
                          ref={active ? currentItemRef : null}
                          className={'atlas-index-row' + (active ? ' is-active' : '')}
                          layout={reduced ? false : 'position'}
                          initial={reduced ? false : { opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={reduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
                          transition={reduced ? NO_MOTION : { duration: 0.18 }}
                        >
                          {active && (
                            <motion.span
                              className="atlas-index-selected"
                              aria-hidden="true"
                              layoutId="atlas-index-highlight"
                              transition={reduced ? NO_MOTION : SPRING}
                            />
                          )}
                          <button
                            type="button"
                            className="atlas-index-select"
                            onClick={() => selectTopic(topic)}
                            aria-current={active ? 'true' : undefined}
                          >
                            <span className="atlas-index-number">
                              {String(SPEAKING_TOPICS.indexOf(topic) + 1).padStart(2, '0')}
                            </span>
                            <span className="atlas-index-label">
                              <strong>{topic.title}</strong>
                              <small>
                                {topic.category} · {topic.difficulty}
                              </small>
                            </span>
                          </button>
                          <button
                            type="button"
                            className={'atlas-index-bookmark' + (isSaved ? ' is-saved' : '')}
                            aria-label={
                              (isSaved ? 'Remove saved topic ' : 'Save topic ') + topic.title
                            }
                            aria-pressed={isSaved}
                            onClick={() => toggleSaved(topic.id)}
                          >
                            <Bookmark
                              size={15}
                              fill={isSaved ? 'currentColor' : 'none'}
                              aria-hidden="true"
                            />
                          </button>
                        </motion.li>
                      );
                    })}
                  </AnimatePresence>
                </ul>
              ) : (
                <div className="atlas-index-empty">
                  <SlidersHorizontal size={20} aria-hidden="true" />
                  <p>No topics match your search or filters.</p>
                  <button type="button" onClick={resetFilters}>
                    Reset filters <ArrowRight size={14} />
                  </button>
                </div>
              )}
            </div>
            <footer className="atlas-index-footer">
              <span>Every topic is an open-ended conversation.</span>
              <button type="button" onClick={resetFilters}>
                Clear filters
              </button>
            </footer>
          </aside>
        </div>
        {focusOpen && current && (
          <FocusOverlay
            current={current}
            saved={savedIds.has(current.id)}
            onSaved={toggleSaved}
            onPractice={onPractice}
            onClose={closeFocus}
            reduced={reduced}
          />
        )}
      </section>
    </LayoutGroup>
  );
}
