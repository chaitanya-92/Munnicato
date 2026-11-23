import React, { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

/**
 * Accessible custom device picker. Menu items enter in a staggered stack,
 * while keyboard users can select with arrows, Home, End and Enter.
 */
export default function DaisyDropdown({ value, options = [], onChange, disabled = false, label }) {
  const id = useId();
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const optionRefs = useRef([]);
  const [open, setOpen] = useState(false);
  const [focusIndex, setFocusIndex] = useState(0);
  const [upward, setUpward] = useState(false);
  const selectedIndex = Math.max(
    0,
    options.findIndex((option) => String(option.value) === String(value ?? '')),
  );
  const selected = options[selectedIndex] || { label: 'Select device' };

  useEffect(() => {
    if (!open) return undefined;
    const priorOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onOutside = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    };
    const onEscape = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onOutside);
    document.addEventListener('keydown', onEscape);
    return () => {
      document.body.style.overflow = priorOverflow;
      document.removeEventListener('pointerdown', onOutside);
      document.removeEventListener('keydown', onEscape);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    optionRefs.current[focusIndex]?.focus();
  }, [open, focusIndex]);

  useEffect(() => {
    if (disabled) setOpen(false);
  }, [disabled]);

  const show = () => {
    if (disabled || !options.length) return;
    const bounds = rootRef.current?.getBoundingClientRect();
    const estimatedHeight = Math.min(options.length * 40 + 12, 248);
    setUpward(
      Boolean(
        bounds &&
        window.innerHeight - bounds.bottom < estimatedHeight + 12 &&
        bounds.top > estimatedHeight,
      ),
    );
    setFocusIndex(selectedIndex);
    setOpen(true);
  };

  const choose = (index) => {
    const option = options[index];
    if (!option || disabled) return;
    onChange(String(option.value));
    setOpen(false);
    triggerRef.current?.focus();
  };

  const onListKeyDown = (event) => {
    let next = focusIndex;
    if (event.key === 'ArrowDown') next = (focusIndex + 1) % options.length;
    else if (event.key === 'ArrowUp') next = (focusIndex - 1 + options.length) % options.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = options.length - 1;
    else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      choose(focusIndex);
      return;
    } else return;
    event.preventDefault();
    setFocusIndex(next);
  };

  return (
    <div className={'device-picker dropdown ' + (open ? 'dropdown-open' : '')} ref={rootRef}>
      <button
        type="button"
        ref={triggerRef}
        id={id}
        role="combobox"
        aria-label={label}
        aria-controls={id + '-options'}
        aria-expanded={open}
        aria-haspopup="listbox"
        className={'device-picker-trigger' + (open ? ' is-open' : '')}
        disabled={disabled}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={(event) => {
          if (!open && ['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
            event.preventDefault();
            show();
          }
        }}
      >
        <span className="device-picker-value">{selected.label}</span>
        <ChevronDown size={15} aria-hidden="true" className="device-picker-chevron" />
      </button>
      {open && (
        <div className={'device-picker-popover dropdown-content' + (upward ? ' is-upward' : '')}>
          <div
            id={id + '-options'}
            className="device-picker-options menu menu-sm"
            role="listbox"
            aria-label={label}
            onKeyDown={onListKeyDown}
          >
            {options.map((option, index) => (
              <button
                type="button"
                role="option"
                key={String(option.value)}
                ref={(node) => {
                  optionRefs.current[index] = node;
                }}
                className={
                  'device-picker-option stack-enter' +
                  (index === selectedIndex ? ' is-selected' : '')
                }
                style={{ '--stack-index': Math.min(index, 12) }}
                aria-selected={index === selectedIndex}
                tabIndex={focusIndex === index ? 0 : -1}
                onClick={() => choose(index)}
                onMouseEnter={() => setFocusIndex(index)}
              >
                <span className="device-picker-option-label">{option.label}</span>
                {index === selectedIndex && <Check size={15} aria-hidden="true" />}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
