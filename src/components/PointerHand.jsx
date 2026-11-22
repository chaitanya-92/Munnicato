import React, { useEffect, useRef } from 'react';

/**
 * A real, visible pointing-hand indicator for desktop mouse interactions.
 *
 * Chrome's computed cursor styles are correct, but that doesn't prove an
 * operating system renders the native hand. This overlay uses the actual
 * pointer hit target and avoids CSS-only assumptions.
 *
 * A native cursor stays in charge everywhere except while this hand is visible.
 * This visual element never captures input, keyboard focus, or scrolling.
 */
const CLICKABLE_SELECTOR = [
  'button:not(:disabled):not([aria-disabled="true"])',
  'a[href]:not([aria-disabled="true"])',
  'select:not(:disabled)',
  'summary',
  'label[for]',
  '[role="button"]:not([aria-disabled="true"])',
  '[role="link"]:not([aria-disabled="true"])',
  '[role="tab"]:not([aria-disabled="true"])',
  '[role="option"]:not([aria-disabled="true"])',
  '[role="menuitem"]:not([aria-disabled="true"])',
  '[role="switch"]:not([aria-disabled="true"])',
  'input[type="checkbox"]:not(:disabled)',
  'input[type="radio"]:not(:disabled)',
  'input[type="range"]:not(:disabled)',
].join(', ');

function canShowHand(element) {
  if (!(element instanceof Element)) return false;
  const clickable = element.closest(CLICKABLE_SELECTOR);
  if (!clickable) return false;
  // A nested enabled button can still be disabled by an ancestor or fieldset.
  if (clickable.closest('[aria-disabled="true"], [inert], fieldset:disabled')) return false;
  return true;
}

export default function PointerHand() {
  const handRef = useRef(null);

  useEffect(() => {
    const media = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (!media.matches) return undefined;

    const hand = handRef.current;
    const root = document.documentElement;
    let lastX = -1;
    let lastY = -1;

    const hide = () => {
      hand?.classList.remove('is-visible');
      root.removeAttribute('data-munnicato-pointer-hand');
    };

    const refresh = (x, y) => {
      lastX = x;
      lastY = y;
      if (x < 0 || y < 0 || x >= window.innerWidth || y >= window.innerHeight) {
        hide();
        return;
      }
      const hit = document.elementFromPoint(x, y);
      if (!canShowHand(hit)) {
        hide();
        return;
      }
      // The raised index finger, not the middle of the icon, is the hotspot.
      hand.style.transform = `translate3d(${x - 15}px, ${y - 3}px, 0)`;
      hand.classList.add('is-visible');
      root.setAttribute('data-munnicato-pointer-hand', 'true');
    };

    const onPointer = (event) => {
      if (event.pointerType !== 'mouse') {
        hide();
        return;
      }
      refresh(event.clientX, event.clientY);
    };
    const onScroll = () => {
      if (lastX >= 0) refresh(lastX, lastY);
    };
    // pointerleave fires for *every descendant* while in capture phase.
    // Only hide when leaving the document, never between button children.
    const onLeave = (event) => {
      if (event.target === root || event.target === document.body) hide();
    };
    const onVisibility = () => {
      if (document.hidden) hide();
    };

    // Capture to work inside modals, dropdowns, and React portals alike.
    document.addEventListener('pointermove', onPointer, true);
    document.addEventListener('pointerover', onPointer, true);
    document.addEventListener('pointerleave', onLeave, true);
    window.addEventListener('blur', hide);
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('scroll', onScroll, true);

    return () => {
      document.removeEventListener('pointermove', onPointer, true);
      document.removeEventListener('pointerover', onPointer, true);
      document.removeEventListener('pointerleave', onLeave, true);
      window.removeEventListener('blur', hide);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('scroll', onScroll, true);
      hide();
    };
  }, []);

  return (
    <span
      className="munnicato-pointer-hand"
      ref={handRef}
      aria-hidden="true"
      data-testid="pointer-hand"
    >
      <svg viewBox="0 0 34 40" width="34" height="40" focusable="false" aria-hidden="true">
        <path
          d="M15.6 2.5c-2 0-3.4 1.6-3.4 3.6v16l-3.1-3.6c-1.5-1.6-3.7-1.7-5.2-.4-1.4 1.3-1.5 3.3-.2 4.9l9.9 12c1.4 1.6 3.2 2.4 5.6 2.4h6.1c4 0 6.7-2.8 6.7-6.7V20.1c0-2.2-1.5-3.7-3.5-3.7-1.4 0-2.6.7-3.1 1.8-.2-2-1.7-3.4-3.5-3.4-1.2 0-2.4.6-2.9 1.6-.2-2-1.5-3.4-3.3-3.4-.6 0-1.2.2-1.7.5V6.1c0-2-1.4-3.6-3.4-3.6Z"
          fill="#ffffff"
          stroke="#17191f"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M15.6 15.1v8.5m6-5.4v5.9m6-4.2v5.2"
          fill="none"
          stroke="#b7becb"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}
