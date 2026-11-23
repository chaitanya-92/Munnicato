/** Pure academy import and draft helpers. Keep parsing out of render. */
export const BLANK = {
  title: '',
  text: '',
  topic: '',
  category: 'Communication',
  difficulty: 'Foundation',
  type: 'communication',
  options: '',
  source: 'Manual entry',
};
export function safeDraftKey(userId, questionId) {
  return 'munnicato-academy-draft:' + userId + ':' + questionId;
}
export function cachedDraft(userId, questionId) {
  try {
    return localStorage.getItem(safeDraftKey(userId, questionId)) || '';
  } catch {
    return '';
  }
}
function parseCSV(content) {
  const rows = [];
  let cell = '',
    row = [],
    quoted = false;
  for (let i = 0; i < content.length; i++) {
    const char = content[i];
    if (char === '"' && quoted && content[i + 1] === '"') {
      cell += '"';
      i++;
    } else if (char === '"') quoted = !quoted;
    else if (char === ',' && !quoted) {
      row.push(cell);
      cell = '';
    } else if ((char === '\n' || char === '\r') && !quoted) {
      if (char === '\r' && content[i + 1] === '\n') i++;
      row.push(cell);
      cell = '';
      if (row.some((value) => value.trim())) rows.push(row);
      row = [];
    } else cell += char;
  }
  row.push(cell);
  if (row.some((value) => value.trim())) rows.push(row);
  if (rows.length < 2) throw new Error('The CSV needs a header and at least one question.');
  const headers = rows.shift().map((h) => h.trim().toLowerCase());
  if (!headers.includes('text')) throw new Error('CSV requires a "text" column.');
  return rows.map((values) => {
    const entry = Object.fromEntries(headers.map((key, i) => [key, values[i] || '']));
    return {
      ...entry,
      options: entry.options ? entry.options.split('|').map((x) => x.trim()) : [],
    };
  });
}
export function parseQuestionsFile(text, filename) {
  if (filename.toLowerCase().endsWith('.csv')) return parseCSV(text);
  const data = JSON.parse(text);
  const list = Array.isArray(data) ? data : data?.questions;
  if (!Array.isArray(list) || !list.length)
    throw new Error('Use a JSON array or an object containing a nonempty "questions" array.');
  return list;
}
