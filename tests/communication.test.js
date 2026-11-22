import test from 'node:test';
import assert from 'node:assert/strict';

import {
  dailyLearning,
  localDateKey,
  WORDS,
  QUESTION_SKILLS,
} from '../src/config/dailyLearning.js';
import { transcriptSegments, transcriptFindings } from '../server/coach.js';
import { normalizeAudioAnalysis } from '../server/audio.js';
import { measurePcm } from '../src/lib/audioAnalysis.js';

test('daily study is deterministic, useful and changes across days', () => {
  const a = dailyLearning('2026-11-22');
  const b = dailyLearning('2026-11-22');
  const c = dailyLearning('2026-11-23');
  assert.deepEqual(a, b);
  assert.equal(a.words.length, 3);
  assert.notDeepEqual(a.words, c.words);
  assert.ok(WORDS.length >= 20);
  assert.ok(QUESTION_SKILLS.length >= 10);
  assert.match(a.question.example, /\S/);
});

test('local date key always has a YYYY-MM-DD structure', () => {
  assert.equal(localDateKey(new Date(2026, 10, 22)), '2026-11-22');
});

test('timestamped transcript segments omit invalid timestamps', () => {
  const segments = transcriptSegments([
    { start: 0.2, end: 2.3, text: 'Um, this is an example.' },
    { start: -1, end: 3, text: 'Invalid' },
    { start: 6, end: 5, text: 'Backwards' },
    { start: 3.1, end: 4, text: '' },
  ]);
  assert.equal(segments.length, 1);
  assert.deepEqual(segments[0], {
    id: 0,
    start: 0.2,
    end: 2.3,
    text: 'Um, this is an example.',
  });
  const findings = transcriptFindings(segments);
  assert.equal(findings.length, 1);
  assert.equal(findings[0].timestamp, 0.2);
  assert.equal(findings[0].measurement.source, 'transcript');
});

test('audio analysis only accepts bounded, plausible numeric data', () => {
  assert.equal(normalizeAudioAnalysis('{oops'), null);
  assert.equal(
    normalizeAudioAnalysis(JSON.stringify({ source: 'fake', durationSeconds: 10 })),
    null,
  );
  const normalized = normalizeAudioAnalysis(
    JSON.stringify({
      source: 'browser-webaudio-heuristic',
      durationSeconds: 10,
      estimatedSpeechSeconds: 5,
      relativeLoudnessVariation: 0.3,
      pauses: [
        { start: 3, end: 4, duration: 1 },
        { start: 9, end: 8 },
      ],
    }),
  );
  assert.equal(normalized.estimatedPauseCount, 1);
  assert.equal(normalized.estimatedPauseSeconds, 1);
  assert.equal(normalized.pitchVariation, null);
});

test('silent audio does not imply speaking activity or emotion', () => {
  const data = measurePcm(new Float32Array(16000), 16000);
  assert.equal(data.estimatedSpeechSeconds, 0);
  assert.equal(data.estimatedPauseCount, 0);
  assert.equal(data.pitchVariation, null);
});
