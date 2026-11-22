import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, Play, RefreshCw } from 'lucide-react';

/**
 * An authenticated recording is initially served by the streaming endpoint.
 * If the browser cannot read its metadata (a common Drive/WebM symptom),
 * recover by obtaining the complete object as a local blob URL.
 * A large file continues streaming rather than buffering into JS memory.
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
  const [phase, setPhase] = useState('idle');
  const [message, setMessage] = useState('');
  const mediaRef = useRef(null);
  const objectUrl = useRef(null);
  const abortRef = useRef(null);

  useEffect(() => {
    setSource(url);
    setPhase('idle');
    setMessage('');
    return () => {
      abortRef.current?.abort();
      if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
      objectUrl.current = null;
    };
  }, [url]);

  const fetchForPlayback = async () => {
    abortRef.current?.abort();
    abortRef.current = new AbortController();
    setPhase('loading');
    setMessage('');
    try {
      const response = await fetch(url, {
        credentials: 'same-origin',
        signal: abortRef.current.signal,
      });
      if (!response.ok) {
        throw new Error(
          response.status === 401
            ? 'Sign in again to play this recording.'
            : 'Recording could not be loaded (HTTP ' + response.status + ').',
        );
      }
      const size = Number(response.headers.get('content-length') || 0);
      // Avoid buffering potentially huge recordings in browser JavaScript.
      if (size > 80 * 1024 * 1024) {
        setSource(url);
        setPhase('ready');
        setMessage('Large recording: streaming directly from Drive.');
        return;
      }
      const data = await response.blob();
      if (!data.size) throw new Error('Google Drive returned an empty recording.');
      if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
      const blob = new Blob([data], {
        type: record.mime || data.type || (audioOnly ? 'audio/webm' : 'video/webm'),
      });
      const localUrl = URL.createObjectURL(blob);
      objectUrl.current = localUrl;
      setSource(localUrl);
      setPhase('ready');
    } catch (error) {
      if (error.name === 'AbortError') return;
      setPhase('error');
      setMessage(error.message || 'Unable to load recording. Please retry.');
    }
  };

  useEffect(() => {
    if (autoLoad) fetchForPlayback();
    // fetchForPlayback depends on record only; run on source identity change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url, autoLoad]);

  const onFailure = () => {
    const failure = mediaRef.current?.error;
    if (phase === 'loading') return;
    if (source === url) {
      fetchForPlayback();
    } else {
      setPhase('error');
      setMessage(
        failure?.code === 4
          ? 'This recording uses a video or audio codec your browser cannot play. Open it in Google Drive.'
          : 'The saved recording could not be decoded. Try again or open it in Drive.',
      );
    }
  };

  const MediaTag = audioOnly ? 'audio' : 'video';
  useEffect(() => {
    if (!mediaRef.current || seekSeconds == null || !Number.isFinite(Number(seekSeconds))) return;
    try {
      mediaRef.current.currentTime = Number(seekSeconds);
    } catch {
      /* Metadata not ready yet. */
    }
  }, [seekSeconds, source]);
  return (
    <div className={'recording-media' + (compact ? ' is-compact' : '')}>
      <MediaTag
        key={source}
        ref={mediaRef}
        src={source}
        controls
        playsInline
        muted={muted}
        preload={autoLoad ? 'auto' : 'metadata'}
        className={audioOnly ? 'recording-audio' : 'recording-video'}
        aria-label={
          (audioOnly ? 'Play voice recording: ' : 'Play video recording: ') + record.title
        }
        onError={onFailure}
        onLoadedMetadata={(event) => {
          if (seekSeconds != null && Number.isFinite(Number(seekSeconds))) {
            try {
              event.currentTarget.currentTime = Number(seekSeconds);
            } catch {
              /* Seekable ranges not ready. */
            }
          }
          onMediaElement?.(event.currentTarget);
          setPhase('ready');
          setMessage('');
        }}
        onStalled={() => {
          if (source === url && phase !== 'loading')
            setMessage('Streaming from Drive is slow. Use Load recording to retry.');
        }}
      />
      {phase === 'loading' && (
        <div className="recording-media-loading" role="status">
          <span className="loading loading-spinner loading-sm" />
          Loading recording…
        </div>
      )}
      {phase === 'error' && (
        <div className="recording-media-problem" role="alert">
          <AlertCircle size={16} />
          <span>{message}</span>
          <button type="button" className="btn btn-outline btn-xs" onClick={fetchForPlayback}>
            <RefreshCw size={13} /> Retry
          </button>
        </div>
      )}
      {phase !== 'loading' && phase !== 'error' && (
        <button
          type="button"
          className="recording-media-reload"
          onClick={fetchForPlayback}
          aria-label={compact ? 'Load recording preview' : 'Load recording'}
        >
          <Play size={14} />{' '}
          {compact ? 'Load preview' : phase === 'ready' ? 'Reload recording' : 'Load recording'}
        </button>
      )}
    </div>
  );
}
