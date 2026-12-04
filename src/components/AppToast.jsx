import React, { memo, useLayoutEffect, useRef } from 'react';
import { X } from 'lucide-react';

/**
 * One notification surface, anchored to the REAL navbar bottom rather than
 * guessing at 64px. Responsive theme switches, sticky scrolling and safe-area
 * changes must preserve a small safe gutter and never cover navigation actions.
 */
function AppToast({ error, message, onDismiss }) {
  const containerRef = useRef(null);
  useLayoutEffect(() => {
    const toast = containerRef.current;
    const navbar = document.querySelector('.workspace-topbar');
    if (!toast || !navbar) return undefined;
    const align = () => {
      const bottom = Math.max(0, Math.ceil(navbar.getBoundingClientRect().bottom)) + 8;
      toast.style.setProperty('top', bottom + 'px', 'important');
      toast.style.setProperty('inset-block-start', bottom + 'px', 'important');
    };
    align();
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(align) : null;
    observer?.observe(navbar);
    window.addEventListener('resize', align, { passive: true });
    window.addEventListener('scroll', align, { passive: true });
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', align);
      window.removeEventListener('scroll', align);
    };
  }, [Boolean(error || message)]);

  if (!error && !message) return null;
  return (
    <div
      ref={containerRef}
      className="app-toast-container"
      aria-live={error ? 'assertive' : 'polite'}
      data-testid="app-toast-container"
    >
      <div
        role={error ? 'alert' : 'status'}
        className={
          'alert app-toast ' +
          (error ? 'alert-error app-toast-error' : 'alert-success app-toast-success')
        }
      >
        <span className="text-sm">{error || message}</span>
        <button
          type="button"
          className="btn btn-ghost btn-sm btn-square"
          onClick={onDismiss}
          aria-label="Dismiss notification"
        >
          <X size={15} />
        </button>
      </div>
    </div>
  );
}
export default memo(AppToast);
