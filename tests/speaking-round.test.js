import test from 'node:test';
import assert from 'node:assert/strict';
import { tracks } from '../src/data/conversationRounds.js';
import {
  completedRound,
  recentPractice,
  roundSeconds,
  suggestedTrack,
  suggestedFocus,
  suggestedOffset,
  sceneFor,
} from '../src/config/speakingRound.js';
import { reviewCard, nextDeck, dueCards } from '../src/config/dailyRecall.js';
import { activityCounts, closeTrainingDay } from '../src/config/journeyFlow.js';
import { TRAINING_TASKS } from '../src/config/dailyTraining.js';

const day = { number: 1, goal: 'professional', focus: 'delivery', progress: {} };
const turns = [
  { seconds: 45, mode: 'timer' },
  { seconds: 22, mode: 'mic' },
  { seconds: 33, mode: 'mic' },
];
const input = {
  id: 'practice-001',
  track: 'interview',
  offset: 0,
  focus: 'point',
  outcome: 'harder',
  turns,
};
const now = '2026-12-12T10:00:00Z';
test('default rotation uses each available scene before repeating for a single goal', () => {
  for (const [goal, count] of Object.entries({
    general: 32,
    professional: 16,
    social: 8,
    presentation: 8,
  })) {
    const scenes = new Set();
    for (let number = 1; number <= count; number++) {
      const d = { number, goal };
      const scene = sceneFor(d, suggestedTrack(d));
      assert.ok(scene.question && scene.followUp && scene.model);
      scenes.add(scene.title);
    }
    assert.equal(scenes.size, count);
  }
  for (const track of Object.keys(tracks)) assert.equal(tracks[track].scenes.length, 8);
});
test('save whitelists only summary fields, preserves assigned task counts, and adapts next practice', () => {
  const round = completedRound(
    day,
    {
      ...input,
      transcript: 'private',
      title: 'forged',
      turns: turns.map((t) => ({ ...t, blob: 'private' })),
    },
    now,
  );
  assert.deepEqual(round, {
    id: input.id,
    track: 'interview',
    title: 'Introduce yourself',
    focus: 'point',
    outcome: 'harder',
    turns,
    completedAt: now,
  });
  assert.equal(roundSeconds(round), 100);
  const current = { ...day, speakingRounds: [round] };
  assert.equal(suggestedFocus(day), 'pause');
  assert.equal(suggestedFocus({ ...day, previousRound: round }), 'point');
  assert.equal(suggestedOffset(current, 'interview'), 1);
  assert.equal(suggestedOffset(current, 'work'), 0);
  assert.deepEqual(activityCounts(current, TRAINING_TASKS), {
    completed: 0,
    pending: 9,
    skipped: 0,
  });
  assert.equal(closeTrainingDay(current, TRAINING_TASKS, now).dayOutcome, 'partial');
});
test('invalid or incomplete turns cannot become saved practice', () => {
  for (const invalid of [
    { track: 'toString' },
    { focus: 'constructor' },
    { id: '' },
    { outcome: 'excellent' },
    { offset: -1 },
    { offset: 8 },
    { turns: turns.slice(0, 2) },
    { turns: [turns[0], { mode: 'mic', seconds: 46 }, turns[2]] },
    { turns: [null, null, null] },
    { turns: [{ mode: 'timer', seconds: 0 }, ...turns.slice(1)] },
  ]) {
    assert.equal(completedRound(day, { ...input, ...invalid }, now), null);
  }
});

const lessons = {
  words: [
    { word: 'clarify', meaning: 'make clear', example: 'Please clarify.' },
    { word: 'perhaps' },
    { word: 'good' },
  ],
  expressions: [{ text: 'I see.', meaning: 'I understand.' }],
};
const previous = {
  number: 1,
  progress: {
    vocabulary: {
      itemRatings: { clarify: 'again', perhaps: 'skipped', good: 'easy', unassigned: 'again' },
    },
    expressions: { itemRatings: { 'I see.': 'again' } },
  },
};
test('only assigned words and expressions marked Again enter the review queue', () => {
  const deck = nextDeck(previous, lessons);
  assert.deepEqual(
    deck.map((x) => x.text),
    ['clarify', 'I see.'],
  );
  assert.equal(deck[0].example, 'Please clarify.');
  assert.deepEqual(dueCards({ ...day, reviewDeck: deck }), []);
  assert.equal(nextDeck({ ...previous, number: 2, reviewDeck: deck }, lessons).length, 2);
  assert.equal(reviewCard({ number: 2, reviewDeck: deck }, 'unknown', 'remembered'), null);
  assert.equal(reviewCard({ number: 2, reviewDeck: deck }, deck[0].id, 'invalid'), null);
});
test('successful reviews extend spacing, retries are idempotent, and a lapse resets spacing', () => {
  const deck = nextDeck(previous, lessons);
  const id = deck[0].id;
  const d2 = { number: 2, reviewDeck: deck };
  const after = { ...d2, reviewDeck: reviewCard(d2, id, 'remembered') };
  assert.equal(after.reviewDeck[0].due, 5);
  assert.deepEqual(reviewCard(after, id, 'remembered'), after.reviewDeck);
  assert.equal(reviewCard({ ...after, number: 4 }, id, 'remembered'), null);
  assert.equal(closeTrainingDay(after, TRAINING_TASKS, now).dayOutcome, 'partial');
  const d5 = { number: 5, reviewDeck: nextDeck(after) };
  const retry = reviewCard(d5, id, 'again').find((card) => card.id === id);
  assert.equal(retry.due, 6);
  assert.equal(retry.level, 0);
  const d12 = { number: 12, reviewDeck: reviewCard(d5, id, 'remembered') };
  assert.equal(d12.reviewDeck.find((card) => card.id === id).due, 12);
  assert.equal(dueCards(d12).length, 2);
  const final = { ...d12, reviewDeck: reviewCard(d12, id, 'remembered') };
  assert.deepEqual(
    nextDeck(final).map((x) => x.text),
    ['I see.'],
  );
});

test('recent practice separates time from self-review and limits the summary to seven plan days', () => {
  const saved = completedRound(day, input, now);
  const history = [
    {
      speakingRounds: [saved, { ...saved, id: 'practice-002', outcome: 'clearer' }],
      reviewedCards: 3,
    },
    ...Array.from({ length: 6 }, () => ({})),
    { speakingRounds: [saved] },
  ];
  assert.deepEqual(recentPractice(history), {
    days: 7,
    active: 1,
    count: 2,
    seconds: 200,
    cards: 3,
    skills: [{ focus: 'point', attempts: 2, clearer: 1 }],
  });
});
