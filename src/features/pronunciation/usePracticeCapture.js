import { useCallback, useEffect, useRef, useState } from 'react';

function stopTracks(stream) {
  stream?.getTracks().forEach((track) => track.stop());
}

// Preview only: no MediaRecorder, network upload, or camera permission on mount.
export default function usePracticeCapture() {
  const [stream, setStream] = useState(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const current = useRef(null);
  const request = useRef(0);
  const stop = useCallback(() => {
    request.current++;
    stopTracks(current.current);
    current.current = null;
    setStream(null);
    setPending(false);
  }, []);
  useEffect(
    () => () => {
      request.current++;
      stopTracks(current.current);
      current.current = null;
    },
    [],
  );
  async function start(kind) {
    stop();
    const id = ++request.current;
    setPending(true);
    setError('');
    try {
      if (!navigator.mediaDevices?.getUserMedia)
        throw new Error('Camera or microphone access requires HTTPS or localhost.');
      const next = await navigator.mediaDevices.getUserMedia({
        video:
          kind === 'camera'
            ? { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } }
            : false,
        audio:
          kind === 'microphone'
            ? { autoGainControl: false, noiseSuppression: false, echoCancellation: false }
            : false,
      });
      if (id !== request.current) {
        stopTracks(next);
        return;
      }
      current.current = next;
      setStream(next);
    } catch (cause) {
      if (id === request.current)
        setError(
          cause.name === 'NotAllowedError'
            ? 'Permission denied. Enable access in your browser and try again.'
            : cause.message || 'Unable to open the device.',
        );
    } finally {
      if (id === request.current) setPending(false);
    }
  }
  return { stream, pending, error, start, stop };
}
