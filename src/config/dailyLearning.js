/**
 * Daily learning exercises are intentionally curated. The selection is
 * deterministic so the same local calendar date shows the same material.
 */
export const WORDS = [
  {
    word: 'Articulate',
    meaning: 'Express an idea clearly and effectively.',
    example: 'Let me articulate the main concern before we decide.',
    prompt: 'Explain a problem using the word articulate.',
  },
  {
    word: 'Concise',
    meaning: 'Brief without losing essential meaning.',
    example: 'Could you give me a concise summary of the meeting?',
    prompt: 'Summarise your day in three concise sentences.',
  },
  {
    word: 'Clarify',
    meaning: 'Make information easier to understand.',
    example: 'Could you clarify what success looks like for this project?',
    prompt: 'Clarify a confusing instruction in your own words.',
  },
  {
    word: 'Context',
    meaning: 'Background needed to understand a situation.',
    example: 'For context, our team started testing this feature last week.',
    prompt: 'Give someone context before explaining a decision.',
  },
  {
    word: 'Perspective',
    meaning: 'A particular way of viewing a situation.',
    example: 'From the customer’s perspective, speed is essential.',
    prompt: 'Present two perspectives on an everyday disagreement.',
  },
  {
    word: 'Elaborate',
    meaning: 'Explain a point with more detail.',
    example: 'Could you elaborate on how you reached that conclusion?',
    prompt: 'Elaborate on a project you enjoyed.',
  },
  {
    word: 'Substantiate',
    meaning: 'Support a statement with evidence.',
    example: 'We should substantiate this claim with test results.',
    prompt: 'Substantiate an opinion with an example.',
  },
  {
    word: 'Nuance',
    meaning: 'A subtle but important distinction.',
    example: 'There is a nuance in how these two solutions handle errors.',
    prompt: 'Describe a nuance between two similar ideas.',
  },
  {
    word: 'Pragmatic',
    meaning: 'Focused on practical outcomes.',
    example: 'A pragmatic first step is to test the smallest version.',
    prompt: 'Suggest a pragmatic solution to a problem.',
  },
  {
    word: 'Constructive',
    meaning: 'Helpful and focused on improvement.',
    example: 'I would welcome constructive feedback on my presentation.',
    prompt: 'Give a colleague constructive feedback.',
  },
  {
    word: 'Prioritise',
    meaning: 'Decide which task deserves attention first.',
    example: 'We should prioritise the issues affecting users.',
    prompt: 'Explain what you will prioritise this week.',
  },
  {
    word: 'Accountable',
    meaning: 'Responsible for decisions and results.',
    example: 'I will be accountable for the final implementation.',
    prompt: 'Describe a time you were accountable for an outcome.',
  },
  {
    word: 'Coherent',
    meaning: 'Clear, logical and connected.',
    example: 'Your explanation was coherent and easy to follow.',
    prompt: 'Turn several ideas into a coherent summary.',
  },
  {
    word: 'Empathy',
    meaning: 'Understanding another person’s feelings or situation.',
    example: 'Empathy helps us ask questions without assumptions.',
    prompt: 'Show empathy when a teammate makes a mistake.',
  },
  {
    word: 'Consensus',
    meaning: 'General agreement in a group.',
    example: 'We reached a consensus after discussing the options.',
    prompt: 'Explain how to reach consensus in a meeting.',
  },
  {
    word: 'Trade-off',
    meaning: 'A compromise between competing advantages.',
    example: 'The trade-off is lower cost versus longer delivery time.',
    prompt: 'Describe a trade-off in a recent decision.',
  },
  {
    word: 'Synthesize',
    meaning: 'Combine information into a useful conclusion.',
    example: 'I will synthesize everyone’s feedback into three recommendations.',
    prompt: 'Synthesize two opinions into one conclusion.',
  },
  {
    word: 'Proactive',
    meaning: 'Taking initiative before problems occur.',
    example: 'I took a proactive approach by preparing questions early.',
    prompt: 'Describe one proactive step you can take tomorrow.',
  },
  {
    word: 'Intentional',
    meaning: 'Done on purpose rather than automatically.',
    example: 'I am practicing intentional pauses instead of filler words.',
    prompt: 'Explain how to become more intentional in communication.',
  },
  {
    word: 'Persuasive',
    meaning: 'Convincing through reasons and evidence.',
    example: 'The proposal was persuasive because it included data.',
    prompt: 'Make a persuasive case for a small change.',
  },
  {
    word: 'Resilient',
    meaning: 'Able to recover from difficulty.',
    example: 'Our team stayed resilient after the failed launch.',
    prompt: 'Share a moment when you remained resilient.',
  },
  {
    word: 'Transparent',
    meaning: 'Open and honest about relevant information.',
    example: 'Let me be transparent about what we have not tested.',
    prompt: 'Give a transparent progress update.',
  },
  {
    word: 'Impact',
    meaning: 'The effect or consequence of an action.',
    example: 'The change had a measurable impact on response time.',
    prompt: 'Describe the impact of one personal habit.',
  },
  {
    word: 'Insight',
    meaning: 'A useful understanding gained from information.',
    example: 'One insight from our feedback is that users prefer shorter steps.',
    prompt: 'Share an insight you learned recently.',
  },
];

export const QUESTION_SKILLS = [
  {
    title: 'Ask for clarification',
    pattern: 'Could you clarify [specific point]?',
    example: 'Could you clarify which deadline matters most?',
    weak: 'What?',
    challenge: 'Ask a clear question about an ambiguous instruction.',
  },
  {
    title: 'Ask an open-ended question',
    pattern: 'What led you to [decision or opinion]?',
    example: 'What led you to choose this approach?',
    weak: 'Was it good?',
    challenge: 'Turn a yes-or-no question into an open-ended question.',
  },
  {
    title: 'Listen and follow up',
    pattern: 'You mentioned [detail]. Could you tell me more about [aspect]?',
    example: 'You mentioned tight timelines. What made them challenging?',
    weak: 'Anything else?',
    challenge: 'Create one specific follow-up based on a point someone shared.',
  },
  {
    title: 'Explore the reasoning',
    pattern: 'What evidence supports [conclusion]?',
    example: 'What evidence supports the projected improvement?',
    weak: 'Are you sure?',
    challenge: 'Ask for the reasoning behind a recommendation respectfully.',
  },
  {
    title: 'Understand constraints',
    pattern: 'What constraints should we consider before [action]?',
    example: 'What constraints should we consider before launching?',
    weak: 'Can we do it?',
    challenge: 'Ask about time, budget, or technical constraints.',
  },
  {
    title: 'Seek alternatives',
    pattern: 'What other options did you consider?',
    example: 'What other options did you consider before selecting this design?',
    weak: 'Why that one?',
    challenge: 'Ask a question that invites alternative solutions.',
  },
  {
    title: 'Understand priorities',
    pattern: 'Which outcome matters most, and why?',
    example: 'Which customer outcome matters most this quarter, and why?',
    weak: 'What do you want?',
    challenge: 'Ask someone to prioritise competing goals.',
  },
  {
    title: 'Make assumptions visible',
    pattern: 'What are we assuming about [topic]?',
    example: 'What are we assuming about how users record videos?',
    weak: 'This will work, right?',
    challenge: 'Challenge an assumption without sounding confrontational.',
  },
  {
    title: 'Ask for actionable feedback',
    pattern: 'What is one specific thing I could improve in [work]?',
    example: 'What is one specific thing I could improve in my explanation?',
    weak: 'Was I good?',
    challenge: 'Ask for feedback that can guide tomorrow’s practice.',
  },
  {
    title: 'Verify understanding',
    pattern: 'Let me check that I understood: [summary]. Is that accurate?',
    example: 'Let me check: you want a shorter onboarding flow. Is that accurate?',
    weak: 'Okay?',
    challenge: 'Summarise someone’s instruction and verify it.',
  },
  {
    title: 'Invite quieter voices',
    pattern: 'What perspective have we not considered yet?',
    example: 'What perspective have we not considered before deciding?',
    weak: 'Any objections?',
    challenge: 'Invite contributions without pressuring anyone.',
  },
  {
    title: 'Ask for next steps',
    pattern: 'What would be a useful next step, and who should own it?',
    example: 'What would be a useful next step after this review?',
    weak: 'Now what?',
    challenge: 'Close a discussion with a constructive question.',
  },
];

function dayNumber(localDate) {
  const [year, month, day] = localDate.split('-').map(Number);
  return Math.floor(Date.UTC(year, month - 1, day) / 86400000);
}
export function dailyLearning(date) {
  const index = dayNumber(date);
  return {
    words: [0, 1, 2].map((offset) => WORDS[(index * 3 + offset) % WORDS.length]),
    question: QUESTION_SKILLS[index % QUESTION_SKILLS.length],
  };
}
export const localDateKey = (date = new Date()) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
