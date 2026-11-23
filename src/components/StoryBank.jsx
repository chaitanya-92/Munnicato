import React, { useEffect, useState } from 'react';
import { BookOpen, Pencil, Plus, Save, Trash2, ArrowRight } from 'lucide-react';
import { request } from '../lib/api.js';

const emptyStory = () => ({
  id: crypto.randomUUID(),
  title: '',
  who: '',
  what: '',
  where: '',
  when: '',
  meaning: '',
  tags: [],
});

export default function StoryBank({ connected, onPractice }) {
  const [stories, setStories] = useState([]);
  const [draft, setDraft] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!connected) {
      setStories([]);
      return;
    }
    let active = true;
    request('/api/stories')
      .then((items) => {
        if (active) setStories(items);
      })
      .catch((cause) => {
        if (active) setError(cause.message);
      });
    return () => {
      active = false;
    };
  }, [connected]);

  const change = (field, value) => setDraft((previous) => ({ ...previous, [field]: value }));

  async function save(event) {
    event.preventDefault();
    if (!draft?.title.trim() || busy || !connected) return;
    setBusy(true);
    setError('');
    try {
      const value = await request('/api/stories/' + draft.id, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(draft),
      });
      setStories((previous) => [value, ...previous.filter((item) => item.id !== value.id)]);
      setDraft(null);
    } catch (cause) {
      setError(cause.message || 'Unable to save story.');
    } finally {
      setBusy(false);
    }
  }

  async function remove(story) {
    if (busy || !connected) return;
    setBusy(true);
    setError('');
    try {
      await request('/api/stories/' + story.id, { method: 'DELETE' });
      setStories((previous) => previous.filter((item) => item.id !== story.id));
      if (draft?.id === story.id) setDraft(null);
    } catch (cause) {
      setError(cause.message || 'Unable to delete story.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section
      className="card bg-base-100 border border-base-300 p-4 md:p-5 space-y-3 ui-reveal"
      aria-label="Story Bank"
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-semibold text-sm flex gap-2 items-center">
            <BookOpen size={17} /> Story Bank
          </h2>
          <p className="text-xs text-base-content/55 mt-1">
            Prepare reusable personal stories with a clear lesson.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => setDraft(emptyStory())}
          disabled={!connected || busy}
        >
          <Plus size={14} /> New story
        </button>
      </div>
      {!connected && (
        <p className="text-xs text-base-content/55">
          Sign in to create private stories stored in your Firestore account.
        </p>
      )}
      {error && (
        <p role="alert" className="alert alert-error text-xs">
          {error}
        </p>
      )}
      {draft && (
        <form onSubmit={save} className="border border-base-300 rounded-lg p-3 grid gap-3">
          <label className="text-xs font-semibold">
            Story title
            <input
              className="input input-bordered w-full mt-1"
              required
              maxLength={100}
              value={draft.title}
              onChange={(event) => change('title', event.target.value)}
              placeholder="A challenging deadline"
            />
          </label>
          <div className="grid sm:grid-cols-2 gap-3">
            {[
              ['who', 'Who was involved?'],
              ['where', 'Where did it happen?'],
              ['when', 'When did it happen?'],
              ['what', 'What happened?'],
              ['meaning', 'Why does it matter? What did you learn?'],
            ].map(([field, label]) => (
              <label
                key={field}
                className={
                  'text-xs font-semibold ' +
                  (field === 'meaning' || field === 'what' ? 'sm:col-span-2' : '')
                }
              >
                {label}
                <textarea
                  className="textarea textarea-bordered w-full mt-1 text-sm"
                  rows={field === 'meaning' || field === 'what' ? 2 : 1}
                  value={draft[field] || ''}
                  maxLength={field === 'meaning' || field === 'what' ? 2000 : 500}
                  onChange={(event) => change(field, event.target.value)}
                />
              </label>
            ))}
          </div>
          <div className="flex gap-2 justify-end">
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setDraft(null)}>
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary btn-sm"
              disabled={busy || !draft.title.trim()}
            >
              <Save size={14} /> Save story
            </button>
          </div>
        </form>
      )}
      <div className="grid sm:grid-cols-2 gap-2 ui-cascade">
        {stories.map((story) => (
          <article key={story.id} className="card story-bank-card p-3 space-y-2">
            <h3 className="font-medium text-sm">{story.title}</h3>
            <p className="text-xs text-base-content/65 line-clamp-2">
              {story.what || story.meaning || 'Story ready to develop'}
            </p>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                className="btn btn-primary btn-xs"
                onClick={() =>
                  onPractice({
                    mode: 'story',
                    prompt: `Tell this story clearly. Who: ${story.who}. What: ${story.what}. Where: ${story.where}. When: ${story.when}. Meaning: ${story.meaning}.`,
                  })
                }
              >
                <ArrowRight size={13} /> Practice
              </button>
              <button
                type="button"
                className="btn btn-outline btn-xs"
                onClick={() => setDraft({ ...story })}
                disabled={busy}
              >
                <Pencil size={13} /> Edit
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-xs text-error"
                onClick={() => remove(story)}
                disabled={busy}
              >
                <Trash2 size={13} /> Delete
              </button>
            </div>
          </article>
        ))}
      </div>
      {connected && !stories.length && !draft && (
        <p className="text-sm text-base-content/55 py-3">
          No stories yet. Save a challenge, accomplishment or lesson you can revisit during
          practice.
        </p>
      )}
    </section>
  );
}
