import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, Volume2, VolumeX, Maximize2, Minimize2, RotateCcw } from 'lucide-react';
import { clock } from '../../lib/format.js';
import '../../styles/video-player.css';

const RATES = [0.75, 1, 1.25, 1.5, 2];
const finite = (value, fallback = 0) => Number.isFinite(value) ? value : fallback;
const stamp = (value) => clock(Math.floor(Math.max(0, finite(value))));
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

/** One control surface for stored, local, compact and trim-constrained video.
 * The HTML media element remains the source of truth for playback state. */
export function VideoControls({
  mediaRef, fullscreenRef, sourceKey, durationHint = 0, start = 0, end,
  disabled = false, hidden = false, forceMuted = false, showSpeed = true,
  showFullscreen = true, onToggle, onSeek, onMutedChange, onError,
  className = '', mediaKind = 'video',
}) {
  const [mediaState, setMediaState] = useState({ playing: false, position: 0, duration: 0, muted: false, volume: 1, rate: 1, ready: false, waiting: false, error: false, ended: false });
  const [fullscreen, setFullscreen] = useState(false);
  const [notice, setNotice] = useState('');
  useEffect(() => {
    const media = mediaRef.current;
    if (!media) return;
    let waiting = false;
    const sync = (event) => {
      if (['waiting', 'stalled'].includes(event?.type)) waiting = true;
      if (['playing', 'canplay', 'pause', 'ended', 'error', 'emptied'].includes(event?.type)) waiting = false;
      setMediaState({
        playing: !media.paused && !media.ended,
        position: finite(media.currentTime),
        duration: finite(media.duration),
        muted: media.muted,
        volume: media.volume,
        rate: media.playbackRate,
        ready: media.readyState >= 1,
        waiting: waiting && !media.paused,
        error: Boolean(media.error),
        ended: media.ended,
      });
    };
    const events = ['loadedmetadata','durationchange','timeupdate','play','playing','pause','ended','seeking','seeked','volumechange','ratechange','waiting','stalled','canplay','error','emptied'];
    events.forEach(type => media.addEventListener(type, sync));
    sync();
    setNotice('');
    return () => events.forEach(type => media.removeEventListener(type, sync));
  }, [mediaRef, sourceKey]);
  useEffect(() => {
    const sync = () => setFullscreen(Boolean(fullscreenRef?.current && document.fullscreenElement === fullscreenRef.current));
    document.addEventListener('fullscreenchange', sync);
    sync();
    return () => document.removeEventListener('fullscreenchange', sync);
  }, [fullscreenRef]);

  const duration = Math.max(start, finite(end, mediaState.duration || durationHint || 0));
  const position = clamp(mediaState.position, start, duration);
  const fail = (message) => { setNotice(message); onError?.(message); };
  async function toggle() {
    const media = mediaRef.current;
    if (!media || disabled) return;
    setNotice('');
    if (onToggle) return onToggle();
    try {
      if (!media.paused) media.pause();
      else {
        if (media.ended || (duration > start && media.currentTime >= duration - 0.05)) media.currentTime = start;
        await media.play();
      }
    } catch { fail('Unable to start playback. Please try again.'); }
  }
  function seek(value) {
    const media = mediaRef.current;
    if (!media || disabled || !mediaState.ready || !Number.isFinite(value)) return;
    const next = clamp(value, start, duration);
    if (onSeek) onSeek(next);
    else media.currentTime = next;
  }
  function toggleMute() {
    const media = mediaRef.current;
    if (!media || forceMuted || disabled) return;
    const next = !(media.muted || media.volume === 0);
    if (!next && media.volume === 0) media.volume = 1;
    media.muted = next;
    onMutedChange?.(next);
  }
  function changeRate() {
    const media = mediaRef.current;
    if (!media || disabled) return;
    const next = RATES[(RATES.indexOf(media.playbackRate) + 1) % RATES.length];
    media.playbackRate = next;
  }
  async function toggleFullscreen() {
    const target = fullscreenRef?.current;
    if (!target || disabled) return;
    try {
      if (document.fullscreenElement === target) await document.exitFullscreen();
      else await target.requestFullscreen();
    } catch { fail('Fullscreen is not available in this browser.'); }
  }
  if (hidden) return null;
  const silent = forceMuted || mediaState.muted || mediaState.volume === 0;
  const kind=mediaKind==='audio'?'audio':'video';
  const playLabel = (mediaState.playing?'Pause ':mediaState.ended?'Replay ':'Play ')+kind;
  return (
    <div className={'muni-video-controls ' + className} role="group" aria-label={kind==='audio'?'Audio playback controls':'Video playback controls'}>
      <div className="muni-video-control-row">
        <button type="button" className="muni-video-button muni-video-play" aria-label={playLabel} title={playLabel} disabled={disabled || mediaState.error} onClick={toggle}>
          {mediaState.waiting ? <span className="loading loading-spinner loading-xs" aria-hidden="true" /> : mediaState.playing ? <Pause size={17} fill="currentColor" /> : mediaState.ended ? <RotateCcw size={16} /> : <Play size={17} fill="currentColor" />}
        </button>
        <span className="muni-video-time" aria-label="Elapsed playback time">{stamp(position - start)}</span>
        <input className="muni-video-seek" type="range" aria-label={'Seek '+kind} min={start} max={Math.max(start + 0.01, duration)} step={0.05} value={position} disabled={disabled || !mediaState.ready || duration <= start || mediaState.error} onChange={event => seek(Number(event.target.value))} />
        <span className="muni-video-time" aria-label="Total playback time">{stamp(duration - start)}</span>
        {showSpeed && <button type="button" className="muni-video-button muni-video-speed" aria-label={'Playback speed ' + mediaState.rate + ' times; change speed'} title="Change playback speed" onClick={changeRate} disabled={disabled || mediaState.error}>{mediaState.rate}×</button>}
        <button type="button" className="muni-video-button" aria-label={forceMuted ? 'Muted review' : silent ? 'Unmute '+kind : 'Mute '+kind} title={forceMuted ? 'Sound is disabled in muted review' : silent ? 'Unmute' : 'Mute'} disabled={disabled || forceMuted} onClick={toggleMute}>{silent ? <VolumeX size={17} /> : <Volume2 size={17} />}</button>
        {showFullscreen && <button type="button" className="muni-video-button" aria-label={fullscreen ? 'Exit fullscreen' : 'Fullscreen video'} title={fullscreen ? 'Exit fullscreen' : 'Fullscreen'} disabled={disabled || !fullscreenRef || typeof document === 'undefined' || !document.fullscreenEnabled} onClick={toggleFullscreen}>{fullscreen ? <Minimize2 size={17} /> : <Maximize2 size={17} />}</button>}
      </div>
      {notice && <p className="muni-video-notice" role="status">{notice}</p>}
    </div>
  );
}

/** No browser-native playback UI. Live camera streams are deliberately excluded. */
export default function VideoPlayer({
  mediaRef: suppliedRef, className = '', playerClassName = '', compact = false,
  durationHint = 0, controlsHidden = false, forceMuted = false, listenOnly = false,
  onPlay, onError, onMutedChange, src, muted = false, ...videoProps
}) {
  const ownRef = useRef(null);
  const mediaRef = suppliedRef || ownRef;
  const fullscreenRef = useRef(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => { setFailed(false); }, [src]);
  useEffect(() => {
    const media = mediaRef.current;
    return () => { media?.pause(); };
  }, [mediaRef, src]);
  return (
    <div ref={fullscreenRef} className={['muni-video-player', compact ? 'is-compact' : '', listenOnly ? 'is-listen-only' : '', playerClassName].filter(Boolean).join(' ')}>
      <video {...videoProps} ref={mediaRef} src={src} className={className} muted={forceMuted || muted} controls={false} playsInline disablePictureInPicture disableRemotePlayback controlsList="nodownload noplaybackrate noremoteplayback" data-muni-playback onContextMenu={event => event.preventDefault()} onPlay={event => {
        document.querySelectorAll('video[data-muni-playback]').forEach(other => { if (other !== event.currentTarget) other.pause(); });
        onPlay?.(event);
      }} onError={event => { setFailed(true); onError?.(event); }} />
      <VideoControls mediaRef={mediaRef} fullscreenRef={fullscreenRef} sourceKey={src} durationHint={durationHint} hidden={controlsHidden || listenOnly} disabled={failed} forceMuted={forceMuted} onMutedChange={onMutedChange} className="is-overlay" />
      {failed && !onError && <div role="alert" className="muni-video-failure">Video playback is unavailable. Please reopen the recording.</div>}
    </div>
  );
}
