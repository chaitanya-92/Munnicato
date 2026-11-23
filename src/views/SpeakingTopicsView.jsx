import React, { useEffect, useMemo, useRef, useState } from 'react';
import DaisySelect from '../components/DaisySelect.jsx';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Bookmark,
  Clock3,
  Lightbulb,
  Mic,
  RefreshCw,
  Shuffle,
  Video,
} from 'lucide-react';
import {
  SPEAKING_TOPICS,
  TOPIC_CATEGORIES,
  TOPIC_DIFFICULTIES,
  topicOfTheDay,
  pickRandomTopic,
} from '../config/speakingTopics.js';

function readFavorites(userId) {
  try {
    const value = JSON.parse(
      window.localStorage.getItem('munnicato-topic-saved:' + userId) || '[]',
    );
    return Array.isArray(value) ? value.filter((id) => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

export default function SpeakingTopicsView({ userId = 'guest', onPractice }) {
  const [category, setCategory] = useState('All');
  const [difficulty, setDifficulty] = useState('All');
  const [savedOnly, setSavedOnly] = useState(false);
  const [currentId, setCurrentId] = useState(() => topicOfTheDay().id);
  const [favorites, setFavorites] = useState(() => readFavorites(userId));
  const carouselRef = useRef(null);
  const [carouselPosition, setCarouselPosition] = useState({ index: 0, prev: false, next: true });

  React.useEffect(() => {
    setFavorites(readFavorites(userId));
  }, [userId]);

  const available = useMemo(
    () =>
      SPEAKING_TOPICS.filter(
        (topic) =>
          (category === 'All' || topic.category === category) &&
          (difficulty === 'All' || topic.difficulty === difficulty) &&
          (!savedOnly || favorites.includes(topic.id)),
      ),
    [category, difficulty, savedOnly, favorites],
  );
  // DaisyUI's carousel provides CSS snap points; these buttons scroll its
  // own track rather than navigating or fetching another page.
  useEffect(() => {
    const el = carouselRef.current;
    if (!el) return undefined;
    el.scrollLeft = 0;
    const update = () => {
      const first = el.querySelector('.topics-carousel-item');
      const stride = first ? first.getBoundingClientRect().width + 12 : el.clientWidth;
      setCarouselPosition({
        index: Math.min(
          Math.max(0, Math.round(el.scrollLeft / Math.max(1, stride))),
          Math.max(0, available.length - 1),
        ),
        prev: el.scrollLeft > 3,
        next: el.scrollLeft + el.clientWidth < el.scrollWidth - 3,
      });
    };
    const frame = requestAnimationFrame(update);
    el.addEventListener('scroll', update, { passive: true });
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(update) : null;
    observer?.observe(el);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener('scroll', update);
      observer?.disconnect();
    };
  }, [available]);

  const scrollCarousel = (direction) => {
    const track = carouselRef.current;
    if (!track) return;
    const item = track.querySelector('.topics-carousel-item');
    const delta = (item?.getBoundingClientRect().width || track.clientWidth) + 12;
    track.scrollBy({
      left: direction * delta,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'instant'
        : 'smooth',
    });
  };

  const current = available.find((topic) => topic.id === currentId) || available[0];
  const daily = topicOfTheDay();
  const toggleSaved = (id) => {
    const next = favorites.includes(id)
      ? favorites.filter((value) => value !== id)
      : [...favorites, id];
    setFavorites(next);
    try {
      window.localStorage.setItem('munnicato-topic-saved:' + userId, JSON.stringify(next));
    } catch {
      // Bookmarking stays usable for this session if local browser storage is unavailable.
    }
  };
  const surprise = () => {
    const next = pickRandomTopic(available, current?.id);
    if (next) setCurrentId(next.id);
  };

  return (
    <section
      className="speaking-topics-page max-w-6xl mx-auto pt-5 pb-8 space-y-4"
      aria-label="Speaking topics"
    >
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">Speaking Topics</h1>
          <p className="text-xs mt-1 text-base-content/60">
            Don't know what to talk about? Pick a subject and speak freely for five minutes.
          </p>
        </div>
        <span className="badge badge-primary badge-outline gap-1.5">
          <Clock3 size={13} /> 5-minute talks
        </span>
      </header>

      <article className="topics-daily-panel ui-reveal">
        <div className="flex items-start gap-3 min-w-0">
          <span className="topics-daily-symbol">
            <Lightbulb size={20} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-bold uppercase tracking-widest text-primary">
              Topic of the day
            </p>
            <h2 className="font-semibold text-base mt-1">{daily.title}</h2>
            <p className="text-xs text-base-content/60 mt-1">
              {daily.category} · {daily.difficulty} · New every day
            </p>
          </div>
        </div>
        <button type="button" className="btn btn-outline btn-sm" onClick={() => onPractice(daily)}>
          Speak on this topic <ArrowRight size={14} />
        </button>
      </article>

      <div className="card bg-base-100 border border-base-300 p-4 sm:p-5 gap-4">
        <div className="flex flex-wrap justify-between items-center gap-3">
          <div>
            <h2 className="font-semibold text-base">Find your next topic</h2>
            <p className="text-xs text-base-content/55 mt-1">
              These are discussion subjects, not scripts or coaching instructions.
            </p>
          </div>
          <span className="text-xs text-base-content/60">{available.length} topics</span>
        </div>
        <div className="grid sm:grid-cols-3 gap-3">
          <div className="text-xs flex flex-col gap-1.5">
            <span className="font-medium text-base-content/70">Category</span>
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
          <div className="text-xs flex flex-col gap-1.5">
            <span className="font-medium text-base-content/70">Difficulty</span>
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
          <div className="flex items-end">
            <button
              type="button"
              className={'btn btn-sm w-full ' + (savedOnly ? 'btn-primary' : 'btn-outline')}
              aria-pressed={savedOnly}
              onClick={() => setSavedOnly((value) => !value)}
            >
              <Bookmark size={15} /> {savedOnly ? 'Showing saved topics' : 'Show saved topics'}
            </button>
          </div>
        </div>
        {current ? (
          <div className="topics-featured-card ui-reveal" key={current.id}>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="badge badge-primary badge-outline">{current.category}</span>
              <span className="badge badge-ghost">{current.difficulty}</span>
              <span className="ml-auto text-xs text-base-content/60 inline-flex items-center gap-1">
                <Clock3 size={13} /> 5 min
              </span>
            </div>
            <div>
              <p className="text-xs text-primary font-semibold tracking-wide uppercase">
                Your speaking topic
              </p>
              <h3 className="text-xl sm:text-2xl font-bold mt-2 leading-snug">{current.title}</h3>
              <p className="text-sm text-base-content/65 mt-2">
                Share your thoughts in your own words. There is no required answer or fixed
                structure.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 items-center">
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => onPractice(current)}
              >
                <Video size={15} /> Start a 5-minute talk <ArrowRight size={14} />
              </button>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={surprise}
                disabled={available.length < 2}
              >
                <Shuffle size={15} /> Surprise me
              </button>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => toggleSaved(current.id)}
                aria-pressed={favorites.includes(current.id)}
              >
                <Bookmark
                  size={15}
                  fill={favorites.includes(current.id) ? 'currentColor' : 'none'}
                />
                {favorites.includes(current.id) ? 'Saved' : 'Save topic'}
              </button>
            </div>
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-base-300 p-8 text-center space-y-3">
            <p className="text-sm text-base-content/70">No topics match these filters.</p>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => {
                setSavedOnly(false);
                setCategory('All');
                setDifficulty('All');
              }}
            >
              <RefreshCw size={14} /> Reset filters
            </button>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="font-semibold text-sm">Browse more ideas</h2>
          <p className="text-xs text-base-content/65 mt-0.5">
            Scroll or use the arrows to explore all matching speaking topics.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-base-content/65">
            {available.length ? carouselPosition.index + 1 : 0} / {available.length}
          </span>
          <button
            type="button"
            className="btn btn-outline btn-square btn-sm"
            aria-label="Previous speaking topics"
            disabled={!carouselPosition.prev}
            onClick={() => scrollCarousel(-1)}
          >
            <ChevronLeft size={17} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="btn btn-outline btn-square btn-sm"
            aria-label="Next speaking topics"
            disabled={!carouselPosition.next}
            onClick={() => scrollCarousel(1)}
          >
            <ChevronRight size={17} aria-hidden="true" />
          </button>
          <span className="text-xs text-base-content/60 ml-1">{favorites.length} saved</span>
        </div>
      </div>
      <div
        ref={carouselRef}
        role="region"
        aria-roledescription="carousel"
        aria-label="Browse more speaking ideas"
        className="carousel carousel-center topics-idea-carousel w-full gap-3"
        tabIndex={0}
      >
        {available.map((topic) => (
          <div key={topic.id} className="carousel-item topics-carousel-item">
            <article
              className={
                'topics-browse-card card w-full ' + (current?.id === topic.id ? 'is-selected' : '')
              }
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-[11px] text-primary font-semibold">
                  {topic.category} · {topic.difficulty}
                </span>
                <button
                  type="button"
                  className="btn btn-ghost btn-xs btn-square shrink-0 tooltip tooltip-left"
                  data-tip={favorites.includes(topic.id) ? 'Remove saved topic' : 'Save for later'}
                  aria-label={
                    (favorites.includes(topic.id) ? 'Remove saved topic ' : 'Save topic ') +
                    topic.title
                  }
                  aria-pressed={favorites.includes(topic.id)}
                  onClick={() => toggleSaved(topic.id)}
                >
                  <Bookmark
                    size={15}
                    fill={favorites.includes(topic.id) ? 'currentColor' : 'none'}
                  />
                </button>
              </div>
              <h3 className="font-semibold text-sm leading-6 flex-1">{topic.title}</h3>
              <div className="flex flex-wrap gap-2 mt-auto">
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setCurrentId(topic.id)}
                >
                  Select topic
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => onPractice(topic)}
                >
                  <Mic size={14} /> Talk now
                </button>
              </div>
            </article>
          </div>
        ))}
      </div>
      {available.length === 0 && (
        <p className="text-xs text-base-content/65 text-center">No ideas match these filters.</p>
      )}
    </section>
  );
}
