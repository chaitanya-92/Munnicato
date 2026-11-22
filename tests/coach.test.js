import test from 'node:test';
import assert from 'node:assert/strict';
import { metrics, safeReport, MODES } from '../server/coach.js';
test('five daily modes', () =>
  assert.deepEqual(
    MODES.slice(0, 5).map((x) => x.id),
    ['reading', 'impromptu', 'story', 'persuasion', 'executive'],
  ));
test('speech metrics', () => assert.equal(metrics('Um I mean a short test', 60).fillerCount, 2));
test('scores validated', () => assert.equal(safeReport({ clarity: 200 }).scores.clarity, 100));
