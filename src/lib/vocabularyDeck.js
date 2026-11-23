import { WORDS, dailyLearning } from '../config/dailyLearning.js';

const KEY_PREFIX = 'munnicato-vocabulary-deck:';

function isValidCards(cards) {
  if (!Array.isArray(cards) || cards.length !== 3 || new Set(cards).size !== 3) return false;
  const known = new Set(WORDS.map(({ word }) => word));
  return cards.every((word) => known.has(word));
}

export function defaultVocabularyDeck(date) {
  const cards = dailyLearning(date).words.map(({ word }) => word);
  const last = WORDS.findIndex(({ word }) => word === cards[2]);
  return { cards, cursor: (last + 1) % WORDS.length };
}

export function readVocabularyDeck(date, storage = globalThis?.localStorage) {
  const fallback = defaultVocabularyDeck(date);
  try {
    const stored = JSON.parse(storage?.getItem(KEY_PREFIX + date) || 'null');
    return stored &&
      isValidCards(stored.cards) &&
      Number.isInteger(stored.cursor) &&
      stored.cursor >= 0 &&
      stored.cursor < WORDS.length
      ? { cards: stored.cards, cursor: stored.cursor }
      : fallback;
  } catch {
    return fallback;
  }
}

export function writeVocabularyDeck(date, deck, storage = globalThis?.localStorage) {
  if (!isValidCards(deck?.cards)) return;
  try {
    storage?.setItem(KEY_PREFIX + date, JSON.stringify(deck));
  } catch {
    // Browser storage can be disabled; browsing the deck still works in-memory.
  }
}

function pickNext(deck, exclude, practicedWords) {
  const practiced = new Set(practicedWords.map((value) => value.toLowerCase()));
  const start = deck.cursor;
  const candidates = Array.from(
    { length: WORDS.length },
    (_, offset) => (start + offset) % WORDS.length,
  );
  const choose = (avoidPracticed, avoidCurrent) =>
    candidates.find((index) => {
      const word = WORDS[index].word;
      return (
        !exclude.has(word) &&
        (!avoidCurrent || !deck.cards.includes(word)) &&
        (!avoidPracticed || !practiced.has(word.toLowerCase()))
      );
    });
  const index =
    choose(true, true) ?? choose(false, true) ?? choose(true, false) ?? choose(false, false);
  if (index === undefined) return null;
  return { word: WORDS[index].word, cursor: (index + 1) % WORDS.length };
}

export function nextVocabularyCard(deck, slot, practicedWords = []) {
  if (!isValidCards(deck?.cards) || slot < 0 || slot >= 3) return deck;
  const excluded = new Set(deck.cards.filter((_, index) => index !== slot));
  const next = pickNext(deck, excluded, practicedWords);
  if (!next || next.word === deck.cards[slot]) return deck;
  const cards = [...deck.cards];
  cards[slot] = next.word;
  return { cards, cursor: next.cursor };
}

export function replaceVocabularyCards(deck, practicedWords = []) {
  if (!isValidCards(deck?.cards)) return deck;
  let cursor = deck.cursor;
  const selected = [];
  for (let slot = 0; slot < 3; slot += 1) {
    const next = pickNext({ ...deck, cursor }, new Set(selected), practicedWords);
    if (!next) return deck;
    selected.push(next.word);
    cursor = next.cursor;
  }
  return { cards: selected, cursor };
}
