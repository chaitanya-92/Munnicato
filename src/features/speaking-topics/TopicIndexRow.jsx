import React, { forwardRef, memo } from 'react';
import { SlidingIndicator } from '../../components/motion/PremiumMotion.jsx';
import { Bookmark } from 'lucide-react';

/**
 * 66 index items no longer each own a Motion layout subscription.
 * React.memo keeps the other 64+ rows untouched when the selection changes.
 * Only the selected indicator uses the shared-layout animation.
 */
const TopicIndexRow = memo(
  forwardRef(function TopicIndexRow(
    { topic, ordinal, active, saved, reduced, onSelect, onSaved },
    ref,
  ) {
    return (
      <li ref={ref} className={'atlas-index-row' + (active ? ' is-active' : '')}>
        {active && <SlidingIndicator active layoutKey="atlas-index-" className="atlas-index-selected" rounded={false} radius={8}/>}
        <button
          type="button"
          className="atlas-index-select"
          onClick={() => onSelect(topic)}
          aria-current={active ? 'true' : undefined}
        >
          <span className="atlas-index-number">{String(ordinal).padStart(2, '0')}</span>
          <span className="atlas-index-label">
            <strong>{topic.title}</strong>
            <small>
              {topic.category} · {topic.difficulty}
            </small>
          </span>
        </button>
        <button
          type="button"
          className={'atlas-index-bookmark' + (saved ? ' is-saved' : '')}
          aria-label={(saved ? 'Remove saved topic ' : 'Save topic ') + topic.title}
          aria-pressed={saved}
          onClick={() => onSaved(topic.id)}
        >
          <Bookmark size={15} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
        </button>
      </li>
    );
  }),
);
export default TopicIndexRow;
