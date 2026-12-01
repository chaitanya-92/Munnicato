import SearchField from '../../components/ui/SearchField.jsx';
import { AnimatedSegmentedControl } from '../../components/motion/PremiumMotion.jsx';
import React, { useMemo, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import {ScrollSelectionList,ScrollSelectionRow} from '../../components/motion/ScrollSelectionList.jsx';
import { SOUND_GROUPS, SOUND_LESSONS } from '../../config/pronunciation.js';

export default function SoundIndex({ selected, onSelect, completed }) {
  const [search, setSearch] = useState('');
  const [group, setGroup] = useState(SOUND_GROUPS[0]);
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
      <SearchField className="input input-bordered" label="Search pronunciation sounds" placeholder="Find a sound or word" value={search} onChange={setSearch}/>
      <AnimatedSegmentedControl className="pron-groups" ariaLabel="Sound groups" items={SOUND_GROUPS.map(value=>({value,label:value}))} value={group} onChange={setGroup} itemClassName="muni-segment-compact" rounded={false}/>
      <ScrollSelectionList className="pron-sound-list">
          {visible.map((lesson) => (
            <ScrollSelectionRow
              selected={selected===lesson.id}
              key={lesson.id}
              aria-pressed={selected === lesson.id}
              className="pron-sound-row motion-pill-item"
              onClick={() => onSelect(lesson.id)}
            >
              <span className="pron-ipa">/{lesson.ipa}/</span>
              <span>
                <strong>{lesson.name}</strong>
                <small>{lesson.words.join(' · ')}</small>
              </span>
              {completed.includes(lesson.id) && <CheckCircle2 size={15} className="text-success" />}
            </ScrollSelectionRow>
          ))}
          {!visible.length && <p className="pron-muted p-3">No matching sounds.</p>}
        </ScrollSelectionList>
    </section>
  );
}
