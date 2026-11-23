import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_LEARNING_SETTINGS,
  NUDGE_INTERVALS,
  LEARNING_CARDS,
  validateLearningSettings,
  normalizeLearningSettings,
  activeLearningCards,
} from '../src/config/learningNudges.js';

test('recurring on-screen learning suggestions are disabled by default', () => {
  assert.equal(DEFAULT_LEARNING_SETTINGS.enabled, false);
  assert.equal(DEFAULT_LEARNING_SETTINGS.pauseDuringRecording, true);
  assert.ok(NUDGE_INTERVALS.includes(DEFAULT_LEARNING_SETTINGS.intervalSeconds));
});

test('all learning cards have helpful meaning and realistic usage examples', () => {
  assert.ok(LEARNING_CARDS.length >= 55);
  assert.equal(new Set(LEARNING_CARDS.map((item) => item.id)).size, LEARNING_CARDS.length);
  for (const kind of ['words', 'phrases', 'questions']) {
    assert.ok(LEARNING_CARDS.some((item) => item.kind === kind));
  }
  for (const card of LEARNING_CARDS) {
    assert.ok(card.title.length > 2);
    assert.ok(card.meaning.length > 8);
    assert.ok(card.example.length > 8);
  }
});

test('settings normalize safely and reject unsupported fields or values', () => {
  const saved = validateLearningSettings({
    enabled: true,
    words: false,
    phrases: true,
    questions: false,
    presentation: 'ticker',
    intervalSeconds: 20,
    displaySeconds: 7,
  });
  assert.equal(saved.enabled, true);
  assert.equal(saved.words, false);
  assert.equal(saved.presentation, 'ticker');
  assert.ok(activeLearningCards(saved).every((item) => item.kind === 'phrases'));
  assert.equal(normalizeLearningSettings({ ...saved, updatedAt: '2026-11-23' }).enabled, true);
  for (const bad of [
    null,
    [],
    { enabled: 'true' },
    { intervalSeconds: 1 },
    { intervalSeconds: '20' },
    { displaySeconds: 100 },
    { presentation: 'popup-script' },
    { words: false, phrases: false, questions: false, enabled: true },
    { userId: 'other-account' },
  ]) {
    assert.throws(() => validateLearningSettings(bad));
  }
});
