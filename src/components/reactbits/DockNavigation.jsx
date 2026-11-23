/**
 * Motion-light adaptation of the React Bits Dock interaction.
 * https://reactbits.dev/components/dock
 *
 * Uses the app's existing motion dependency; no canvas, RAF loop, or
 * extra UI package. Pointer proximity updates MotionValues without
 * re-rendering the navigation or its buttons.
 */
import React, { useRef } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react';
import { NAV_ITEMS } from '../../config/navigation.js';

function DockItem({ entry, pointer, selected, navigate, intensity, showLabels }) {
  const buttonRef = useRef(null);
  const reduce = useReducedMotion();
  const scaleTarget = useTransform(pointer, (x) => {
    if (reduce || intensity === 0 || !Number.isFinite(x) || !buttonRef.current) return 1;
    const bounds = buttonRef.current.getBoundingClientRect();
    const distance = Math.abs(x - (bounds.left + bounds.width / 2));
    const proximity = Math.max(0, 1 - distance / 110);
    return 1 + proximity * 0.45 * (intensity / 100);
  });
  const scale = useSpring(scaleTarget, { stiffness: 300, damping: 24, mass: 0.22 });
  const Icon = entry.icon;
  return (
    <motion.button
      ref={buttonRef}
      type="button"
      className={'btn btn-ghost btn-square reactbits-dock-item' + (selected ? ' is-current' : '')}
      style={{ scale }}
      aria-label={entry.label}
      aria-current={selected ? 'page' : undefined}
      data-label={showLabels ? entry.label : undefined}
      onClick={() => navigate(entry.id)}
    >
      <Icon size={20} strokeWidth={1.9} aria-hidden="true" />
      {selected && <span className="reactbits-dock-active-dot" aria-hidden="true" />}
    </motion.button>
  );
}

export default function DockNavigation({ view, navigate, intensity = 70, showLabels = true }) {
  const pointer = useMotionValue(Number.POSITIVE_INFINITY);
  return (
    <div
      className={'reactbits-dock-wrap hidden md:flex' + (view === 'settings' ? ' is-settings' : '')}
      data-testid="workspace-dock"
    >
      <nav
        aria-label="Dock navigation"
        className="reactbits-dock"
        onPointerMove={(event) => {
          if (event.pointerType !== 'touch') pointer.set(event.clientX);
        }}
        onPointerLeave={() => pointer.set(Number.POSITIVE_INFINITY)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget))
            pointer.set(Number.POSITIVE_INFINITY);
        }}
      >
        {NAV_ITEMS.map((entry) => (
          <DockItem
            key={entry.id}
            entry={entry}
            pointer={pointer}
            selected={view === entry.id}
            navigate={navigate}
            intensity={intensity}
            showLabels={showLabels}
          />
        ))}
      </nav>
    </div>
  );
}
