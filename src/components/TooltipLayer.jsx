import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

/**
 * One viewport-anchored tooltip surface for DaisyUI `.tooltip[data-tip]`
 * elements. It does not capture pointer events and clamps its position
 * within the visible browser viewport, avoiding clipped edge popovers.
 * Accessible names remain on the underlying controls.
 */
export default function TooltipLayer() {
  const [tip, setTip] = useState(null);
  const active = useRef(null);
  const updatePosition = (element) => {
    if (!element?.isConnected) {
      active.current = null;
      setTip(null);
      return;
    }
    const text = element.getAttribute('data-tip')?.trim();
    if (!text) return;
    const rect = element.getBoundingClientRect();
    const side = rect.top >= 62 ? 'top' : 'bottom';
    const x = Math.min(window.innerWidth - 106, Math.max(106, rect.left + rect.width / 2));
    const y = side === 'top' ? rect.top - 9 : rect.bottom + 9;
    setTip({
      text: text.length > 64 ? text.slice(0, 61).trimEnd() + '…' : text,
      x,
      y,
      side,
    });
  };

  useEffect(() => {
    const find = (target) =>
      target instanceof Element ? target.closest('.workspace-shell .tooltip[data-tip]') : null;
    const isAllowed = (node) =>
      Boolean(
        node &&
        node.closest('.workspace-shell') &&
        !node.closest('.sidebar-navigation') &&
        !node.closest('[aria-hidden="true"]'),
      );

    const show = (event) => {
      const el = find(event.target);
      if (!isAllowed(el) || active.current === el) return;
      active.current = el;
      updatePosition(el);
    };
    const hide = (event) => {
      const current = active.current;
      if (!current) return;
      if (current.contains(event.relatedTarget)) return;
      const next = find(event.relatedTarget);
      if (next && next !== current && isAllowed(next)) {
        active.current = next;
        updatePosition(next);
      } else {
        active.current = null;
        setTip(null);
      }
    };
    const removeFocus = (event) => {
      if (!active.current?.contains(event.relatedTarget)) {
        active.current = null;
        setTip(null);
      }
    };
    let frame = 0;
    const refresh = () => {
      if (!active.current || frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (active.current) updatePosition(active.current);
      });
    };

    document.addEventListener('mouseover', show, true);
    document.addEventListener('mouseout', hide, true);
    document.addEventListener('focusin', show, true);
    document.addEventListener('focusout', removeFocus, true);
    window.addEventListener('resize', refresh, { passive: true });
    window.addEventListener('scroll', refresh, { capture: true, passive: true });
    return () => {
      if (frame) cancelAnimationFrame(frame);
      document.removeEventListener('mouseover', show, true);
      document.removeEventListener('mouseout', hide, true);
      document.removeEventListener('focusin', show, true);
      document.removeEventListener('focusout', removeFocus, true);
      window.removeEventListener('resize', refresh);
      window.removeEventListener('scroll', refresh, true);
    };
  }, []);

  if (!tip) return null;
  return createPortal(
    <div
      className="muni-tooltip-layer"
      role="tooltip"
      style={{
        left: tip.x,
        top: tip.y,
        transform: tip.side === 'top' ? 'translate(-50%, -100%)' : 'translate(-50%, 0)',
      }}
    >
      {tip.text}
    </div>,
    document.body,
  );
}
