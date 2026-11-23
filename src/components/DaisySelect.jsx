import React, { useEffect, useId, useRef, useState } from 'react';
import { LayoutGroup } from 'motion/react';
import { SlidingIndicator } from './motion/PremiumMotion.jsx';
import { Check, ChevronDown } from 'lucide-react';

/** Accessible, controlled daisyUI dropdown with only local value changes.
 * Opening a long menu locks page scrolling; its option list scrolls independently.
 * The component deliberately never contacts an API.
 */
export default function DaisySelect({
  label,
  value,
  options,
  onChange,
  disabled = false,
  className = '',
}) {
  const [open, setOpen] = useState(false);
  const [availableBelow, setAvailableBelow] = useState(250);
  const [hoveredOption, setHoveredOption] = useState(null);
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const optionRefs = useRef([]);
  const listId = useId();
  const activeIndex = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  );
  const selected = options.find((option) => option.value === value);

  useEffect(() => {
    if (!open || disabled) return undefined;
    const before = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onPointerDown = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    };
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    requestAnimationFrame(() => optionRefs.current[activeIndex]?.focus());
    return () => {
      document.body.style.overflow = before;
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, disabled, activeIndex]);

  const openBelow = () => {
    const rect = rootRef.current?.getBoundingClientRect();
    setAvailableBelow(rect ? Math.max(28, window.innerHeight - rect.bottom - 10) : 250);
    setOpen(true);
  };

  const choose = (next) => {
    if (next !== value) onChange(next);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const optionKeyDown = (event, index) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const direction = event.key === 'ArrowDown' ? 1 : -1;
      const next = (index + direction + options.length) % options.length;
      optionRefs.current[next]?.focus();
      optionRefs.current[next]?.scrollIntoView({ block: 'nearest' });
    }
    if (event.key === 'Home') {
      event.preventDefault();
      optionRefs.current[0]?.focus();
    }
    if (event.key === 'End') {
      event.preventDefault();
      optionRefs.current[options.length - 1]?.focus();
    }
    if (event.key === 'Tab') setOpen(false);
  };

  return (
    <div
      ref={rootRef}
      className={
        'dropdown dropdown-bottom w-full daisy-select ' + (open ? 'dropdown-open ' : '') + className
      }
    >
      <button
        ref={triggerRef}
        type="button"
        role="combobox"
        aria-label={label}
        aria-expanded={open}
        aria-controls={listId}
        aria-haspopup="listbox"
        disabled={disabled}
        className="select select-bordered daisy-select-trigger w-full"
        onClick={() => (open ? setOpen(false) : openBelow())}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp' || event.key === ' ') {
            event.preventDefault();
            openBelow();
          }
        }}
      >
        <span className="truncate">{selected?.label ?? String(value)}</span>
        <ChevronDown
          size={14}
          className={'shrink-0 daisy-select-chevron ' + (open ? 'is-open' : '')}
          aria-hidden="true"
        />
      </button>
      {open && !disabled && (
        <ul
          id={listId}
          className="dropdown-content menu menu-sm daisy-select-list"
          style={{ maxHeight: Math.min(275, availableBelow) }}
          role="listbox"
          aria-label={label}
          onPointerLeave={() => setHoveredOption(null)}
        >
          <LayoutGroup id={'daisy-select-' + listId}>
            {options.map((option, index) => (
              <li
                key={option.value}
                className="dropdown-reveal-item"
                style={{ '--menu-index': Math.min(index, 10) }}
              >
                <button
                  ref={(node) => {
                    optionRefs.current[index] = node;
                  }}
                  type="button"
                  role="option"
                  aria-selected={value === option.value}
                  onKeyDown={(event) => optionKeyDown(event, index)}
                  onClick={() => choose(option.value)}
                  onPointerEnter={(event) => {
                    if (event.pointerType !== 'touch') setHoveredOption(option.value);
                  }}
                  onFocus={() => setHoveredOption(option.value)}
                  onBlur={() => setHoveredOption(null)}
                  className={
                    'daisy-select-option motion-pill-item ' +
                    (value === option.value ? 'is-selected' : '')
                  }
                >
                  <SlidingIndicator
                    active={value === option.value}
                    hovered={hoveredOption === option.value}
                    rounded={false}
                  />
                  <span className="motion-pill-content">
                    <span>{option.label}</span>
                    {value === option.value && (
                      <Check size={14} aria-hidden="true" className="ml-auto text-primary" />
                    )}
                  </span>
                </button>
              </li>
            ))}
          </LayoutGroup>
        </ul>
      )}
    </div>
  );
}
