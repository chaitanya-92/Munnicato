import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AlertCircle, ExternalLink, Play, RefreshCw } from 'lucide-react';

const MAX_FALLBACK_BYTES = 80 * 1024 * 1024;

/**
 * Stream private recordings from the authenticated endpoint first. Keep the
 * native player hidden until the first video frame (or audio metadata) is ready,
 * so browser loading spinners and empty 0:00 controls never flash in the library.
 * If streaming fails, retry once using a bounded, local blob.
 */
export default function RecordingMedia({
  record,
  audioOnly = false,
  muted = false,
  compact = false,
  autoLoad = false,
  seekSeconds = null,
  onMediaElement,
}) {
  const url = '/api/recordings/' + encodeURIComponent(record.id) + '/media';
  const [source, setSource] = useState(url);
  const [phase, setPhase] = useState('loading');
  const [visible, setVisible] = useState(!compact);
  const [message, setMessage] = useState('');
  const containerRef = useRef(null);
  const mediaRef = useRef(null);
  const objectUrl = useRef(null);
  const abortRef = useRef(null);
  const requestId = useRef(0);
  const fallbackAttempted = useRef(false);

  useEffect(() => {
    setSource(url);
    setPhase('loading');
    setMessage('');
    fallbackAttempted.current = false;
    return () => {
      requestId.current += 1;
      abortRef.current?.abort();
      if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
      objectUrl.current = null;
    };
  }, [url]);

  // Only request previews within/near the viewport. A library with many
  // recordings must not open a Drive stream for every off-screen card at once.
  useEffect(() => {
    if (!compact) {
      setVisible(true);
      return undefined;
    }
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
      { rootMargin: '240px 0px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [compact, url]);

  const fetchForPlayback = useCallback(async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const request = ++requestId.current;
    fallbackAttempted.current = true;
    setVisible(true);
    setPhase('recovering');
    setMessage('');
    try {
      const response = await fetch(url, {
        credentials: 'same-origin',
        signal: controller.signal,
      });
      if (!response.ok) {
        throw new Error(
          response.status === 401
            ? 'Your session expired. Sign in again to play this recording.'
            : 'Recording could not be loaded (HTTP ' + response.status + ').',
        );
      }
      const declaredSize = Number(response.headers.get('content-length') || 0);
      if (declaredSize > MAX_FALLBACK_BYTES) {
        throw new Error('This recording is too large for a playback retry. Open it in Drive.');
      }

      // Enforce the limit even if the server omits Content-Length. Avoid
      // buffering arbitrarily large private video files into browser memory.
      const chunks = [];
      let size = 0;
      if (response.body?.getReader) {
        const reader = response.body.getReader();
        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            size += value.byteLength;
            if (size > MAX_FALLBACK_BYTES) {
              await reader.cancel();
              throw new Error('Recording exceeds the browser retry limit. Open it in Drive.');
            }
            chunks.push(value);
          }
        } finally {
          reader.releaseLock();
        }
      } else {
        const blob = await response.blob();
        size = blob.size;
        if (size > MAX_FALLBACK_BYTES)
          throw new Error('Recording exceeds the browser retry limit. Open it in Drive.');
        chunks.push(blob);
      }
      if (!size) throw new Error('Google Drive returned an empty recording.');
      if (request !== requestId.current) return;
      const blob = new Blob(chunks, {
        type:
          record.mime ||
          response.headers.get('content-type') ||
          (audioOnly ? 'audio/webm' : 'video/webm'),
      });
      const localUrl = URL.createObjectURL(blob);
      if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
      objectUrl.current = localUrl;
      setSource(localUrl);
      // Remain in the skeleton state until the local media really decodes.
    } catch (error) {
      if (error.name === 'AbortError' || request !== requestId.current) return;
      setPhase('error');
      setMessage(error.message || 'Unable to load recording. Please retry.');
    }
  }, [url, record.mime, audioOnly]);

  // Neither a failed stream nor a stalled decode should leave an endless
  // skeleton. Attempt the bounded fallback once, then offer a useful retry.
  useEffect(() => {
    if (!visible || (phase !== 'loading' && phase !== 'recovering')) return undefined;
    const timer = window.setTimeout(
      () => {
        if (phase === 'loading' && !fallbackAttempted.current) {
          void fetchForPlayback();
        } else {
          abortRef.current?.abort();
          setPhase('error');
          setMessage('This preview is taking too long to load. Retry or open it in Drive.');
        }
      },
      phase === 'loading' ? 18000 : 30000,
    );
    return () => window.clearTimeout(timer);
  }, [visible, phase, source, fetchForPlayback]);

  const seek = (element) => {
    if (seekSeconds == null || !Number.isFinite(Number(seekSeconds))) return;
    try {
      element.currentTime = Number(seekSeconds);
    } catch {
      // Seekable ranges may not be available before metadata is parsed.
    }
  };

  useEffect(() => {
    if (mediaRef.current && phase === 'ready') seek(mediaRef.current);
  }, [seekSeconds, source, phase]);

  const onReady = (element) => {
    setPhase('ready');
    setMessage('');
    onMediaElement?.(element);
  };

  const onFailure = () => {
    if (phase === 'recovering' && source === url) return;
    if (source === url && !fallbackAttempted.current) {
      void fetchForPlayback();
    } else {
      const unsupported = mediaRef.current?.error?.code === 4;
      setPhase('error');
      setMessage(
        unsupported
          ? 'Your browser cannot decode this recording. Try opening it in Drive.'
          : 'This recording could not be played. Retry or open it in Drive.',
      );
    }
  };

  const loading = !visible || phase === 'loading' || phase === 'recovering';
  const unavailable = phase === 'error';
  const MediaTag = audioOnly ? 'audio' : 'video';

  return (
    <div
      ref={containerRef}
      className={
        'recording-media' +
        (compact ? ' is-compact' : '') +
        (audioOnly ? ' is-audio' : ' is-video') +
        (loading || unavailable ? ' is-pending' : '')
      }
      aria-busy={loading}
    >
      <MediaTag
        key={source}
        ref={mediaRef}
        src={visible ? source : undefined}
        controls
        playsInline
        muted={muted}
        preload={autoLoad || compact ? 'auto' : 'metadata'}
        className={audioOnly ? 'recording-audio' : 'recording-video'}
        aria-label={
          (audioOnly ? 'Play voice recording: ' : 'Play video recording: ') + record.title
        }
        onError={onFailure}
        onLoadedMetadata={(event) => {
          seek(event.currentTarget);
          if (audioOnly || event.currentTarget.readyState >= 2) onReady(event.currentTarget);
        }}
        onLoadedData={(event) => onReady(event.currentTarget)}
        onCanPlay={(event) => onReady(event.currentTarget)}
      />
      {loading && (
        <div
          className="recording-preview-skeleton"
          role="status"
          aria-label="Preparing recording preview"
        >
          {audioOnly ? (
            <div className="recording-preview-audio-track" aria-hidden="true">
              <span />
              <span />
            </div>
          ) : (
            <>
              <span className="recording-preview-play" aria-hidden="true">
                <Play size={19} fill="currentColor" />
              </span>
              <span className="recording-preview-progress" aria-hidden="true" />
              <span className="recording-preview-control" aria-hidden="true" />
            </>
          )}
          <span className="sr-only">Loading {record.title}</span>
        </div>
      )}
      {unavailable && (
        <div className="recording-preview-error" role="alert">
          <AlertCircle size={19} aria-hidden="true" />
          <p>{message}</p>
          <div className="recording-preview-error-actions">
            <button type="button" className="btn btn-outline btn-xs" onClick={fetchForPlayback}>
              <RefreshCw size={13} /> Retry
            </button>
            {record.driveUrl && (
              <a
                href={record.driveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-ghost btn-xs"
              >
                Drive <ExternalLink size={13} />
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
