/**
 * Lightweight audio analysis: no external provider, no invented emotions,
 * no estimation of eye contact, confidence or speaker identity.
 * Results are approximate because the energy threshold adapts to each file.
 */
const rms = (samples, from, to) => {
  let sum = 0;
  for (let i = from; i < to; i += 1) sum += samples[i] * samples[i];
  return Math.sqrt(sum / Math.max(1, to - from));
};

export function measurePcm(samples, sampleRate) {
  if (!samples?.length || !Number.isFinite(sampleRate) || sampleRate <= 0) return null;
  const step = Math.max(1, Math.round(sampleRate * 0.05));
  const levels = [];
  for (let i = 0; i < samples.length; i += step) {
    levels.push(rms(samples, i, Math.min(samples.length, i + step)));
  }
  if (!levels.length) return null;

  const ordered = [...levels].sort((a, b) => a - b);
  const percentile = (pct) => ordered[Math.floor((ordered.length - 1) * pct)];
  const noise = percentile(0.15);
  const high = percentile(0.9);
  const threshold = Math.max(0.006, noise * 2.5, high * 0.09);
  const active = levels.map((level) => level >= threshold && high >= 0.01);
  const duration = samples.length / sampleRate;
  const frameTime = duration / levels.length;

  const runs = [];
  for (let i = 0; i < active.length;) {
    let end = i + 1;
    while (end < active.length && active[end] === active[i]) end += 1;
    runs.push({
      active: active[i],
      start: i * frameTime,
      end: Math.min(duration, end * frameTime),
    });
    i = end;
  }
  const voiced = runs.filter((run) => run.active && run.end - run.start >= 0.1);
  const pauses = runs
    .filter(
      (run, index) =>
        !run.active &&
        run.end - run.start >= 0.3 &&
        runs.slice(0, index).some((other) => other.active) &&
        runs.slice(index + 1).some((other) => other.active),
    )
    .map((run) => ({
      start: +run.start.toFixed(2),
      end: +run.end.toFixed(2),
      duration: +(run.end - run.start).toFixed(2),
    }))
    .slice(0, 1000);
  const speechSeconds = voiced.reduce((sum, run) => sum + (run.end - run.start), 0);
  const voicedLevels = levels.filter((_, index) => active[index]);
  const average = voicedLevels.length
    ? voicedLevels.reduce((sum, value) => sum + value, 0) / voicedLevels.length
    : 0;
  const variance = voicedLevels.length
    ? voicedLevels.reduce((sum, value) => sum + (value - average) ** 2, 0) / voicedLevels.length
    : 0;

  return {
    source: 'browser-webaudio-heuristic',
    durationSeconds: +duration.toFixed(2),
    estimatedSpeechSeconds: +speechSeconds.toFixed(2),
    estimatedPauseCount: pauses.length,
    estimatedPauseSeconds: +pauses.reduce((sum, pause) => sum + pause.duration, 0).toFixed(2),
    pauses,
    relativeLoudnessVariation: average > 0 ? +(Math.sqrt(variance) / average).toFixed(3) : null,
    pitchVariation: null,
    method: '50ms RMS windows, adaptive energy threshold; not a validated voice activity detector',
  };
}

export async function measureAudioBlob(blob) {
  if (!blob || !blob.size || !window.AudioContext) return null;
  const context = new AudioContext();
  try {
    const buffer = await context.decodeAudioData((await blob.arrayBuffer()).slice(0));
    const samples = new Float32Array(buffer.length);
    for (let channel = 0; channel < buffer.numberOfChannels; channel += 1) {
      const data = buffer.getChannelData(channel);
      for (let i = 0; i < samples.length; i += 1) samples[i] += data[i] / buffer.numberOfChannels;
    }
    return measurePcm(samples, buffer.sampleRate);
  } catch {
    return null;
  } finally {
    await context.close().catch(() => {});
  }
}
