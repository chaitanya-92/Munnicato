import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Camera, Mic2, RefreshCw, Settings2, ShieldCheck, X } from 'lucide-react';
import { isOwnedPopoverTarget } from '../hooks/useAnchoredPopover.js';
import DaisyDropdown from './ui/SelectControl.jsx';

const spring = { type: 'spring', stiffness: 420, damping: 36, mass: 0.8 };

/**
 * One fixed-position, collision-aware Studio settings surface.
 * Rendering through a portal keeps it outside the camera grid's clipping and
 * never alters preview size, recorder dock position or page height.
 */
export default function StudioFloatingControlPanel({
  kind,
  deviceTriggerRef,
  aiTriggerRef,
  onClose,
  onChangeKind,
  cameraId,
  setCameraId,
  cameras,
  micId,
  setMicId,
  mics,
  cameraBusy,
  phase,
  onApplyDevices,
  aiConsent,
  setAiConsent,
  saving,
  aiConfigured,
}) {
  const reduced = useReducedMotion();
  const panelRef = useRef(null);
  const closeRef = useRef(null);
  const [placement, setPlacement] = useState(null);
  const [mobile, setMobile] = useState(()=>window.innerWidth<700);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const target = kind === 'devices' ? deviceTriggerRef : aiTriggerRef;

  const open=Boolean(kind);
  // One scroll snapshot per mobile sheet, not per Devices/AI content change.
  // Preserve the user's location while the fixed portal owns interaction.
  useLayoutEffect(()=>{
    if(!open||!mobile)return undefined;
    const scrollport=document.getElementById('home');
    if(!scrollport)return undefined;
    const top=scrollport.scrollTop,left=scrollport.scrollLeft;
    const shell=scrollport.closest('.workspace-shell');
    const wasInert=shell?.inert;
    const restore=()=>{if(scrollport.scrollTop!==top||scrollport.scrollLeft!==left)scrollport.scrollTo({top,left,behavior:'instant'});};
    if(shell)shell.inert=true;
    scrollport.addEventListener('scroll',restore,{passive:true});
    return()=>{
      scrollport.removeEventListener('scroll',restore);
      if(shell)shell.inert=Boolean(wasInert);
      restore();
    };
  },[open,mobile]);

  useLayoutEffect(() => {
    if (!kind) return undefined;
    const measure = () => {
      const small = window.innerWidth < 700;
      setMobile(small);
      if (small) {
        setPlacement({ left: 0, top: 0, width: '100%', visibility: 'visible' });
        return;
      }
      const rect = target.current?.getBoundingClientRect();
      if (!rect) return;
      const gap = 12;
      const safe = 12;
      const width = Math.min(355, window.innerWidth - safe * 2);
      const height =
        panelRef.current?.getBoundingClientRect().height || (kind === 'devices' ? 325 : 235);
      const left = Math.max(
        safe,
        Math.min(window.innerWidth - width - safe, rect.left + rect.width / 2 - width / 2),
      );
      const canOpenAbove = rect.top - height - gap > safe;
      const top = canOpenAbove
        ? rect.top - height - gap
        : Math.min(window.innerHeight - height - safe, rect.bottom + gap);
      setPlacement({ left, top: Math.max(safe, top), width, visibility: 'visible' });
    };
    measure();
    const raf = window.requestAnimationFrame(measure);
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null;
    if (panelRef.current) observer?.observe(panelRef.current);
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, true);
    return () => {
      window.cancelAnimationFrame(raf);
      observer?.disconnect();
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', measure, true);
    };
  }, [kind, target]);

  useEffect(() => {
    if (!kind) return undefined;
    const onPointer = (event) => {
      const element = event.target;
      if (
        panelRef.current?.contains(element) ||
        isOwnedPopoverTarget(panelRef.current, element) ||
        deviceTriggerRef.current?.contains(element) ||
        aiTriggerRef.current?.contains(element)
      )
        return;
      onCloseRef.current();
    };
    const onKey = (event) => {
      if (event.key !== 'Escape') return;
      // Device dropdown may consume Escape to dismiss its own list first.
      if (event.defaultPrevented) return;
      event.preventDefault();
      onCloseRef.current();
      window.requestAnimationFrame(() => target.current?.focus({preventScroll:true}));
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [kind, deviceTriggerRef, aiTriggerRef, target]);

  useEffect(() => {
    if (!kind) return undefined;
    const frame = requestAnimationFrame(() => closeRef.current?.focus({preventScroll:true}));
    return () => cancelAnimationFrame(frame);
  }, [kind]);

  useEffect(() => {
    if (!kind || !mobile) return undefined;
    const onTab = (event) => {
      if (event.key !== 'Tab') return;
      const nodes = Array.from(
        panelRef.current?.querySelectorAll(
          'button:not([disabled]), input:not([disabled]), [role="combobox"]:not([aria-disabled="true"])',
        ) || [],
      );
      const focusables = nodes.filter((el) => el.getClientRects().length);
      if (!focusables.length) return;
      const first = focusables[0],
        last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus({preventScroll:true});
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus({preventScroll:true});
      }
    };
    document.addEventListener('keydown', onTab);
    return () => document.removeEventListener('keydown', onTab);
  }, [kind, mobile]);

  if (typeof document === 'undefined') return null;
  return createPortal(
    <AnimatePresence initial={false}>
      {kind && (
        <motion.div
          key="studio-control-root"
          className={'studio-floating-root' + (mobile ? ' is-mobile' : '')}
          initial={reduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0 : 0.16 }}
        >
          <button
            type="button"
            tabIndex={-1}
            className="studio-floating-backdrop"
            aria-label="Dismiss Studio settings"
            onClick={onClose}
          />
          <motion.section
            ref={panelRef}
            className="studio-floating-panel"
            id="studio-floating-controls"
            role="dialog"
            aria-modal={mobile ? 'true' : undefined}
            aria-label={
              kind === 'devices' ? 'Recording device settings' : 'AI feedback preferences'
            }
            layout={!reduced&&!mobile}
            layoutRoot={!mobile}
            layoutId={mobile?undefined:'studio-control-surface'}
            style={mobile ? undefined : placement || { visibility: 'hidden', left: 0, top: 0 }}
            initial={reduced ? false : mobile?{opacity:0}:{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduced||mobile ? { opacity: 0 } : { opacity: 0, y: 5, scale: 0.985 }}
            transition={reduced ? { duration: 0 } : spring}
          >
            <div className="studio-floating-header">
              <span className="studio-floating-heading-icon">
                {kind === 'devices' ? <Settings2 size={17} /> : <ShieldCheck size={17} />}
              </span>
              <div className="studio-floating-heading-copy">
                <span className="studio-floating-eyebrow">STUDIO / PREFERENCES</span>
                <h2>{kind === 'devices' ? 'Recording devices' : 'AI feedback'}</h2>
              </div>
              <button
                ref={closeRef}
                type="button"
                className="studio-floating-close"
                aria-label={
                  kind === 'devices'
                    ? 'Close recording device settings'
                    : 'Close AI feedback preferences'
                }
                onClick={() => {
                  onClose();
                  requestAnimationFrame(() => target.current?.focus({preventScroll:true}));
                }}
              >
                <X size={17} aria-hidden="true" />
              </button>
            </div>
            <div
              className="studio-floating-switcher"
              role="group"
              aria-label="Studio settings section"
            >
              <button
                type="button"
                className={kind === 'devices' ? 'is-active' : ''}
                aria-pressed={kind === 'devices'}
                onClick={() => onChangeKind('devices')}
                disabled={phase !== 'ready' && phase !== 'idle'}
              >
                <Settings2 size={13} /> Devices
              </button>
              <button
                type="button"
                className={kind === 'consent' ? 'is-active' : ''}
                aria-pressed={kind === 'consent'}
                onClick={() => onChangeKind('consent')}
              >
                <ShieldCheck size={13} /> AI feedback
              </button>
            </div>
            <AnimatePresence mode="wait" initial={false}>
              {kind === 'devices' ? (
                <motion.div
                  key="devices"
                  className="studio-floating-body"
                  initial={reduced ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: reduced ? 0 : 0.19 }}
                >
                  <p className="studio-floating-description">
                    Choose your inputs. Apply to reconnect only when you're ready.
                  </p>
                  <div className="studio-device-fields">
                    <div className="studio-device-field">
                      <label>
                        <Camera size={14} /> Camera input
                      </label>
                      <DaisyDropdown
                        label="Camera device"
                        upward={mobile}
                        value={cameraId}
                        onChange={setCameraId}
                        disabled={cameraBusy}
                        options={[
                          { value: '', label: 'Default camera' },
                          ...cameras.map((d, i) => ({
                            value: d.deviceId,
                            label: d.label || 'Camera ' + (i + 1),
                          })),
                        ]}
                      />
                    </div>
                    <div className="studio-device-field">
                      <label>
                        <Mic2 size={14} /> Microphone input
                      </label>
                      <DaisyDropdown
                        label="Microphone device"
                        upward={mobile}
                        value={micId}
                        onChange={setMicId}
                        disabled={cameraBusy}
                        options={[
                          { value: '', label: 'Default microphone' },
                          ...mics.map((d, i) => ({
                            value: d.deviceId,
                            label: d.label || 'Microphone ' + (i + 1),
                          })),
                        ]}
                      />
                    </div>
                    {phase === 'ready' && (
                      <button
                        type="button"
                        className="btn btn-outline studio-apply-devices"
                        disabled={cameraBusy}
                        onClick={() => {
                          onApplyDevices();
                          onClose();
                        }}
                      >
                        <RefreshCw size={15} /> Apply devices
                      </button>
                    )}
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="consent"
                  className="studio-floating-body"
                  initial={reduced ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: reduced ? 0 : 0.19 }}
                >
                  <p className="studio-floating-description">
                    Transcription is required for saved practice sessions. You can review a local recording without sending it.
                  </p>
                  <p className="studio-floating-description">{aiConfigured===false?'Transcription is currently unavailable.':'Before saving, confirm that you agree to audio processing by the configured provider (Groq or OpenAI) and storage of the resulting transcript in your practice history.'}</p>
                  <p className="studio-floating-privacy">
                    <ShieldCheck size={14} /> Your recording remains local until you choose to save
                    it.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
