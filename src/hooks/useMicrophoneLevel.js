import { useEffect, useState } from 'react';

/** Lightweight monitor for the ALREADY authorised MediaStream.
 * It never calls getUserMedia or creates a second capture pipeline.
 */
function useMicrophoneLevel(stream, enabled, barRef) {
  const [available, setAvailable] = useState(false);

  useEffect(() => {
    const audioTrack = stream?.getAudioTracks().find((track) => track.readyState === 'live');
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!audioTrack || !AudioContextClass || !enabled) {
      setAvailable(false);
      if (barRef.current) barRef.current.style.setProperty('--studio-mic-level', '0');
      return undefined;
    }

    let context;
    let source;
    let analyser;
    let frame = 0;
    let active = true;
    let lastMeasurement = 0;

    try {
      context = new AudioContextClass();
      source = context.createMediaStreamSource(stream);
      analyser = context.createAnalyser();
      analyser.fftSize = 512;
      source.connect(analyser);
      const samples = new Uint8Array(analyser.fftSize);
      setAvailable(true);
      const sample = (time) => {
        if (!active) return;
        // Keep the meter smooth without running an FFT waveform RMS loop on
        // every animation frame. Sampling at ~16fps is enough for this visual.
        frame = window.requestAnimationFrame(sample);
        if (document.hidden || time - lastMeasurement < 60) return;
        lastMeasurement = time;
        analyser.getByteTimeDomainData(samples);
        let power = 0;
        for (let i = 0; i < samples.length; i += 1) {
          const centered = (samples[i] - 128) / 128;
          power += centered * centered;
        }
        const rms = Math.sqrt(power / samples.length);
        const level = Math.min(1, Math.max(0, (rms - 0.012) * 9));
        barRef.current?.style.setProperty('--studio-mic-level', String(level));
      };
      context.resume().catch(() => {});
      frame = window.requestAnimationFrame(sample);
    } catch {
      setAvailable(false);
    }
    return () => {
      active = false;
      window.cancelAnimationFrame(frame);
      source?.disconnect();
      analyser?.disconnect();
      context?.close().catch(() => {});
      barRef.current?.style.setProperty('--studio-mic-level', '0');
    };
  }, [stream, enabled, barRef]);

  return available;
}


export default useMicrophoneLevel;
