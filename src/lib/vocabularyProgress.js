/** Pure progress updates: clicking a card only changes that exact word. */
export function normalizedPracticedWords(practicedWords) {
  return [
    ...new Set(
      (Array.isArray(practicedWords) ? practicedWords : [])
        .filter((word) => typeof word === 'string')
        .map((word) => word.trim().toLocaleLowerCase('en-US'))
        .filter(Boolean),
    ),
  ];
}

export function isWordPracticed(practicedWords, word) {
  const normalized = word.trim().toLocaleLowerCase('en-US');
  return normalizedPracticedWords(practicedWords).includes(normalized);
}

export function updateWordPractice(practicedWords, word, shouldPractice) {
  const value = word.trim().toLocaleLowerCase('en-US');
  const current = normalizedPracticedWords(practicedWords);
  if (shouldPractice) return current.includes(value) ? current : [...current, value];
  return current.filter((entry) => entry !== value);
}
