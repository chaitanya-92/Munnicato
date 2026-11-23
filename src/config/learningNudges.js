import { WORDS, QUESTION_SKILLS } from './dailyLearning.js';

/** In-app learning nudges are opt-in and never browser push notifications. */
export const DEFAULT_LEARNING_SETTINGS = Object.freeze({
  enabled: false,
  words: true,
  phrases: true,
  questions: true,
  intervalSeconds: 45,
  displaySeconds: 12,
  presentation: 'card',
  pauseDuringRecording: true,
});

export const NUDGE_INTERVALS = [20, 45, 90, 180, 300];
export const NUDGE_DURATIONS = [7, 12, 18];
export const NUDGE_PRESENTATIONS = ['card', 'ticker'];
const KEYS = Object.keys(DEFAULT_LEARNING_SETTINGS);

/** Throws on unsupported keys and types; shared by frontend and authenticated API. */
export function validateLearningSettings(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new Error('Learning settings must be an object.');
  }
  if (Object.keys(input).some((key) => !KEYS.includes(key))) {
    throw new Error('Unsupported learning setting.');
  }
  const result = { ...DEFAULT_LEARNING_SETTINGS };
  for (const key of KEYS) {
    if (!Object.hasOwn(input, key)) continue;
    const value = input[key];
    if (['enabled', 'words', 'phrases', 'questions', 'pauseDuringRecording'].includes(key)) {
      if (typeof value !== 'boolean') throw new Error(key + ' must be true or false.');
    } else if (key === 'intervalSeconds') {
      if (!NUDGE_INTERVALS.includes(value)) throw new Error('Invalid popup frequency.');
    } else if (key === 'displaySeconds') {
      if (!NUDGE_DURATIONS.includes(value)) throw new Error('Invalid popup duration.');
    } else if (key === 'presentation') {
      if (!NUDGE_PRESENTATIONS.includes(value)) throw new Error('Invalid popup style.');
    }
    result[key] = value;
  }
  if (result.enabled && !result.words && !result.phrases && !result.questions) {
    throw new Error('Enable at least one learning content type.');
  }
  return result;
}

/** Older/newer cloud data may contain extra metadata; read only supported fields. */
export function normalizeLearningSettings(input) {
  if (!input || typeof input !== 'object') return { ...DEFAULT_LEARNING_SETTINGS };
  const safe = {};
  for (const key of KEYS) {
    if (Object.hasOwn(input, key)) safe[key] = input[key];
  }
  try {
    return validateLearningSettings(safe);
  } catch {
    return { ...DEFAULT_LEARNING_SETTINGS };
  }
}

export const PHRASES = [
  {
    "phrase": "Let me put it another way",
    "meaning": "Used when rephrasing an idea for clarity.",
    "example": "Let me put it another way: we need a simpler first version."
  },
  {
    "phrase": "To build on that",
    "meaning": "Add a related idea to something someone just said.",
    "example": "To build on that, we could also measure response times."
  },
  {
    "phrase": "From my perspective",
    "meaning": "Politely introduce your own point of view.",
    "example": "From my perspective, consistency matters more than speed."
  },
  {
    "phrase": "The key takeaway is",
    "meaning": "Signal the most important conclusion.",
    "example": "The key takeaway is that practice creates confidence over time."
  },
  {
    "phrase": "That raises an interesting point",
    "meaning": "Acknowledge an idea before exploring it further.",
    "example": "That raises an interesting point about long-term costs."
  },
  {
    "phrase": "I see where you're coming from",
    "meaning": "Show that you understand someone's position.",
    "example": "I see where you're coming from, but I see one risk."
  },
  {
    "phrase": "Could you expand on that?",
    "meaning": "Invite someone to share more detail.",
    "example": "Could you expand on that last example?"
  },
  {
    "phrase": "In practical terms",
    "meaning": "Connect a general idea to a concrete action.",
    "example": "In practical terms, we should test with five users first."
  },
  {
    "phrase": "One thing worth considering",
    "meaning": "Introduce an additional factor in a discussion.",
    "example": "One thing worth considering is the learning curve."
  },
  {
    "phrase": "To be more specific",
    "meaning": "Narrow a broad statement into a precise example.",
    "example": "To be more specific, I mean the checkout flow."
  },
  {
    "phrase": "What I mean by that is",
    "meaning": "Clarify an earlier statement without sounding defensive.",
    "example": "What I mean by that is we should simplify the setup."
  },
  {
    "phrase": "Let me give you an example",
    "meaning": "Make an abstract point easier to understand.",
    "example": "Let me give you an example from our last project."
  },
  {
    "phrase": "On the other hand",
    "meaning": "Introduce a fair contrasting perspective.",
    "example": "On the other hand, a smaller team can move faster."
  },
  {
    "phrase": "The trade-off is",
    "meaning": "Introduce a compromise between competing options.",
    "example": "The trade-off is lower cost versus longer delivery time."
  },
  {
    "phrase": "I'd like to challenge that assumption",
    "meaning": "Respectfully question an untested belief.",
    "example": "I'd like to challenge that assumption before we commit."
  },
  {
    "phrase": "If I understand correctly",
    "meaning": "Check that you have understood another speaker.",
    "example": "If I understand correctly, we need a demo by Friday."
  },
  {
    "phrase": "Moving on to the next point",
    "meaning": "Create a clear transition in a presentation.",
    "example": "Moving on to the next point, let's discuss adoption."
  },
  {
    "phrase": "That brings us to",
    "meaning": "Connect one topic smoothly to another.",
    "example": "That brings us to the importance of customer feedback."
  },
  {
    "phrase": "Let's look at the bigger picture",
    "meaning": "Encourage discussion of the wider context.",
    "example": "Let's look at the bigger picture before choosing a tool."
  },
  {
    "phrase": "Here's how I'd approach it",
    "meaning": "Introduce a structured explanation or solution.",
    "example": "Here's how I'd approach it: diagnose, test, and iterate."
  },
  {
    "phrase": "In a nutshell",
    "meaning": "Signal a short summary of something complex.",
    "example": "In a nutshell, the experiment improved onboarding."
  },
  {
    "phrase": "The reason I bring this up",
    "meaning": "Explain why a point is relevant to the discussion.",
    "example": "The reason I bring this up is that users face this daily."
  },
  {
    "phrase": "What would success look like?",
    "meaning": "Invite agreement on a concrete desirable outcome.",
    "example": "What would success look like after the first month?"
  },
  {
    "phrase": "To make a long story short",
    "meaning": "Lead into a concise version of a longer account.",
    "example": "To make a long story short, we changed our approach."
  }
];

export const LEARNING_CARDS = [
  ...WORDS.map((word, index) => ({
    id: 'word-' + index,
    kind: 'words',
    type: 'Word of the moment',
    title: word.word,
    meaning: word.meaning,
    example: word.example,
  })),
  ...PHRASES.map((phrase, index) => ({
    id: 'phrase-' + index,
    kind: 'phrases',
    type: 'Useful phrase',
    title: phrase.phrase,
    meaning: phrase.meaning,
    example: phrase.example,
  })),
  ...QUESTION_SKILLS.map((question, index) => ({
    id: 'question-' + index,
    kind: 'questions',
    type: 'Ask a better question',
    title: question.title,
    meaning: question.pattern,
    example: question.example,
  })),
];

export function activeLearningCards(settings) {
  return LEARNING_CARDS.filter((card) => settings[card.kind]);
}
