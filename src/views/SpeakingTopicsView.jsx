import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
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

      <article className="topics-daily-panel">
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
          <label className="text-xs flex flex-col gap-1.5">
            <span className="font-medium text-base-content/70">Category</span>
            <select
              className="select select-bordered w-full"
              aria-label="Topic category"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            >
              {TOPIC_CATEGORIES.map((value) => (
                <option value={value} key={value}>
                  {value === 'All' ? 'All categories' : value}
                </option>
              ))}
            </select>
          </label>
          <label className="text-xs flex flex-col gap-1.5">
            <span className="font-medium text-base-content/70">Difficulty</span>
            <select
              className="select select-bordered w-full"
              aria-label="Topic difficulty"
              value={difficulty}
              onChange={(event) => setDifficulty(event.target.value)}
            >
              {TOPIC_DIFFICULTIES.map((value) => (
                <option value={value} key={value}>
                  {value === 'All' ? 'All levels' : value}
                </option>
              ))}
            </select>
          </label>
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
          <div className="topics-featured-card" key={current.id}>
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

      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="font-semibold text-sm">Browse more ideas</h2>
          <p className="text-xs text-base-content/55 mt-0.5">
            Choose any topic, or use Surprise me for a random one.
          </p>
        </div>
        <span className="text-xs text-base-content/55">
          {favorites.length} saved on this device
        </span>
      </div>
      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-3">
        {available.slice(0, 18).map((topic) => (
          <article
            key={topic.id}
            className={'topics-browse-card ' + (current?.id === topic.id ? 'is-selected' : '')}
          >
            <div className="flex items-start justify-between gap-2">
              <span className="text-[11px] text-primary font-semibold">
                {topic.category} · {topic.difficulty}
              </span>
              <button
                type="button"
                className="btn btn-ghost btn-xs btn-square shrink-0"
                onClick={() => toggleSaved(topic.id)}
                aria-label={
                  (favorites.includes(topic.id) ? 'Remove saved topic ' : 'Save topic ') +
                  topic.title
                }
                aria-pressed={favorites.includes(topic.id)}
              >
                <Bookmark size={15} fill={favorites.includes(topic.id) ? 'currentColor' : 'none'} />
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
        ))}
      </div>
      {available.length > 18 && (
        <p className="text-xs text-base-content/55 text-center">
          Select a category to explore the full collection of {SPEAKING_TOPICS.length} discussion
          topics.
        </p>
      )}
    </section>
  );
}
