import React, { useId } from 'react';

/**
 * DaisyUI select uses the platform's accessible select popup.
 * No floating layer, scroll clipping or custom Escape/outside-click logic.
 */
export default function DaisyDropdown({ value, options = [], onChange, disabled = false, label }) {
  const id = useId();
  return (
    <div className="w-full min-w-0">
      <label className="sr-only" htmlFor={id}>
        {label}
      </label>
      <select
        id={id}
        aria-label={label}
        value={String(value ?? '')}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        className="select select-bordered select-sm w-full min-w-0 !h-9 !min-h-9 border-base-300 bg-base-100 text-xs font-medium focus:outline-primary focus:outline-offset-1"
      >
        {options.map(({ value: optionValue, label: optionLabel }) => (
          <option key={String(optionValue)} value={String(optionValue)}>
            {optionLabel}
          </option>
        ))}
      </select>
    </div>
  );
}
