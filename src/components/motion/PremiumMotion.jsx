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
export function SlidingIndicator({
  active = false,
  hovered = false,
  className = '',
  rounded = true,
  radius,
  layoutKey = '',
}) {
  const reduce = useReducedMotion();
  return (
    <>
      {hovered && !active && (
        <motion.span
          aria-hidden="true"
          className={'motion-pill-indicator motion-pill-hover ' + className}
          layoutId={layoutKey + "hover"}
          initial={false}
          transition={reduce ? { duration: 0 } : PREMIUM_SPRING}
          style={{ borderRadius: radius ?? (rounded ? 999 : 10) }}
        />
      )}
      {active && (
        <motion.span
          aria-hidden="true"
          className={'motion-pill-indicator motion-pill-active ' + className}
          layoutId={layoutKey + "selection"}
          initial={false}
          transition={reduce ? { duration: 0 } : PREMIUM_SPRING}
          style={{ borderRadius: radius ?? (rounded ? 999 : 10) }}
        />
      )}
    </>
  );
}

/** A single persistent hover surface for scrollable, hierarchical navigation.
 * Coordinates are supplied by the owning list; selection stays independent.
 * Keeping this node mounted lets the shared spring travel across gaps and
 * selected rows instead of restarting its layout animation on each hover.
 */
export function MovingHoverSurface({target,className=''}) {
  const reduce=useReducedMotion();
  const position=target;
  return <motion.span aria-hidden="true" className={'motion-pill-indicator motion-pill-hover '+className}
    initial={false}
    animate={{x:position?.x||0,y:position?.y||0,width:position?.width||0,height:position?.height||0,opacity:target?.visible?1:0}}
    transition={reduce?{duration:0}:{...PREMIUM_SPRING,opacity:{duration:0.12}}}
    style={{borderRadius:9,pointerEvents:'none'}}/>;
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
  activeClassName = '',
  scroll = false,
  heading,
}) {
  const instance = useId();
  const [hovered, setHovered] = useState(null);
  const Tag = role === 'navigation' ? motion.nav : motion.div;
  return (
    <LayoutGroup id={namespace || 'navgroup-' + instance}>
      <Tag
        layoutScroll={scroll}
        className={'motion-pill-group ' + className}
        aria-label={ariaLabel}
        role={role === 'navigation' ? undefined : role}
        onPointerLeave={() => setHovered(null)}
      >
        {heading}
        {items.map(({ value: key, label, icon: Icon, disabled = false }) => {
          const selected = value === key;
          return (
            <button
              key={key}
              type="button"
              className={'motion-pill-item ' + itemClassName + (selected ? ' is-current ' + activeClassName : '')}
              disabled={disabled}
              aria-current={selectionMode === 'current' && selected ? 'page' : undefined}
              role={role === 'tablist' ? 'tab' : undefined}
              aria-selected={role === 'tablist' ? selected : undefined}
              aria-pressed={
                role !== 'tablist' && selectionMode === 'pressed' ? selected : undefined
              }
              onPointerEnter={(event) => {
                if (!disabled && event.pointerType !== 'touch') setHovered(key);
              }}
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
  return <AnimatedNavGroup {...props} className={["muni-segmented", props.className].filter(Boolean).join(" ")} role="group" selectionMode="pressed" />;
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
