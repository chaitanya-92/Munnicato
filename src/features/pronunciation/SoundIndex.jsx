import React, { useMemo, useState } from 'react';
import { CheckCircle2, Search } from 'lucide-react';
import { LayoutGroup, motion, useReducedMotion } from 'motion/react';
import { SOUND_GROUPS, SOUND_LESSONS } from '../../config/pronunciation.js';

export default function SoundIndex({ selected, onSelect, completed }) {
  const [search, setSearch] = useState('');
  const [group, setGroup] = useState(SOUND_GROUPS[0]);
  const reduced = useReducedMotion();
  const visible = useMemo(
    () =>
      SOUND_LESSONS.filter(
        (lesson) =>
          (group === SOUND_GROUPS[0] || lesson.group === group) &&
          [lesson.ipa, lesson.name, ...lesson.words]
            .join(' ')
            .toLowerCase()
            .includes(search.trim().toLowerCase()),
      ),
    [search, group],
  );
  return (
    <section className="pron-panel pron-index">
      <div className="pron-panel-heading">
        <h2>Sound library</h2>
        <span className="pron-muted">{visible.length} sounds</span>
      </div>
      <label className="input input-bordered">
        <Search size={15} />
        <input
          type="search"
          aria-label="Search pronunciation sounds"
          placeholder="Find a sound or word"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </label>
      <div className="pron-groups" role="group" aria-label="Sound groups">
        {SOUND_GROUPS.map((item) => (
          <button
            type="button"
            key={item}
            className={'btn btn-xs ' + (item === group ? 'btn-primary' : 'btn-ghost')}
            aria-pressed={group === item}
            onClick={() => setGroup(item)}
          >
            {item}
          </button>
        ))}
      </div>
      <LayoutGroup id="pronunciation-index">
        <div className="pron-sound-list">
          {visible.map((lesson) => (
            <button
              type="button"
              key={lesson.id}
              aria-pressed={selected === lesson.id}
              className="pron-sound-row"
              onClick={() => onSelect(lesson.id)}
            >
              {selected === lesson.id && (
                <motion.span
                  className="pron-sound-active"
                  layoutId={reduced ? undefined : 'active-sound'}
                  transition={{ duration: reduced ? 0 : 0.22 }}
                />
              )}
              <span className="pron-ipa">/{lesson.ipa}/</span>
              <span>
                <strong>{lesson.name}</strong>
                <small>{lesson.words.join(' · ')}</small>
              </span>
              {completed.includes(lesson.id) && <CheckCircle2 size={15} className="text-success" />}
            </button>
          ))}
          {!visible.length && <p className="pron-muted p-3">No matching sounds.</p>}
        </div>
      </LayoutGroup>
    </section>
  );
}
