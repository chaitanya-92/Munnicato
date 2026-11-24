import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { ARC_RADIUS, NO_MOTION, SPRING, wrapIndex } from './atlasUtils.js';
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
    <div className="atlas-arc" ref={arcRef}>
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


export default React.memo(ConversationArc);
