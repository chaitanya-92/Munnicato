import React, { lazy, memo, Suspense, useEffect, useRef, useState } from 'react';

const Strands = lazy(() => import('../reactbits/Strands.jsx'));
const COLORS = ['#91C6A9', '#B2B899', '#D7E6D9'];
const DESKTOP_MOTION =
  '(min-width: 800px) and (pointer: fine) and (prefers-reduced-motion: no-preference)';

function HeroVoiceOrb() {
  const ref = useRef(null);
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    const query = window.matchMedia(DESKTOP_MOTION);
    if (
      !query.matches ||
      navigator.connection?.saveData ||
      /(^|-)2g$/.test(navigator.connection?.effectiveType || '')
    )
      return;
    let idle = null,
      timeout = null,
      observer = null,
      disposed = false;
    const schedule = () => {
      if (idle !== null || timeout !== null || disposed) return;
      const run = () => {
        idle = null;
        timeout = null;
        if (!disposed && query.matches && !document.hidden) setEnabled(true);
      };
      if ('requestIdleCallback' in window)
        idle = window.requestIdleCallback(run, { timeout: 1800 });
      else timeout = window.setTimeout(run, 350);
    };
    const changed = () => {
      if (!query.matches) setEnabled(false);
    };
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) schedule();
      });
      observer.observe(ref.current);
    } else schedule();
    query.addEventListener?.('change', changed);
    return () => {
      disposed = true;
      observer?.disconnect();
      query.removeEventListener?.('change', changed);
      if (idle !== null) window.cancelIdleCallback(idle);
      if (timeout !== null) window.clearTimeout(timeout);
    };
  }, []);
  return (
    <div ref={ref} className="ml-window-strands ml-voice-orb ml-performance-orb" aria-hidden="true">
      <div className="ml-static-voice-orb">
        <span />
      </div>
      {enabled && (
        <Suspense fallback={null}>
          <div className="ml-live-orb">
            <Strands
              colors={COLORS}
              count={3}
              speed={0.42}
              glow={0.25}
              energy={0.36}
              glassSize={0.92}
              interactive={false}
              clickPulse={false}
              maxDevicePixelRatio={1}
            />
          </div>
        </Suspense>
      )}
    </div>
  );
}
export default memo(HeroVoiceOrb);
