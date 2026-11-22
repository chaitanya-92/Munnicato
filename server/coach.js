export const MODES = [
  {
    id: 'reading',
    name: 'Read aloud',
    prompt: 'Read a short article aloud and focus on rhythm and pauses.',
  },
  {
    id: 'impromptu',
    name: 'Impromptu',
    prompt: 'What habit would you recommend to every student?',
  },
  { id: 'story', name: 'Storytelling', prompt: 'Describe a time you overcame a challenge.' },
  { id: 'persuasion', name: 'Persuasion', prompt: 'Should schools teach financial literacy? Why?' },
  {
    id: 'executive',
    name: 'Executive summary',
    prompt: 'Explain something useful you learned today.',
  },
  { id: 'interview', name: 'Interview', prompt: 'Tell me about yourself and a proud project.' },
  {
    id: 'presentation',
    name: 'Presentation',
    prompt: 'Present a problem, evidence and recommendation.',
  },
  { id: 'free', name: 'Free practice', prompt: 'Speak about anything on your mind.' },
];
export function metrics(text, duration = 300) {
  const words = text.match(/\b[\p{L}\p{N}’'-]+\b/gu) || [];
  const fillers = text.match(/\b(?:um+|uh+|erm|you know|i mean)\b/gi) || [];
  return {
    wordCount: words.length,
    wordsPerMinute: duration > 0 ? Math.round(words.length / (duration / 60)) : 0,
    fillerCount: fillers.length,
    fillerPer100Words: words.length ? Math.round((fillers.length / words.length) * 1000) / 10 : 0,
  };
}
export function safeReport(p = {}) {
  const cap = (x) =>
    typeof x === 'number' && Number.isFinite(x) ? Math.max(0, Math.min(100, Math.round(x))) : null;
  const strings = (x) =>
    Array.isArray(x)
      ? x
          .filter((a) => typeof a === 'string')
          .slice(0, 4)
          .map((s) => s.slice(0, 300))
      : [];
  return {
    summary: String(p.summary || 'Analysis complete.').slice(0, 600),
    scores: {
      clarity: cap(p.clarity),
      structure: cap(p.structure),
      grammar: cap(p.grammar),
      vocabulary: cap(p.vocabulary),
      relevance: cap(p.relevance),
    },
    strengths: strings(p.strengths),
    improvements: strings(p.improvements),
    nextExercise: String(p.nextExercise || 'Explain a topic in three clear points.').slice(0, 400),
    corrections: Array.isArray(p.corrections)
      ? p.corrections.slice(0, 5).map((x) => ({
          original: String(x.original || '').slice(0, 200),
          better: String(x.better || '').slice(0, 200),
          why: String(x.why || '').slice(0, 200),
        }))
      : [],
  };
}

/**
 * Normalize provider-supplied transcription segments. Timestamps are
 * provider estimates, not exact acoustic measurements.
 */
export function transcriptSegments(segments) {
  if (!Array.isArray(segments)) return [];
  return segments.slice(0, 600).flatMap((segment, index) => {
    const start = Number(segment.start);
    const end = Number(segment.end);
    const text = String(segment.text || '').trim();
    if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || end < start || !text)
      return [];
    return [{ id: index, start, end, text: text.slice(0, 1500) }];
  });
}

/** Findings here are derived from transcript text only, never inferred audio or video signals. */
export function transcriptFindings(segments) {
  return transcriptSegments(segments).flatMap((segment) => {
    const count = (segment.text.match(/\b(?:um+|uh+|erm|you know|i mean)\b/gi) || []).length;
    if (!count) return [];
    return [
      {
        id: 'filler-' + segment.id,
        skill: 'Filler reduction',
        description:
          count +
          (count === 1 ? ' filler expression' : ' filler expressions') +
          ' in this transcript segment.',
        evidence: segment.text,
        timestamp: segment.start,
        measurement: { fillerCount: count, source: 'transcript' },
        recommendation: 'Practice a controlled pause instead of a filler.',
        exercise: 'filler-reduction',
        availability: 'estimated-transcription',
      },
    ];
  });
}
