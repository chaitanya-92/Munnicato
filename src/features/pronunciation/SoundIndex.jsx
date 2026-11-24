import { AnimatedSegmentedControl, SlidingIndicator } from '../../components/motion/PremiumMotion.jsx';
import React, { useId, useMemo, useState } from 'react';
import { CheckCircle2, Search } from 'lucide-react';
import { LayoutGroup, motion } from 'motion/react';
import { SOUND_GROUPS, SOUND_LESSONS } from '../../config/pronunciation.js';

export default function SoundIndex({ selected, onSelect, completed }) {
  const [search, setSearch] = useState('');
  const [group, setGroup] = useState(SOUND_GROUPS[0]);
  const groupId=useId();
  const [hovered,setHovered]=useState(null);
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
      <AnimatedSegmentedControl className="pron-groups" ariaLabel="Sound groups" items={SOUND_GROUPS.map(value=>({value,label:value}))} value={group} onChange={setGroup} itemClassName="btn btn-ghost btn-xs" rounded={false}/>
      <LayoutGroup id={groupId+"-sound-index"}>
        <motion.div layoutScroll className="pron-sound-list" onPointerLeave={()=>setHovered(null)}>
          {visible.map((lesson) => (
            <button
              type="button"
              key={lesson.id}
              aria-pressed={selected === lesson.id}
              className="pron-sound-row motion-pill-item"
              onPointerEnter={e=>{if(e.pointerType!=="touch")setHovered(lesson.id);}}
              onFocus={()=>setHovered(lesson.id)} onBlur={()=>setHovered(null)}
              onClick={() => onSelect(lesson.id)}
            >
              <SlidingIndicator active={selected===lesson.id} hovered={hovered===lesson.id} className="pron-moving-surface" rounded={false} radius={8}/>
              <span className="pron-ipa">/{lesson.ipa}/</span>
              <span>
                <strong>{lesson.name}</strong>
                <small>{lesson.words.join(' · ')}</small>
              </span>
              {completed.includes(lesson.id) && <CheckCircle2 size={15} className="text-success" />}
            </button>
          ))}
          {!visible.length && <p className="pron-muted p-3">No matching sounds.</p>}
        </motion.div>
      </LayoutGroup>
    </section>
  );
}
