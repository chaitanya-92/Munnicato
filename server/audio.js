/** Validate approximate measurements derived locally from recorded audio. */
export function normalizeAudioAnalysis(input) {
  if (typeof input !== 'string' || !input.trim() || input.length > 80000) return null;
  let value;
  try {
    value = JSON.parse(input);
  } catch {
    return null;
  }
  if (!value || value.source !== 'browser-webaudio-heuristic') return null;
  const number = (v, max = 1e6) =>
    typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= max ? v : null;
  const durationSeconds = number(value.durationSeconds, 1800);
  if (durationSeconds == null) return null;
  const pauses = Array.isArray(value.pauses)
    ? value.pauses.slice(0, 1000).flatMap((pause) => {
        const start = number(pause?.start, durationSeconds);
        const end = number(pause?.end, durationSeconds);
        return start != null && end != null && end >= start
          ? [{ start, end, duration: +(end - start).toFixed(2) }]
          : [];
      })
    : [];
  return {
    source: 'browser-webaudio-heuristic',
    method: '50ms RMS energy threshold; unvalidated speech/silence approximation',
    durationSeconds,
    estimatedSpeechSeconds: number(value.estimatedSpeechSeconds, durationSeconds),
    estimatedPauseCount: pauses.length,
    estimatedPauseSeconds: +pauses.reduce((sum, pause) => sum + pause.duration, 0).toFixed(2),
    pauses,
    relativeLoudnessVariation: number(value.relativeLoudnessVariation, 100),
    pitchVariation: null,
  };
}
