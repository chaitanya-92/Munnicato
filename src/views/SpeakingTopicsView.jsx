import SearchField from '../components/ui/SearchField.jsx';
import '../styles/conversation-atlas.css';
import '../styles/atlas-viewport-scrollbars.css';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { LayoutGroup, useReducedMotion } from 'motion/react';
import { ArrowRight, Bookmark, Search, SlidersHorizontal, X } from 'lucide-react';
import DaisySelect from '../components/DaisySelect.jsx';
import {
  SPEAKING_TOPICS,
  TOPIC_CATEGORIES,
  TOPIC_DIFFICULTIES,
  topicOfTheDay,
  pickRandomTopic,
  topicIndexPage,
  TOPIC_PAGE_SIZE,
} from '../config/speakingTopics.js';
import { readFavorites } from '../features/speaking-topics/atlasUtils.js';
import ConversationArc from '../features/speaking-topics/ConversationArc.jsx';
import SurpriseDeck from '../features/speaking-topics/SurpriseDeck.jsx';
import ConversationCanvas from '../features/speaking-topics/ConversationCanvas.jsx';
import FocusOverlay from '../features/speaking-topics/FocusOverlay.jsx';
import TopicIndexRow from '../features/speaking-topics/TopicIndexRow.jsx';

const TOPIC_ORDINAL = new Map(SPEAKING_TOPICS.map((topic, index) => [topic.id, index + 1]));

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
  const {page:indexPage,pageCount,rows:indexRows}=useMemo(()=>topicIndexPage(available,current?.id),[available,current?.id]);

  useEffect(() => {
    if (available.length && !available.some((item) => item.id === currentId)) {
      setCurrentId(available[0].id);
    }
  }, [available, currentId]);

  const savedIds = useMemo(() => new Set(favorites), [favorites]);
  const selectTopic = useCallback((topic) => {
    setFocusOpen(false);
    setCurrentId(topic.id);
  }, []);
  const goToIndexPage=next=>{const topic=available[next*TOPIC_PAGE_SIZE];if(topic)selectTopic(topic);};
  const favoritesRef = useRef(favorites);
  favoritesRef.current = favorites;
  const toggleSaved = useCallback(
    (id) => {
      const previous = favoritesRef.current;
      const next = previous.includes(id)
        ? previous.filter((value) => value !== id)
        : [...previous, id];
      favoritesRef.current = next;
      setFavorites(next);
      try {
        localStorage.setItem('munnicato-topic-saved:' + userId, JSON.stringify(next));
      } catch {
        // Bookmarks still work for this browser session when storage is blocked.
      }
    },
    [userId],
  );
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
  const openFocus = useCallback(() => setFocusOpen(true), []);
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
          <SearchField ref={searchRef} className="atlas-search" iconSize={17} label="Search speaking topics" placeholder="Search ideas, subjects, or perspectives" value={search} onChange={setSearch}/>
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
                  {indexRows.map((topic) => (
                    <TopicIndexRow
                      key={topic.id}
                      ref={current?.id === topic.id ? currentItemRef : null}
                      topic={topic}
                      ordinal={TOPIC_ORDINAL.get(topic.id)}
                      active={current?.id === topic.id}
                      saved={savedIds.has(topic.id)}
                      onSelect={selectTopic}
                      onSaved={toggleSaved}
                      reduced={reduced}
                    />
                  ))}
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
            {pageCount>1&&<div className="atlas-index-pagination" aria-label="Topic index pagination"><button type="button" className="btn btn-outline btn-xs" disabled={indexPage===0} onClick={()=>goToIndexPage(indexPage-1)}>Previous</button><span aria-live="polite">{indexPage+1} / {pageCount}</span><button type="button" className="btn btn-outline btn-xs" disabled={indexPage+1>=pageCount} onClick={()=>goToIndexPage(indexPage+1)}>Next</button></div>}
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
