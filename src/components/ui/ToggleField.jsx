import React from 'react';

export default function ToggleField({
  label,
  description,
  checked,
  onChange,
  disabled = false,
  icon: Icon,
}) {
  return (
    <label className={'settings-toggle-row ' + (disabled ? 'is-disabled' : '')}>
      <span className="settings-toggle-icon">
        {Icon && <Icon size={18} aria-hidden="true" />}
      </span>
      <span className="flex-1 min-w-0">
        <strong className="block text-sm">{label}</strong>
        <span className="block text-xs text-base-content/60 mt-1 leading-5">{description}</span>
      </span>
      <input
        type="checkbox"
        role="switch"
        className="toggle toggle-primary toggle-sm shrink-0"
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
        aria-label={label}
      />
    </label>
  );
}
