export const COACH_EXERCISES = [
  {
    id: 'articulation',
    label: 'Articulation drill',
    skill: 'Voice',
    mode: 'reading',
    prompt:
      'Read a short paragraph clearly, exaggerating consonants for the first minute, then use a natural pace.',
  },
  {
    id: 'steady-pace',
    label: 'Steady speaking pace',
    skill: 'Voice',
    mode: 'reading',
    prompt:
      'Read aloud at a conversational pace. Place a purposeful pause after each complete thought.',
  },
  {
    id: 'filler-reduction',
    label: 'Filler reduction',
    skill: 'Voice',
    mode: 'impromptu',
    prompt:
      'Explain a familiar topic for five minutes. Replace um and uh with short, deliberate silences.',
  },
  {
    id: 'pauses',
    label: 'Intentional pauses',
    skill: 'Voice',
    mode: 'presentation',
    prompt: 'Introduce a topic, make three points, and pause briefly between them.',
  },
  {
    id: 'projection',
    label: 'Vocal projection',
    skill: 'Voice',
    mode: 'presentation',
    prompt: 'Deliver a short presentation in a clear, supported voice without shouting.',
  },
  {
    id: 'pitch-variety',
    label: 'Expressive delivery',
    skill: 'Voice',
    mode: 'story',
    prompt:
      'Tell a story using natural changes in emphasis and intonation to highlight key moments.',
  },
  {
    id: 'concise',
    label: 'Explain in three points',
    skill: 'Verbal',
    mode: 'executive',
    prompt: 'Explain a useful idea in one sentence, three supporting points, and one conclusion.',
  },
  {
    id: 'logic',
    label: 'Clear logical structure',
    skill: 'Verbal',
    mode: 'persuasion',
    prompt: 'Make a claim, support it with evidence, address one objection, and conclude.',
  },
  {
    id: 'story',
    label: 'Story structure',
    skill: 'Storytelling',
    mode: 'story',
    prompt: 'Describe who was involved, what happened, where, when, and why it mattered.',
  },
  {
    id: 'lesson',
    label: 'Experience and lesson',
    skill: 'Storytelling',
    mode: 'story',
    prompt: 'Describe a challenge, your actions, the result, and the lesson you learned.',
  },
  {
    id: 'posture',
    label: 'Balanced posture',
    skill: 'Body language',
    mode: 'presentation',
    prompt:
      'Present a topic while maintaining a comfortable upright posture and natural breathing.',
  },
  {
    id: 'gestures',
    label: 'Purposeful gestures',
    skill: 'Body language',
    mode: 'presentation',
    prompt: 'Explain three points using gestures only when they support your meaning.',
  },
  {
    id: 'listen',
    label: 'Relevant follow-up',
    skill: 'Listening',
    mode: 'free',
    prompt:
      'After listening to a short interview clip, summarize the speaker’s main point and ask two relevant questions.',
  },
  {
    id: 'interview',
    label: 'Interview introduction',
    skill: 'Professional',
    mode: 'interview',
    prompt:
      'Introduce yourself, explain one accomplishment, and connect your experience to the role.',
  },
  {
    id: 'baseline',
    label: 'Five-minute baseline',
    skill: 'Assessment',
    mode: 'impromptu',
    prompt:
      'Without preparing a script, explain who you are, something you learned, a recent challenge, and a topic you care about.',
  },
];

export const MASTERY_STAGES = [
  'Baseline communication',
  'Vocal clarity',
  'Expressive delivery',
  'Body language',
  'Storytelling',
  'Listening and conversation',
  'Advanced communication',
];

export function getCoachFocus(records = []) {
  const latest = records.find((record) => record.analysis || record.metrics);
  if (!latest)
    return {
      skill: 'Baseline communication',
      evidence: 'No analysed recordings yet.',
      exercise: COACH_EXERCISES.find((exercise) => exercise.id === 'baseline'),
      source: null,
    };
  const metrics = latest.metrics || {};
  if (metrics.wordCount > 0 && metrics.fillerPer100Words >= 5) {
    return {
      skill: 'Filler reduction',
      evidence: `${metrics.fillerCount} fillers detected in ${metrics.wordCount} words (${metrics.fillerPer100Words} per 100 words).`,
      exercise: COACH_EXERCISES.find((exercise) => exercise.id === 'filler-reduction'),
      source: latest,
    };
  }
  const scores = Object.entries(latest.analysis?.scores || {})
    .filter(([, value]) => Number.isFinite(value))
    .sort((a, b) => a[1] - b[1]);
  const weakest = scores[0]?.[0];
  const mapping = {
    clarity: 'concise',
    structure: 'logic',
    grammar: 'articulation',
    vocabulary: 'articulation',
    relevance: 'concise',
  };
  return {
    skill: weakest ? `Improve ${weakest}` : 'Deliberate speaking practice',
    evidence: weakest
      ? `Latest transcript-based feedback rated ${weakest} at ${scores[0][1]}/100. This score is a subjective coaching estimate.`
      : 'The latest recording has no comparable rubric scores.',
    exercise:
      COACH_EXERCISES.find((exercise) => exercise.id === mapping[weakest]) || COACH_EXERCISES[0],
    source: latest,
  };
}
