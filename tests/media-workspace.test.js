import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateWaveformPeaks,
  timecode,
  rememberPlaybackPosition,
  getPlaybackPosition,
} from '../src/lib/mediaWorkspace.js';

test('waveform peaks reflect actual channel samples rather than decorative amplitudes', () => {
  assert.deepEqual(calculateWaveformPeaks([new Float32Array([0, -0.5, 0.25, 0])], 2), [0.5, 0.25]);
  assert.deepEqual(
    calculateWaveformPeaks([new Float32Array([0, 0]), new Float32Array([0.75, 0])], 2),
    [0.75, 0],
  );
  assert.deepEqual(calculateWaveformPeaks([new Float32Array([0, 0, 0, 0])], 2), [0, 0]);
  assert.deepEqual(calculateWaveformPeaks([], 2), []);
});

test('editor timecodes preserve milliseconds and handle rollover', () => {
  assert.equal(timecode(1.125), '00:01.125');
  assert.equal(timecode(59.9999), '01:00.000');
  assert.equal(timecode(Infinity), '00:00.000');
});

test('playback position survives workspace handoff and rejects invalid values', () => {
  rememberPlaybackPosition('voice-a', 12.25);
  rememberPlaybackPosition('voice-a', NaN);
  assert.equal(getPlaybackPosition('voice-a'), 12.25);
  assert.equal(getPlaybackPosition('voice-b'), 0);
});
