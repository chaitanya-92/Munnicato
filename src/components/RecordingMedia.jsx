import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  AudioLines,
  ExternalLink,
  Pause,
  Play,
  RefreshCw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { clock } from '../lib/format.js';
import AudioWaveform from './AudioWaveform.jsx';
import { rememberPlaybackPosition } from '../lib/mediaWorkspace.js';

/**
 * Playback loads only when needed:
 * - audio never requests the Drive stream until the user presses Play or seeks;
 * - video requests a preview when the card enters the viewport;
 * - failures never start a second full download automatically.
 *
 * Removing browser download controls only hides UI affordances. It is NOT DRM:
 * authorized users who can play a recording can still access its media bytes.
 */
export default function RecordingMedia({
  record,
  audioOnly = false,
  muted = false,
  compact = false,
  autoLoad = false,
  seekSeconds = null,
  onMediaElement,
  playRequest = 0,
  presentation = 'original',
  initialTime = 0,
}) {
  const url = '/api/recordings/' + encodeURIComponent(record.id) + '/media';
  const containerRef = useRef(null);
  const mediaRef = useRef(null);
  const playWhenReady = useRef(false);
  const pendingSeek = useRef(null);
  const lastPlayRequest = useRef(0);
  const lastPosition = useRef(initialTime);
  const instanceId = useRef(Symbol('playback'));
  const [visible, setVisible] = useState(!compact);
  const [activated, setActivated] = useState(false);
  const [state, setState] = useState(audioOnly ? 'idle' : 'loading');
  const [attempt, setAttempt] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(initialTime || 0);
  const [duration, setDuration] = useState(Number(record.duration) || 0);
  const [speed, setSpeed] = useState(1);
  const [audioMuted, setAudioMuted] = useState(Boolean(muted));
  const [mediaError, setMediaError] = useState('');
  const [slowPreview, setSlowPreview] = useState(false);
  useEffect(() => { if (!audioOnly && presentation === 'listen' && mediaRef.current) setCurrentTime(mediaRef.current.currentTime || 0); }, [audioOnly, presentation]);
  useEffect(() => {
    setAudioMuted(Boolean(muted));
  }, [muted]);

  useEffect(() => {
    setActivated(false);
    setState(audioOnly ? 'idle' : 'loading');
    setPlaying(false);
    setCurrentTime(initialTime || 0);
    setDuration(Number(record.duration) || 0);
    setVisible(!compact);
    playWhenReady.current = false;
    pendingSeek.current = null;
    setMediaError('');
    setSlowPreview(false);
  }, [url, audioOnly, compact]);

  useEffect(() => {
    const element = mediaRef.current;
    return () => {
      if (audioOnly)
        rememberPlaybackPosition(
          record.id,
          element?.readyState >= 1 ? element.currentTime : lastPosition.current,
        );
      element?.pause();
      if (audioOnly && element) {
        element.removeAttribute('src');
        element.load();
      }
    };
  }, [url, audioOnly]);

  useEffect(() => {
    if (audioOnly || !compact) return undefined;
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return undefined;
    }
    const node = containerRef.current;
    if (!node) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '120px 0px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [audioOnly, compact, url]);

  // Slow Drive responses are not proof of an unsupported file. Keep the
  // skeleton and expose an explicit retry instead of falsely labeling a
  // playable recording broken after a 20-second timeout.
  useEffect(() => {
    if (audioOnly || !visible || state !== 'loading') return undefined;
    const timeout = window.setTimeout(() => setSlowPreview(true), 20000);
    return () => window.clearTimeout(timeout);
  }, [audioOnly, visible, state, attempt]);

  useEffect(() => {
    const onOtherPlayback = (event) => {
      if (event.detail !== instanceId.current) mediaRef.current?.pause();
    };
    window.addEventListener('munnicato:audio-play', onOtherPlayback);
    return () => window.removeEventListener('munnicato:audio-play', onOtherPlayback);
  }, [audioOnly]);

  const startPlayback = () => {
    const media = mediaRef.current;
    if (!media) return;
    window.dispatchEvent(new CustomEvent('munnicato:audio-play', { detail: instanceId.current }));
    const outcome = media.play();
    if (outcome?.catch) {
      outcome.catch(() => {
        playWhenReady.current = false;
        setPlaying(false);
        // Browser gesture rules may reject an automatic start; another click works.
      });
    }
  };

  const toggleAudio = () => {
    const media = mediaRef.current;
    if (!media) return;
    if (!activated || state === 'error') {
      // React does not also assign src on re-render: one intentional click
      // produces one stream request (rather than a duplicate src reload).
      setActivated(true);
      setState('loading');
      setMediaError('');
      playWhenReady.current = false;
      media.preload = 'auto';
      if (state === 'error' || !media.getAttribute('src')) {
        media.src = url;
        media.load();
      }
      startPlayback();
      return;
    }
    if (media.paused) startPlayback();
    else media.pause();
  };

  useEffect(() => {
    if (audioOnly && playRequest && playRequest !== lastPlayRequest.current) {
      lastPlayRequest.current = playRequest;
      const frame = requestAnimationFrame(() => {
        if (mediaRef.current?.paused) toggleAudio();
      });
      return () => {
        cancelAnimationFrame(frame);
        lastPlayRequest.current = 0;
      };
    }
  }, [playRequest, url, audioOnly]);

  const onSeek = (value) => {
    const seconds = Number(value);
    if (!Number.isFinite(seconds)) return;
    if (!activated) {
      setActivated(true);
      setState('loading');
      playWhenReady.current = false;
      if (mediaRef.current) {
        mediaRef.current.preload = 'auto';
        mediaRef.current.src = url;
        mediaRef.current.load();
      }
    }
    if (mediaRef.current?.readyState >= 1) {
      mediaRef.current.currentTime = seconds;
      pendingSeek.current = null;
    } else {
      pendingSeek.current = seconds;
    }
    setCurrentTime(seconds);
  };

  useEffect(() => {
    const media = mediaRef.current;
    if (!audioOnly || !media || seekSeconds == null || !Number.isFinite(Number(seekSeconds)))
      return;
    setActivated(true);
    playWhenReady.current = true;
    if (!media.getAttribute('src')) {
      media.preload = 'auto';
      media.src = url;
      media.load();
    }
    if (media.readyState >= 1) {
      media.currentTime = Number(seekSeconds);
      setCurrentTime(Number(seekSeconds));
      playWhenReady.current = false;
      startPlayback();
    }
  }, [seekSeconds, audioOnly, url]);

  const safeDuration = Number.isFinite(duration) && duration > 0 ? duration : 0;
  const pending = audioOnly ? state === 'loading' : !visible || state === 'loading';
  const unavailable = state === 'error';

  if (audioOnly) {
    return (
      <div
        ref={containerRef}
        className={
          'recording-media recording-audio-player ' + (compact ? 'is-compact ' : '') + 'is-audio'
        }
        aria-busy={pending}
      >
        <audio
          key={url + ':' + attempt}
          ref={mediaRef}
          preload="none"
          controls={false}
          muted={audioMuted}
          controlsList="nodownload noplaybackrate noremoteplayback"
          disableRemotePlayback
          aria-label={'Audio: ' + record.title}
          onContextMenu={(event) => event.preventDefault()}
          onLoadedMetadata={(event) => {
            const element = event.currentTarget;
            const actual = Number(element.duration);
            if (Number.isFinite(actual) && actual > 0) setDuration(actual);
            const target =
              pendingSeek.current ??
              (seekSeconds != null && Number.isFinite(Number(seekSeconds))
                ? Number(seekSeconds)
                : initialTime > 0
                  ? initialTime
                  : null);
            if (target != null) {
              const safeTarget = Math.min(
                Math.max(0, target),
                Number.isFinite(actual) && actual > 0 ? actual : Math.max(0, target),
              );
              element.currentTime = safeTarget;
              lastPosition.current = safeTarget;
              setCurrentTime(safeTarget);
              pendingSeek.current = null;
            }
            onMediaElement?.(element);
          }}
          onCanPlay={(event) => {
            event.currentTarget.playbackRate = speed;
            setState('ready');
            if (playWhenReady.current) {
              playWhenReady.current = false;
              startPlayback();
            }
          }}
          onError={(event) => {
            const code = event.currentTarget.error?.code;
            setMediaError(
              code === 4
                ? 'The audio could not be opened. Check its file format or Drive access.'
                : code === 3
                  ? 'The recording could not be decoded.'
                  : 'The recording stream could not be loaded from Drive.',
            );
            setState('error');
            setPlaying(false);
            playWhenReady.current = false;
          }}
          onPlay={() => {
            window.dispatchEvent(
              new CustomEvent('munnicato:audio-play', { detail: instanceId.current }),
            );
            setPlaying(true);
          }}
          onPause={() => setPlaying(false)}
          onEnded={() => {
            setPlaying(false);
            playWhenReady.current = false;
          }}
          onTimeUpdate={(event) => {
            const position = event.currentTarget.currentTime || 0;
            lastPosition.current = position;
            rememberPlaybackPosition(record.id, position);
            setCurrentTime(position);
          }}
        />
        <div className="recording-audio-content">
          <div className="recording-audio-heading">
            <span className="recording-audio-symbol">
              <AudioLines size={20} />
            </span>
            <span className="recording-audio-heading-text">
              <strong>Voice playback</strong>
              <small>Private session · {clock(Math.round(safeDuration))}</small>
            </span>
            <label
              className="swap swap-rotate tooltip tooltip-left recording-audio-mute"
              data-tip={audioMuted ? 'Unmute recording' : 'Mute recording'}
            >
              <input
                type="checkbox"
                aria-label={audioMuted ? 'Unmute audio' : 'Mute audio'}
                checked={audioMuted}
                onChange={(event) => {
                  setAudioMuted(event.target.checked);
                  if (mediaRef.current) mediaRef.current.muted = event.target.checked;
                }}
              />
              <VolumeX size={17} className="swap-on" aria-hidden="true" />
              <Volume2 size={17} className="swap-off" aria-hidden="true" />
            </label>
          </div>
          <AudioWaveform
            record={record}
            duration={safeDuration}
            position={currentTime}
            onSeek={onSeek}
          />
          <div className="recording-audio-controls">
            <button
              type="button"
              className="recording-audio-play"
              onClick={toggleAudio}
              aria-label={
                playing ? 'Pause audio' : state === 'error' ? 'Retry audio' : 'Play audio'
              }
              aria-pressed={playing}
            >
              {pending ? (
                <span className="loading loading-ring loading-sm" />
              ) : playing ? (
                <Pause size={17} fill="currentColor" />
              ) : unavailable ? (
                <RefreshCw size={17} />
              ) : (
                <Play size={17} fill="currentColor" />
              )}
            </button>
            <span className="recording-audio-time" aria-label="Elapsed playback time">
              {clock(Math.floor(currentTime))}
            </span>
            <input
              className="recording-audio-seek"
              type="range"
              min="0"
              max={Math.max(safeDuration, currentTime, 1)}
              step="0.1"
              value={Math.min(currentTime, Math.max(safeDuration, currentTime, 1))}
              onChange={(event) => onSeek(event.target.value)}
              aria-label="Seek audio recording"
              disabled={pending || unavailable}
            />
            <span className="recording-audio-time" aria-label="Total recording time">
              {clock(Math.ceil(safeDuration))}
            </span>
            <button
              type="button"
              className="recording-audio-speed"
              aria-label="Change playback speed"
              onClick={() => {
                const next = speed === 1 ? 1.25 : speed === 1.25 ? 1.5 : 1;
                setSpeed(next);
                if (mediaRef.current) mediaRef.current.playbackRate = next;
              }}
            >
              {speed}×
            </button>
          </div>
          {unavailable && (
            <div className="recording-audio-error" role="alert">
              <AlertCircle size={15} className="shrink-0" />
              <span>
                {mediaError || 'Playback unavailable.'} Retry or open the recording in Drive.
              </span>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={
        'recording-media recording-video-player is-video ' +
        (presentation === 'listen' ? ' is-listening ' : '') +
        (compact ? 'is-compact ' : '') +
        (pending || unavailable ? 'is-pending' : '')
      }
      aria-busy={pending}
    >
      <video
        key={url + ':' + attempt}
        ref={mediaRef}
        src={visible ? url : undefined}
        controls={presentation !== 'listen'}
        playsInline
        muted={audioMuted}
        preload={autoLoad || compact ? 'auto' : 'metadata'}
        controlsList={
          compact ? 'nodownload noplaybackrate noremoteplayback' : 'nodownload noremoteplayback'
        }
        disablePictureInPicture
        disableRemotePlayback
        className="recording-video"
        aria-label={'Video recording: ' + record.title}
        onContextMenu={(event) => event.preventDefault()}
        onLoadedMetadata={(event) => {
          const element = event.currentTarget;
          if (Number.isFinite(element.duration)) setDuration(element.duration);
          if (initialTime > 0)
            element.currentTime = Math.min(initialTime, element.duration || initialTime);
          onMediaElement?.(element);
        }}
        onTimeUpdate={(event) => { if (presentation === 'listen') setCurrentTime(event.currentTarget.currentTime || 0); }}
        onPlay={() => {
          window.dispatchEvent(
            new CustomEvent('munnicato:audio-play', { detail: instanceId.current }),
          );
          setPlaying(true);
        }}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onLoadedData={(event) => {
          setState('ready');
          setMediaError('');
          setSlowPreview(false);
          onMediaElement?.(event.currentTarget);
        }}
        onCanPlay={(event) => {
          if (event.currentTarget.readyState >= 2) setState('ready');
        }}
        onError={(event) => {
          const code = event.currentTarget.error?.code;
          setMediaError(
            code === 4
              ? 'The video could not be opened. Check its file format or Drive access.'
              : code === 3
                ? 'The saved video could not be decoded.'
                : 'The recording stream was unavailable. Check your Drive access and retry.',
          );
          setState('error');
          setSlowPreview(false);
        }}
      />
      {presentation === 'listen' && !pending && !unavailable && (
        <div className="video-listen-controls">
          <AudioWaveform
            record={record}
            duration={safeDuration}
            position={currentTime}
            onSeek={(value) => {
              if (mediaRef.current) mediaRef.current.currentTime = value;
            }}
          />
          <div className="recording-audio-controls">
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() =>
                mediaRef.current?.paused ? startPlayback() : mediaRef.current?.pause()
              }
              aria-label={playing ? 'Pause audio' : 'Play audio'}
            >
              {playing ? <Pause size={17} /> : <Play size={17} />}
            </button>
            <span>{clock(Math.floor(currentTime))}</span>
            <input
              type="range"
              className="range range-primary range-xs flex-1"
              aria-label="Seek recording"
              min={0}
              max={safeDuration || 1}
              step={0.1}
              value={Math.min(currentTime, safeDuration || 1)}
              onChange={(event) => {
                if (mediaRef.current) mediaRef.current.currentTime = Number(event.target.value);
              }}
            />
            <span>{clock(Math.ceil(safeDuration))}</span>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              aria-label="Change playback speed"
              onClick={() => {
                const next = speed >= 1.5 ? 1 : speed + 0.25;
                setSpeed(next);
                if (mediaRef.current) mediaRef.current.playbackRate = next;
              }}
            >
              {speed}×
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-square btn-sm"
              aria-label={audioMuted ? 'Unmute' : 'Mute'}
              onClick={() => {
                setAudioMuted(!audioMuted);
                if (mediaRef.current) mediaRef.current.muted = !audioMuted;
              }}
            >
              {audioMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
            </button>
          </div>
        </div>
      )}
      {pending && (
        <div
          className="recording-preview-skeleton"
          role="status"
          aria-label="Preparing video preview"
        >
          <span className="recording-preview-play" aria-hidden="true">
            <Play size={19} fill="currentColor" />
          </span>
          <span className="recording-preview-progress" aria-hidden="true" />
          <span className="recording-preview-control" aria-hidden="true" />
          <span className="sr-only">Loading {record.title}</span>
          {slowPreview && (
            <div className="recording-preview-slow" role="status">
              <span>Preview is taking longer than expected.</span>
              <button
                type="button"
                className="btn btn-outline btn-xs"
                onClick={() => {
                  setSlowPreview(false);
                  setAttempt((value) => value + 1);
                }}
              >
                Retry preview
              </button>
            </div>
          )}
        </div>
      )}
      {unavailable && (
        <div className="recording-preview-error" role="alert">
          <AlertCircle size={20} aria-hidden="true" />
          <p>{mediaError || 'Video preview unavailable.'}</p>
          <div className="recording-preview-error-actions">
            <button
              type="button"
              className="btn btn-outline btn-xs"
              onClick={() => {
                setState('loading');
                setVisible(true);
                setMediaError('');
                setSlowPreview(false);
                setAttempt((value) => value + 1);
              }}
            >
              <RefreshCw size={14} /> Retry
            </button>
            {record.driveUrl && (
              <a
                href={record.driveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-ghost btn-xs"
              >
                Open in Drive <ExternalLink size={13} />
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
