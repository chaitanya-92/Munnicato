import { QUESTION_SKILLS, dailyLearning, localDateKey } from './dailyLearning.js';

/*
 * These are the 12 existing curated Munnicato question skills, now exposed as
 * stable library records. Missing Grammar Book or imported source content is
 * never fabricated or given unofficial answer keys.
 */
export const QUESTION_TYPES = ['communication', 'multiple-choice', 'fill-blank', 'expression'];
export const QUESTION_COLLECTIONS = [
  'Today', 'Question Library', 'Grammar Book', 'Revision', 'Daily Communication Challenges',
  'Questions to Practice', 'Previously Completed', 'AI-Generated Questions', 'Saved Questions',
];
export const QUESTION_CATEGORIES = ['All', 'Communication', 'Grammar', 'Conversation'];
export const QUESTION_DIFFICULTIES = ['All', 'Foundation', 'Intermediate', 'Advanced'];

export const CORE_QUESTIONS = QUESTION_SKILLS.map((skill, index) => ({
  id: 'skill-' + String(index + 1).padStart(2, '0'),
  text: skill.challenge,
  title: skill.title,
  type: 'communication',
  category: 'Communication',
  topic: skill.title,
  difficulty: 'Foundation',
  source: 'Munnicato Daily Question Skills',
  sourceType: 'curated',
  date: null,
  options: [],
  answerKey: null,
  keyVerified: false,
  explanation: null,
  relatedMaterial: null,
  weak: skill.weak,
  pattern: skill.pattern,
  example: skill.example,
  collections: ['Question Library', ...(index < 7 ? ['Daily Communication Challenges'] : [])],
}));

// Starter practice authored for the Academy; explicitly NOT a transcription of
// the absent Unified Questionnaire/Grammar Book specification.
const STARTER = [
  { topic: 'WH-question formation', title: 'Build a specific WH question', text: 'Write a question beginning with "why" that asks someone to explain a decision.', type: 'fill-blank' },
  { topic: 'WH-question formation', title: 'Ask about a location', text: 'Complete the question: "_____ did the meeting take place?"', type: 'fill-blank' },
  { topic: 'Tenses', title: 'Present and past', text: 'Rewrite this sentence in the past tense: "I explain my idea clearly."', type: 'fill-blank' },
  { topic: 'Tenses', title: 'Talk about an ongoing action', text: 'Describe something you are doing right now using present continuous tense.', type: 'communication' },
  { topic: 'Subject–verb agreement', title: 'Agree with the subject', text: 'Choose the sentence you think is grammatically correct.', type: 'multiple-choice', options: ['She work every day.', 'She works every day.', 'She working every day.'] },
  { topic: 'Subject–verb agreement', title: 'A singular subject', text: 'Complete: "The team _____ prepared for the meeting."', type: 'fill-blank' },
  { topic: 'Conversational expressions', title: 'Clarify with care', text: 'Write a polite request asking a colleague to explain what they mean.', type: 'expression' },
  { topic: 'Conversational expressions', title: 'Transition between ideas', text: 'Write a short sentence that smoothly introduces a contrasting perspective.', type: 'expression' },
];

export const STARTER_QUESTIONS = STARTER.map((item, index) => ({
  id: 'starter-' + String(index + 1).padStart(2, '0'),
  ...item,
  category: item.topic === 'Conversational expressions' ? 'Conversation' : 'Grammar',
  difficulty: index >= 6 ? 'Intermediate' : 'Foundation',
  source: 'Munnicato Academy Starter Exercises',
  sourceType: 'starter',
  date: null,
  options: item.options || [],
  answerKey: null, // No officially verified key has been supplied.
  keyVerified: false,
  explanation: null,
  relatedMaterial: null,
  collections: ['Question Library', ...(index < 6 ? ['Grammar Book'] : [])],
}));

export const BUILTIN_QUESTIONS = [...CORE_QUESTIONS, ...STARTER_QUESTIONS];
export const getDailyAcademyQuestion = (date = localDateKey()) => {
  const skill = dailyLearning(date).question;
  return CORE_QUESTIONS.find((item) => item.title === skill.title) || CORE_QUESTIONS[0];
};
export function getQuestionCollections(question, progress = {}) {
  const collections = new Set(question.collections || ['Question Library']);
  if (progress.bookmarked) collections.add('Saved Questions');
  if (progress.completed) collections.add('Previously Completed');
  if (progress.attemptCount > 0 && !progress.completed) collections.add('Revision');
  if (question.sourceType === 'ai') collections.add('AI-Generated Questions');
  return [...collections];
}
export function getDailyQuestionQueue(questions, progress, date = localDateKey()) {
  // Deterministic local-date selection, then genuine progress priorities.
  const day = Number(date.replaceAll('-', '')) || 0;
  const priority = (item) => {
    const p = progress[item.id] || {};
    if (!p.attemptCount) return 0;
    if (p.lastCorrect === false) return 1;
    if (p.bookmarked) return 2;
    return p.completed ? 4 : 3;
  };
  return [...questions].sort((a, b) => {
    const difference = priority(a) - priority(b);
    if (difference) return difference;
    // Stable date-based shuffle within equal-priority buckets.
    const hash = (id) => {
      let value = day;
      for (const ch of id) value = ((value * 31) ^ ch.charCodeAt(0)) >>> 0;
      return value;
    };
    return hash(a.id) - hash(b.id);
  }).slice(0, 6);
}
