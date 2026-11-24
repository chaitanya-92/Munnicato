// Media positions are session-local and bounded; never persisted across reloads.
const positions = new Map();
export function getPlaybackPosition(id) {
  return positions.get(id) || 0;
}
export function rememberPlaybackPosition(id, value) {
  if (!id || !Number.isFinite(value) || value < 0) return;
  positions.delete(id);
  if (positions.size >= 64) positions.delete(positions.keys().next().value);
  positions.set(id, value);
}

export function calculateWaveformPeaks(channels, count = 96) {
  if (!channels.length || !channels[0]?.length || !Number.isInteger(count) || count <= 0) return [];
  const length = channels[0].length;
  return Array.from({ length: count }, (_, index) => {
    const start = Math.floor((index * length) / count);
    const end = Math.min(length, Math.max(start + 1, Math.floor(((index + 1) * length) / count)));
    let peak = 0;
    for (const channel of channels) {
      for (let sample = start; sample < end; sample++) {
        const value = Math.abs(channel[sample]);
        if (Number.isFinite(value)) peak = Math.max(peak, value);
      }
    }
    return Math.min(1, peak);
  });
}

export function timecode(value) {
  const ms = Math.round(Math.max(0, Number.isFinite(value) ? value : 0) * 1000);
  return (
    String(Math.floor(ms / 60000)).padStart(2, '0') +
    ':' +
    String(Math.floor(ms / 1000) % 60).padStart(2, '0') +
    '.' +
    String(ms % 1000).padStart(3, '0')
  );
}
