import React, { useEffect, useRef } from 'react';
import { ChevronDown } from 'lucide-react';
function DaisyDropdown({ value, options, onChange, disabled = false, label }) {
  const ref = useRef(null);
  useEffect(() => {
    const close = (e) => {
      if (ref.current && !ref.current.contains(e.target)) ref.current.open = false;
    };
    const esc = (e) => {
      if (e.key === 'Escape' && ref.current) ref.current.open = false;
    };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('keydown', esc);
    };
  }, []);
  const chosen = options.find((o) => String(o.value) === String(value));
  return (
    <details
      ref={ref}
      className={
        'dropdown dropdown-bottom w-full min-w-0 ' +
        (disabled ? 'opacity-50 pointer-events-none' : '')
      }
    >
      <summary
        aria-label={label}
        className="btn btn-outline w-full justify-between font-normal !rounded-lg border-base-300 bg-base-100 text-left"
      >
        <span className="truncate">{chosen?.label || 'Select'}</span>
        <ChevronDown size={15} className="shrink-0" />
      </summary>
      <ul className="dropdown-content menu bg-base-100 border border-base-300 rounded-box shadow-xl z-[80] w-full min-w-48 p-2 max-h-56 overflow-y-auto mt-1">
        {options.map((o) => (
          <li key={String(o.value)}>
            <button
              type="button"
              className={String(o.value) === String(value) ? 'active' : ''}
              onClick={() => {
                onChange(o.value);
                if (ref.current) ref.current.open = false;
              }}
            >
              {o.label}
            </button>
          </li>
        ))}
      </ul>
    </details>
  );
}

export default DaisyDropdown;
