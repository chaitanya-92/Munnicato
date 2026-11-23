import React, { useEffect, useRef, useState } from 'react';
import { MessageCircleQuestion, Settings2, X } from 'lucide-react';

const SESSION_KEY = 'munnicato-tooltip-help-shown';
const WINDOW_MS = 60000;
const DISPLAY_MS = 8500;

function alreadyShown() {
  try {
    return window.sessionStorage.getItem(SESSION_KEY) === 'yes';
  } catch {
    return false;
  }
}

function rememberShown() {
  try {
    window.sessionStorage.setItem(SESSION_KEY, 'yes');
  } catch {
    // Still show just once per component lifecycle without storage.
  }
}

/**
 * Gentle, one-time session suggestion after five genuine tooltip opens.
 * Counts pointer entry or keyboard focus, not every mousemove or rerender.
 * Never persists a setting and never sends an API request.
 */
export default function TooltipHelpNudge({ enabled, onOpenSettings }) {
  const [visible, setVisible] = useState(false);
  const history = useRef([]);
  const lastEntry = useRef({ target: null, at: 0 });
  const shown = useRef(false);

  useEffect(() => {
    if (!enabled) {
      setVisible(false);
      history.current = [];
      return undefined;
    }
    const record = (event) => {
      if (shown.current || alreadyShown()) return;
      const origin = event.target;
      if (!(origin instanceof Element)) return;
      const tip = origin.closest('.workspace-shell .tooltip[data-tip]');
      if (!tip || !tip.getAttribute('data-tip')) return;
      if (event.relatedTarget instanceof Node && tip.contains(event.relatedTarget)) return;
      const now = Date.now();
      // A click can focus a tooltip immediately after pointer entry. Count
      // that as one visit, rather than artificially reaching five too soon.
      if (lastEntry.current.target === tip && now - lastEntry.current.at < 1200) return;
      lastEntry.current = { target: tip, at: now };
      history.current = history.current.filter((time) => now - time < WINDOW_MS);
      history.current.push(now);
      if (history.current.length < 5) return;
      shown.current = true;
      rememberShown();
      setVisible(true);
    };
    document.addEventListener('pointerover', record, true);
    document.addEventListener('focusin', record, true);
    return () => {
      document.removeEventListener('pointerover', record, true);
      document.removeEventListener('focusin', record, true);
    };
  }, [enabled]);

  useEffect(() => {
    if (!visible) return undefined;
    const timer = window.setTimeout(() => setVisible(false), DISPLAY_MS);
    return () => window.clearTimeout(timer);
  }, [visible]);

  if (!enabled || !visible) return null;
  return (
    <aside
      className="alert tooltip-help-nudge"
      role="status"
      aria-label="Tooltip preference suggestion"
    >
      <MessageCircleQuestion size={19} aria-hidden="true" className="text-primary shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-sm">Want to turn off tooltips?</p>
        <p className="text-xs opacity-75 mt-0.5">You can disable hints in Settings.</p>
      </div>
      <button
        type="button"
        className="btn btn-primary btn-sm"
        onClick={() => {
          setVisible(false);
          onOpenSettings?.();
        }}
      >
        <Settings2 size={14} aria-hidden="true" /> Settings
      </button>
      <button
        type="button"
        className="btn btn-ghost btn-square btn-sm"
        aria-label="Dismiss tooltip suggestion"
        onClick={() => setVisible(false)}
      >
        <X size={15} aria-hidden="true" />
      </button>
    </aside>
  );
}
