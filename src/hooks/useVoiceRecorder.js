import {requestMedia,mediaPermissionMessage} from '../lib/mediaPermissions.js';
import { stopTracks, preferredRecorderMime } from '../lib/mediaTracks.js';
import { useCallback, useEffect, useRef, useState } from 'react';
import useBlobUrl from './useBlobUrl.js';

import { DEFAULT_PRACTICE_SECONDS, VOICE_CAPTURE_MIMES as AUDIO_TYPES } from '../config/mediaCapture.js';

export default function useVoiceRecorder({maxSeconds=DEFAULT_PRACTICE_SECONDS}={}) {
  const MAX_SECONDS=Math.max(30,Math.min(900,Number(maxSeconds)||DEFAULT_PRACTICE_SECONDS));
  const [phase, setPhase] = useState('idle');
  const [elapsed, setElapsed] = useState(0);
  const [audioBlob, setAudioBlob] = useState(null);
  // Expose the existing authorized MediaStream to visualization only.
  // The recorder remains the sole owner of getUserMedia and the tracks.
  const [stream, setStream] = useState(null);
  const [error, setError] = useState('');
  const recorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);
  const intervalRef = useRef(null);
  const startRef = useRef(0);
  const elapsedRef = useRef(0);
  const mountedRef = useRef(true);
  const requestRef = useRef(0);
  const startingRef = useRef(false);

  const stop = useCallback(() => {
    clearInterval(intervalRef.current);
    setPhase((current) => (current === 'recording' ? 'processing' : current));
    if (recorderRef.current?.state === 'recording') {
      const finalSeconds = Math.min(MAX_SECONDS, Math.max(1, Math.round((Date.now() - startRef.current) / 1000)));
      elapsedRef.current = finalSeconds;
      setElapsed(finalSeconds);
      recorderRef.current.stop();
    }
    stopTracks(streamRef.current);
    streamRef.current = null;
    setStream(null);
  }, [MAX_SECONDS]);

  const start = async () => {
    if (startingRef.current || recorderRef.current?.state === 'recording' || phase === 'processing' || phase === 'review') return;
    startingRef.current = true;
    const request = ++requestRef.current;
    setPhase('starting');
    setError('');
    setAudioBlob(null);
    setElapsed(0);
    elapsedRef.current = 0;
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      setError('Microphone recording requires a supported browser and HTTPS or localhost.');
      setPhase('idle');
      startingRef.current = false;
      return;
    }

    try {
      const stream = await requestMedia({
        audio: { echoCancellation: true, noiseSuppression: true },
        video: false,
      },{isCurrent:()=>mountedRef.current&&request===requestRef.current});
      if (!mountedRef.current || request !== requestRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      streamRef.current = stream;
      setStream(stream);

      const mimeType = preferredRecorderMime(AUDIO_TYPES);
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : {});
      chunksRef.current = [];
      recorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (request !== requestRef.current || !mountedRef.current) return;
        if (event.data.size) chunksRef.current.push(event.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach(track => track.stop());
        if (request !== requestRef.current || !mountedRef.current) return;
        clearInterval(intervalRef.current);
        recorderRef.current = null;
        streamRef.current = null;
        setStream(null);
        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType || 'audio/webm',
        });
        if (blob.size > 0) {
          setAudioBlob(blob);
          setPhase('review');
        } else {
          setError('No audio was captured. Please try again.');
          setPhase('idle');
        }
        stream.getTracks().forEach((track) => track.stop());
      };
      recorder.onerror = () => {
        if (request !== requestRef.current || !mountedRef.current) return;
        setError('The audio recording failed. Please try again.');
        stop();
      };

      startRef.current = Date.now();
      recorder.start(1000);
      setPhase('recording');
      intervalRef.current = setInterval(() => {
        const next = Math.min(MAX_SECONDS, Math.floor((Date.now() - startRef.current) / 1000));
        elapsedRef.current = next;
        setElapsed(next);
        if (next >= MAX_SECONDS) stop();
      }, 250);
    } catch (cause) {
      if (!mountedRef.current || request !== requestRef.current) return;
      stopTracks(streamRef.current);
      streamRef.current = null;
      setStream(null);
      setError(mediaPermissionMessage(cause,['microphone']));
      setPhase('idle');
    } finally {
      if (request === requestRef.current) startingRef.current = false;
    }
  };

  const reset = () => {
    requestRef.current += 1;
    startingRef.current = false;
    stop();
    setAudioBlob(null);
    setElapsed(0);
    elapsedRef.current = 0;
    setPhase('idle');
  };

  const previewUrl = useBlobUrl(audioBlob);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      startingRef.current = false;
      requestRef.current += 1;
      clearInterval(intervalRef.current);
      if (recorderRef.current?.state === 'recording') {
        recorderRef.current.stop();
      }
      stopTracks(streamRef.current);
    };
  }, []);

  return {
    phase,
    elapsed,
    audioBlob,
    previewUrl,
    error,
    setError,
    start,
    stop,
    reset,
    stream,
    maxSeconds: MAX_SECONDS,
  };
}
