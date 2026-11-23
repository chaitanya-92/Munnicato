import { QUESTION_SKILLS, dailyLearning, localDateKey } from './dailyLearning.js';
import { UNIFIED_QUESTIONNAIRE_QUESTIONS } from './unifiedQuestionnaire.js';

/*
 * These are the 12 existing curated Munnicato question skills, now exposed as
 * stable library records. The supplied Unified Questionnaire is seeded
 * exactly; its unspecified official answer keys remain unverified.
 */
export const QUESTION_TYPES = ['communication', 'multiple-choice', 'fill-blank', 'expression'];
export const QUESTION_COLLECTIONS = [
  'Today',
  'Question Library',
  'Grammar Book',
  'Revision',
  'Daily Communication Challenges',
  'Questions to Practice',
  'Previously Completed',
  'AI-Generated Questions',
  'Saved Questions',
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

// Preserve every question from the supplied Unified Questionnaire specification
// exactly as written alongside the original daily coaching skill prompts.
export const BUILTIN_QUESTIONS = [...CORE_QUESTIONS, ...UNIFIED_QUESTIONNAIRE_QUESTIONS];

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
  return [...questions]
    .sort((a, b) => {
      const difference = priority(a) - priority(b);
      if (difference) return difference;
      // Stable date-based shuffle within equal-priority buckets.
      const hash = (id) => {
        let value = day;
        for (const ch of id) value = ((value * 31) ^ ch.charCodeAt(0)) >>> 0;
        return value;
      };
      return hash(a.id) - hash(b.id);
    })
    .slice(0, 6);
}
