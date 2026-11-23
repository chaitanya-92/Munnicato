import test from 'node:test';
import assert from 'node:assert/strict';
import { WORDS } from '../src/config/dailyLearning.js';
import {
  defaultVocabularyDeck,
  nextVocabularyCard,
  replaceVocabularyCards,
  readVocabularyDeck,
  writeVocabularyDeck,
} from '../src/lib/vocabularyDeck.js';

const DATE = '2026-11-23';

test('daily deck has three unique curated words', () => {
  const result = defaultVocabularyDeck(DATE);
  assert.equal(result.cards.length, 3);
  assert.equal(new Set(result.cards).size, 3);
  result.cards.forEach((name) => assert.ok(WORDS.some((w) => w.word === name)));
});

test('replace all rotates to three fresh unique words without resetting learned history', () => {
  const initial = defaultVocabularyDeck(DATE);
  const replacements = replaceVocabularyCards(initial, [initial.cards[0].toLowerCase()]);
  assert.equal(replacements.cards.length, 3);
  assert.equal(new Set(replacements.cards).size, 3);
  assert.ok(replacements.cards.every((word) => !initial.cards.includes(word)));
  assert.ok(replacements.cards.every((word) => WORDS.some((item) => item.word === word)));
  assert.notDeepEqual(initial.cards, replacements.cards);
});

test('next word replaces only the practiced slot and never duplicates a visible card', () => {
  const initial = defaultVocabularyDeck(DATE);
  const next = nextVocabularyCard(initial, 0, [initial.cards[0].toLowerCase()]);
  assert.notEqual(next.cards[0], initial.cards[0]);
  assert.deepEqual(next.cards.slice(1), initial.cards.slice(1));
  assert.equal(new Set(next.cards).size, 3);
});

test('deck changes persist locally and invalid storage cannot poison the deck', () => {
  const entries = new Map();
  const storage = {
    getItem: (key) => entries.get(key) || null,
    setItem: (key, value) => entries.set(key, value),
  };
  const initial = defaultVocabularyDeck(DATE);
  const replacement = replaceVocabularyCards(initial);
  writeVocabularyDeck(DATE, replacement, storage);
  assert.deepEqual(readVocabularyDeck(DATE, storage), replacement);
  entries.set('munnicato-vocabulary-deck:' + DATE, '{"cards":["missing"]}');
  assert.deepEqual(readVocabularyDeck(DATE, storage), initial);
});
