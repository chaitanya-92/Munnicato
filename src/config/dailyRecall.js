// Only items the learner explicitly marks "Again" enter this queue.
// Intervals count opened practice days so a break never discards due work.
export function nextDeck(previous, lessons) {
  const cards = new Map();
  const key = (card) => card.kind + ':' + card.text.toLowerCase();
  for (const card of previous.reviewDeck || []) {
    if (card.level < 3) cards.set(key(card), card);
  }
  for (const kind of ['vocabulary', 'expressions']) {
    const ratings = previous.progress?.[kind]?.itemRatings || {};
    const items = kind === 'vocabulary' ? lessons?.words : lessons?.expressions;
    items?.forEach((item, i) => {
      const text = kind === 'vocabulary' ? item.word : item.text;
      if (!text || ratings[text] !== 'again') return;
      const card = {
        id: [previous.number, kind, i].join('-'),
        origin: previous.number,
        kind,
        text,
        meaning: item.meaning || '',
        example: item.example || '',
        due: previous.number + 1,
        level: 0,
      };
      cards.set(key(card), card);
    });
  }
  // Bound the snapshot stored in each daily document. Older overdue cards go first.
  return [...cards.values()].sort((a, b) => a.due - b.due).slice(0, 500);
}

export function dueCards(day) {
  return (day.reviewDeck || []).filter((card) => card.due <= day.number && card.level < 3);
}

export function reviewCard(day, id, rating) {
  if (!['again', 'remembered'].includes(rating)) return null;
  const card = day.reviewDeck?.find((c) => c.id === id);
  if (!card) return null;
  // A repeated request cannot move the same card ahead twice.
  if (card.reviewedOn === day.number && card.rating === rating) return day.reviewDeck;
  if (card.due > day.number || card.level >= 3) return null;
  const level = rating === 'again' ? 0 : card.level + 1;
  const due = day.number + [1, 3, 7, 0][level];
  return day.reviewDeck.map((c) =>
    c.id === id ? { ...c, level, due, rating, reviewedOn: day.number } : c,
  );
}
