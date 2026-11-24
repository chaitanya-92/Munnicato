import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { DEFAULT_PRACTICE_SECONDS as MAX_SECONDS } from '../config/mediaCapture.js';
const AUDIO_TYPES = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm', 'audio/ogg'];

export default function useVoiceRecorder() {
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

  const stop = useCallback(() => {
    clearInterval(intervalRef.current);
    setPhase((current) => (current === 'recording' ? 'processing' : current));
    if (recorderRef.current?.state === 'recording') {
      recorderRef.current.stop();
    }
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setStream(null);
  }, []);

  const start = async () => {
    if (recorderRef.current?.state === 'recording') return;
    const request = ++requestRef.current;
    setPhase('starting');
    setError('');
    setAudioBlob(null);
    setElapsed(0);
    elapsedRef.current = 0;
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      setError('Microphone recording requires a supported browser and HTTPS or localhost.');
      setPhase('idle');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true },
        video: false,
      });
      if (!mountedRef.current || request !== requestRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      streamRef.current = stream;
      setStream(stream);

      const mimeType = AUDIO_TYPES.find((type) => MediaRecorder.isTypeSupported(type));
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : {});
      chunksRef.current = [];
      recorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data.size) chunksRef.current.push(event.data);
      };
      recorder.onstop = () => {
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
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      setStream(null);
      setError(cause?.message || 'Could not open the microphone.');
      setPhase('idle');
    }
  };

  const reset = () => {
    requestRef.current += 1;
    stop();
    setAudioBlob(null);
    setElapsed(0);
    elapsedRef.current = 0;
    setPhase('idle');
  };

  const previewUrl = useMemo(
    () => (audioBlob ? URL.createObjectURL(audioBlob) : null),
    [audioBlob],
  );

  useEffect(
    () => () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    },
    [previewUrl],
  );

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      requestRef.current += 1;
      clearInterval(intervalRef.current);
      if (recorderRef.current?.state === 'recording') {
        recorderRef.current.stop();
      }
      streamRef.current?.getTracks().forEach((track) => track.stop());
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
