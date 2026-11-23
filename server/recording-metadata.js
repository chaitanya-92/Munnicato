/**
 * Recording metadata may be edited without rewriting the original media or
 * its AI evaluation. Keeping the original practice prompt immutable preserves
 * the transcript feedback's context.
 */
const MAX_TITLE = 80;
const MAX_NOTES = 1200;
const ALLOWED_FIELDS = new Set(['title', 'notes']);

export function validateRecordingMetadata(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new Error('Recording details must be a JSON object.');
  }
  const keys = Object.keys(input);
  if (!keys.length || keys.some((key) => !ALLOWED_FIELDS.has(key))) {
    throw new Error('Only recording title and notes can be edited.');
  }
  const result = {};
  if (Object.hasOwn(input, 'title')) {
    if (typeof input.title !== 'string') throw new Error('Title must be text.');
    const title = input.title.trim();
    if (!title) throw new Error('Recording title is required.');
    if (title.length > MAX_TITLE)
      throw new Error('Recording title must be 80 characters or fewer.');
    result.title = title;
  }
  if (Object.hasOwn(input, 'notes')) {
    if (typeof input.notes !== 'string') throw new Error('Notes must be text.');
    const notes = input.notes.trim();
    if (notes.length > MAX_NOTES) throw new Error('Notes must be 1200 characters or fewer.');
    result.notes = notes;
  }
  return result;
}
