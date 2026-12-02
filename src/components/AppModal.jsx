import React, { useEffect, useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'motion/react';
import {useStudioMotion} from './motion/StudioMotionPolicy.jsx';
import { lockOverlayScroll } from '../lib/overlayScrollLock.js';
import { useUiSelector } from '../store/uiStore.js';

/**
 * React-controlled daisyUI modal.
 * Avoids imperative HTMLDialogElement.showModal() top-layer ghosts in StrictMode.
 * Supports nested confirmation dialogs, Escape, backdrop close and focus trapping.
 */
const modalStack = [];
let originalRootInert = false;

export default function AppModal({
  children,
  onClose,
  locked = false,
  label,
  className = '',
  layoutId,
}) {
  const policy=useStudioMotion(),reduced=policy.disabled;
  const theme = useUiSelector((state) => state.theme);
  const innerRef = useRef(null);
  const portalRoot = useRef(null);
  if (!portalRoot.current) portalRoot.current = document.createElement('div');
  const closeRef = useRef(onClose);
  const lockedRef = useRef(locked);
  const tokenRef = useRef(Symbol('munnicato-modal'));
  closeRef.current = onClose;
  lockedRef.current = locked;

  // An isolated portal root guarantees no stale overlays survive unmount,
  // including React StrictMode mount/cleanup cycles.
  useLayoutEffect(() => {
    const node = portalRoot.current;
    document.body.appendChild(node);
    return () => node.remove();
  }, []);

  useEffect(() => {
    const token = tokenRef.current;
    const previousFocus = document.activeElement;
    if (modalStack.length === 0) {
      const root = document.getElementById('root');
      originalRootInert = root?.inert || false;
      if (root) root.inert = true;
    }
    const unlockScroll = lockOverlayScroll();
    modalStack.push(token);

    const focusable = () =>
      Array.from(
        innerRef.current?.querySelectorAll(
          'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ) || [],
      ).filter((element) => element.getClientRects().length);
    const controls = focusable();
    (controls.find((element) => element.hasAttribute('data-modal-initial-focus')) || controls[0] || innerRef.current)?.focus({ preventScroll: true });

    const onKeyDown = (event) => {
      if (modalStack[modalStack.length - 1] !== token) return;
      if (event.defaultPrevented) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopImmediatePropagation();
        if (!lockedRef.current) closeRef.current?.();
      }
      if (event.key !== 'Tab') return;
      const elements = focusable();
      if (!elements.length) {
        event.preventDefault();
        innerRef.current?.focus();
        return;
      }
      const first = elements[0];
      const last = elements[elements.length - 1];
      if (!innerRef.current?.contains(document.activeElement)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);

    return () => {
      unlockScroll();
      document.removeEventListener('keydown', onKeyDown);
      const index = modalStack.lastIndexOf(token);
      if (index >= 0) modalStack.splice(index, 1);
      if (modalStack.length === 0) {
        const root = document.getElementById('root');
        if (root) root.inert = originalRootInert;
      }
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected)
        previousFocus.focus({ preventScroll: true });
    };
  }, []);

  return createPortal(
    <div
      data-theme={theme}
      data-studio-motion={reduced?'off':'on'} style={policy.css}
      className="modal modal-open muni-modal-layer"
      role="dialog"
      aria-modal="true"
      aria-label={label}
    >
      <motion.div
        ref={innerRef}
        tabIndex={-1}
        className={'modal-box ' + className}
        layoutId={reduced ? undefined : layoutId}
        transition={{ duration: policy.duration(200), ease: [0.2, 0.75, 0.25, 1] }}
      >
        {children}
      </motion.div>
      <button
        type="button"
        className="modal-backdrop"
        tabIndex={-1}
        disabled={locked}
        onClick={() => {
          if (!locked) onClose?.();
        }}
        aria-label={'Close ' + label}
      >
        Close
      </button>
    </div>,
    portalRoot.current,
  );
}
