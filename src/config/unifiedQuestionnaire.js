/*
 * Exact seed questions from "MunniCato — Unified Daily Questions &
 * Learning Questionnaire", section 3 (A–F).
 *
 * The supplied specification does not include the referenced official
 * grammar answer keys/explanations. Keep all keys unverified and never
 * infer a fixed answer for open-ended exercises.
 */
const SOURCE = 'Unified Daily Questions & Learning Questionnaire';
function items(section, texts, details) {
  return texts.map((value, i) => {
    const spec = typeof value === 'string' ? { text: value } : value;
    return {
      id: 'unified-' + section.toLowerCase() + '-' + String(i + 1).padStart(2, '0'),
      title: details.title + ' · ' + String(i + 1).padStart(2, '0'),
      text: spec.text,
      type: spec.type || details.type,
      category: details.category,
      topic: details.topic,
      difficulty: details.difficulty || 'Foundation',
      source: SOURCE + ' / Section ' + section,
      sourceType: 'spec',
      date: null,
      options: spec.options || [],
      answerKey: null,
      keyVerified: false,
      explanation: null,
      relatedMaterial: details.relatedMaterial || null,
      collections: ['Question Library', ...details.collections],
    };
  });
}
const WH = [
  'What do you think about this?',
  'Why did you choose this?',
  'When would be the best time?',
  'Where did you find this?',
  'Who is responsible for this?',
  'Which option would you prefer?',
  'How would you explain this?',
  'How long will it take?',
  'How often do you practice?',
  'What would you do in this situation?',
];
const TENSE_QUESTIONS = [
  'What do you do?',
  'What are you doing?',
  'What did you do?',
  'What have you been doing?',
  'What are you going to do?',
  'What would you do?',
];
const EXPRESSIONS = [
  'You know what?',
  'What else could I have done?',
  'I was wondering if...',
  "What I'm trying to say is...",
  "What I'm getting at is...",
  'If you think about it...',
];
const STARTERS = [
  'Would you mind...?',
  'Could you...?',
  'Do you happen to know...?',
  'What if...?',
  'How come...?',
  'How far...?',
];
const AGREEMENT = [
  'The quality of the products manufactured by these companies ___ significantly improved.',
  'Neither the principal nor the teachers ___ willing to change the schedule.',
  'A number of candidates ___ applied, but the number of vacancies ___ limited.',
  'Each of the participants, along with the coordinator, ___ required to submit the form.',
  'She is one of those employees who ___ consistently exceeded their targets.',
  'The committee ___ divided in their opinions on the proposal.',
  'More than one applicant ___ complained about the delay.',
  'Fifty percent of the equipment ___ damaged during transportation.',
  {
    text: 'Choose the grammatically correct sentence:',
    type: 'multiple-choice',
    options: [
      'The Arabian Nights are an interesting book.',
      'Neither of the two answers are correct.',
      'The only one of the players who have scored is Rahul.',
      'The only one of the players who has scored is Rahul.',
    ],
  },
  'There ___ several reasons why the proposal, together with its supporting documents, ___ rejected.',
];
const TENSES = [
  'She ___ in Pune since 2021.',
  'I ___ him yesterday at the railway station.',
  'By the time we reached the cinema, the movie ___.',
  'When she ___ home, she will call you.',
  'At 9 PM tomorrow, I ___ for my examination.',
  'He ___ for three hours before the doctor arrived.',
  {
    text: 'Choose the grammatically correct sentence:',
    type: 'multiple-choice',
    options: [
      'I am believing your explanation.',
      'She has completed the work yesterday.',
      'They have been working here for five years.',
      'He did not went to college.',
    ],
  },
  'By next December, she ___ her MBA.',
  'While I ___, the electricity went off.',
  'The train ___ at 6 AM tomorrow.',
];
const CHALLENGES = [
  "How would you politely disagree with someone's opinion?",
  'How would you ask someone to explain something again?',
  'How would you summarize an instruction to verify that you understood it?',
  'How would you ask a colleague for an update without sounding demanding?',
  'How would you explain a technical problem to a non-technical person?',
  'How would you ask someone for constructive feedback?',
  'How would you respond when someone misunderstands your point?',
];

export const UNIFIED_QUESTIONNAIRE_QUESTIONS = [
  ...items('A', WH, {
    title: 'WH-question formation',
    type: 'communication',
    category: 'Communication',
    topic: 'Question Formation',
    collections: ['Questions to Practice'],
  }),
  ...items('B', TENSE_QUESTIONS, {
    title: 'Tense-based question formation',
    type: 'communication',
    category: 'Grammar',
    topic: 'Question Formation',
    relatedMaterial: 'Module 6 — Tenses',
    collections: ['Grammar Book'],
  }),
  ...items('C', EXPRESSIONS, {
    title: 'Conversational expression',
    type: 'expression',
    category: 'Communication',
    topic: 'Conversational Expressions',
    collections: ['Questions to Practice'],
  }),
  ...items('C-starters', STARTERS, {
    title: 'Question starter',
    type: 'expression',
    category: 'Communication',
    topic: 'Conversational Expressions',
    collections: ['Questions to Practice'],
  }),
  ...items('D', AGREEMENT, {
    title: 'Subject–verb agreement',
    type: 'fill-blank',
    category: 'Grammar',
    topic: 'Subject–Verb Agreement',
    relatedMaterial: 'Module 5 — Subject–Verb Agreement',
    collections: ['Grammar Book'],
  }),
  ...items('E', TENSES, {
    title: 'Grammar tenses',
    type: 'fill-blank',
    category: 'Grammar',
    topic: 'Tenses',
    relatedMaterial: 'Module 6 — Tenses',
    collections: ['Grammar Book'],
  }),
  ...items('F', CHALLENGES, {
    title: 'Daily communication challenge',
    type: 'communication',
    category: 'Communication',
    topic: 'Daily Practice',
    collections: ['Daily Communication Challenges'],
  }),
];
