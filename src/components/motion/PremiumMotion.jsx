import React, { useId, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'motion/react';

/** Munnicato's shared visual response — deliberately brief and low-bounce. */
export const PREMIUM_SPRING = { type: 'spring', stiffness: 420, damping: 36, mass: 0.8 };
export const CONTENT_EASE = { duration: 0.22, ease: [0.2, 0.75, 0.25, 1] };

/**
 * Place inside an interactive item. Independent "selected" and "hover"
 * layout IDs let the hover surface travel without changing selection.
 * The enclosing LayoutGroup MUST have a distinct id for each independent group.
 */
export function SlidingIndicator({ active = false, hovered = false, className = '', rounded = true }) {
  const reduce = useReducedMotion();
  return (
    <>
      {hovered && !active && (
        <motion.span
          aria-hidden="true"
          className={'motion-pill-indicator motion-pill-hover ' + className}
          layoutId="hover"
          initial={false}
          transition={reduce ? { duration: 0 } : PREMIUM_SPRING}
          style={{ borderRadius: rounded ? 999 : 10 }}
        />
      )}
      {active && (
        <motion.span
          aria-hidden="true"
          className={'motion-pill-indicator motion-pill-active ' + className}
          layoutId="selection"
          initial={false}
          transition={reduce ? { duration: 0 } : PREMIUM_SPRING}
          style={{ borderRadius: rounded ? 999 : 10 }}
        />
      )}
    </>
  );
}

/**
 * Accessible, controlled pill nav. Pass href/route actions through onChange;
 * it doesn't own URL state or mutate selection independently of the parent.
 */
export function AnimatedNavGroup({
  items,
  value,
  onChange,
  ariaLabel,
  className = '',
  itemClassName = '',
  role = 'navigation',
  selectionMode = 'current',
  rounded = true,
  namespace,
  currentKind = 'page',
}) {
  const instance = useId();
  const [hovered, setHovered] = useState(null);
  const Tag = role === 'navigation' ? 'nav' : 'div';
  return (
    <LayoutGroup id={namespace || 'navgroup-' + instance}>
      <Tag
        className={'motion-pill-group ' + className}
        aria-label={ariaLabel}
        role={role === 'navigation' ? undefined : role}
        onPointerLeave={() => setHovered(null)}
      >
        {items.map(({ value: key, label, icon: Icon, disabled = false }) => {
          const selected = value === key;
          return (
            <button
              key={key}
              type="button"
              className={'motion-pill-item ' + itemClassName + (selected ? ' is-current' : '')}
              disabled={disabled}
              aria-current={selectionMode === 'current' && selected ? currentKind : undefined}
              role={role === 'tablist' ? 'tab' : undefined}
              tabIndex={role === 'tablist' ? (selected || (!items.some((item) => item.value === value) && key === items[0]?.value) ? 0 : -1) : undefined}
              onKeyDown={(event) => {
                if (role !== 'tablist') return;
                const keys = ['ArrowLeft', 'ArrowRight', 'Home', 'End'];
                if (!keys.includes(event.key)) return;
                const enabled = items.filter((item) => !item.disabled);
                const index = enabled.findIndex((item) => item.value === key);
                if (index < 0 || !enabled.length) return;
                event.preventDefault();
                const nextIndex = event.key === 'Home' ? 0
                  : event.key === 'End' ? enabled.length - 1
                  : (index + (event.key === 'ArrowRight' ? 1 : -1) + enabled.length) % enabled.length;
                const next = enabled[nextIndex];
                const tabs = event.currentTarget.parentElement?.querySelectorAll('[role="tab"]');
                const targetIndex = items.findIndex((item) => item.value === next.value);
                tabs?.[targetIndex]?.focus();
                onChange(next.value);
              }}
              aria-selected={role === 'tablist' ? selected : undefined}
              aria-pressed={role !== 'tablist' && selectionMode === 'pressed' ? selected : undefined}
              onPointerEnter={(event) => { if (event.pointerType !== 'touch') setHovered(key); }}
              onFocus={() => setHovered(key)}
              onBlur={() => setHovered(null)}
              onClick={() => onChange(key)}
            >
              <SlidingIndicator active={selected} hovered={hovered === key} rounded={rounded} />
              <span className="motion-pill-content">
                {Icon && <Icon size={15} strokeWidth={1.8} aria-hidden="true" />}
                {label}
              </span>
            </button>
          );
        })}
      </Tag>
    </LayoutGroup>
  );
}

export function AnimatedTabs(props) {
  return <AnimatedNavGroup {...props} role="tablist" selectionMode="pressed" />;
}

export function AnimatedSegmentedControl(props) {
  return <AnimatedNavGroup {...props} role="group" selectionMode="pressed" />;
}

/** A compact content transition. Avoid layout animation on entire long lists. */
export function MotionContent({ id, children, className = '' }) {
  const reduce = useReducedMotion();
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={id}
        className={className}
        initial={reduce ? false : { opacity: 0, y: 5 }}
        animate={{ opacity: 1, y: 0 }}
        exit={reduce ? { opacity: 1 } : { opacity: 0, y: -5 }}
        transition={reduce ? { duration: 0 } : CONTENT_EASE}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
