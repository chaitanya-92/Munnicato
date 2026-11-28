import {EXTRA_SPEAKING_TOPICS} from '../data/extraSpeakingTopics.js';

/** Standalone five-minute conversation subjects, not coaching prompts. */
export const SPEAKING_TOPICS = [
  {
    id: 'speaking-001',
    category: 'Everyday',
    difficulty: 'Easy',
    title: 'What is one small habit that makes a day better?',
  },
  {
    id: 'speaking-002',
    category: 'Everyday',
    difficulty: 'Easy',
    title: 'Is a quiet morning better than a busy evening?',
  },
  {
    id: 'speaking-003',
    category: 'Everyday',
    difficulty: 'Easy',
    title: 'What makes a conversation memorable?',
  },
  {
    id: 'speaking-004',
    category: 'Everyday',
    difficulty: 'Easy',
    title: 'What is the best way to spend a free Sunday?',
  },
  {
    id: 'speaking-005',
    category: 'Everyday',
    difficulty: 'Medium',
    title: 'Can ordinary routines make life extraordinary?',
  },
  {
    id: 'speaking-006',
    category: 'Everyday',
    difficulty: 'Medium',
    title: 'How much technology is too much in daily life?',
  },
  {
    id: 'speaking-007',
    category: 'Personal Growth',
    difficulty: 'Easy',
    title: 'What would you do if money were not a concern?',
  },
  {
    id: 'speaking-008',
    category: 'Personal Growth',
    difficulty: 'Easy',
    title: 'What is a lesson you wish you had learned earlier?',
  },
  {
    id: 'speaking-009',
    category: 'Personal Growth',
    difficulty: 'Easy',
    title: 'Which personal habit are you most proud of?',
  },
  {
    id: 'speaking-010',
    category: 'Personal Growth',
    difficulty: 'Medium',
    title: 'Does failure teach more than success?',
  },
  {
    id: 'speaking-011',
    category: 'Personal Growth',
    difficulty: 'Medium',
    title: 'Is discipline more important than motivation?',
  },
  {
    id: 'speaking-012',
    category: 'Personal Growth',
    difficulty: 'Hard',
    title: 'Can ambition ever become unhealthy?',
  },
  {
    id: 'speaking-013',
    category: 'Technology',
    difficulty: 'Easy',
    title: 'What is one invention you could not live without?',
  },
  {
    id: 'speaking-014',
    category: 'Technology',
    difficulty: 'Easy',
    title: 'What would your life look like without a smartphone?',
  },
  {
    id: 'speaking-015',
    category: 'Technology',
    difficulty: 'Medium',
    title: 'Is artificial intelligence making people more creative?',
  },
  {
    id: 'speaking-016',
    category: 'Technology',
    difficulty: 'Medium',
    title: 'Should AI be used in every classroom?',
  },
  {
    id: 'speaking-017',
    category: 'Technology',
    difficulty: 'Hard',
    title: 'Should a machine ever make a life-changing decision?',
  },
  {
    id: 'speaking-018',
    category: 'Technology',
    difficulty: 'Hard',
    title: 'Is privacy possible in a connected world?',
  },
  {
    id: 'speaking-019',
    category: 'Career',
    difficulty: 'Easy',
    title: 'What would your dream job look like?',
  },
  {
    id: 'speaking-020',
    category: 'Career',
    difficulty: 'Easy',
    title: 'What makes someone a great teammate?',
  },
  {
    id: 'speaking-021',
    category: 'Career',
    difficulty: 'Medium',
    title: 'Should everyone start their career at a startup?',
  },
  {
    id: 'speaking-022',
    category: 'Career',
    difficulty: 'Medium',
    title: 'Is a high salary worth a stressful job?',
  },
  {
    id: 'speaking-023',
    category: 'Career',
    difficulty: 'Hard',
    title: 'Should job security matter more than career growth?',
  },
  {
    id: 'speaking-024',
    category: 'Career',
    difficulty: 'Hard',
    title: 'Can someone lead well without being an expert?',
  },
  {
    id: 'speaking-025',
    category: 'Debate',
    difficulty: 'Easy',
    title: 'Should students have homework every day?',
  },
  {
    id: 'speaking-026',
    category: 'Debate',
    difficulty: 'Easy',
    title: 'Is reading better than watching videos to learn?',
  },
  {
    id: 'speaking-027',
    category: 'Debate',
    difficulty: 'Medium',
    title: 'Should schools teach financial literacy?',
  },
  {
    id: 'speaking-028',
    category: 'Debate',
    difficulty: 'Medium',
    title: 'Is remote work better than office work?',
  },
  {
    id: 'speaking-029',
    category: 'Debate',
    difficulty: 'Hard',
    title: 'Should social media platforms restrict political misinformation?',
  },
  {
    id: 'speaking-030',
    category: 'Debate',
    difficulty: 'Hard',
    title: 'Is competition necessary for innovation?',
  },
  {
    id: 'speaking-031',
    category: 'Storytelling',
    difficulty: 'Easy',
    title: 'What is a childhood memory that still makes you smile?',
  },
  {
    id: 'speaking-032',
    category: 'Storytelling',
    difficulty: 'Easy',
    title: 'What is the most surprising thing that happened to you?',
  },
  {
    id: 'speaking-033',
    category: 'Storytelling',
    difficulty: 'Easy',
    title: 'Which person changed your perspective on life?',
  },
  {
    id: 'speaking-034',
    category: 'Storytelling',
    difficulty: 'Medium',
    title: 'When did you have to change your mind about something?',
  },
  {
    id: 'speaking-035',
    category: 'Storytelling',
    difficulty: 'Medium',
    title: 'What is a mistake that became a useful lesson?',
  },
  {
    id: 'speaking-036',
    category: 'Storytelling',
    difficulty: 'Hard',
    title: 'Which difficult decision shaped who you are today?',
  },
  {
    id: 'speaking-037',
    category: 'Society',
    difficulty: 'Easy',
    title: 'What makes a city a great place to live?',
  },
  {
    id: 'speaking-038',
    category: 'Society',
    difficulty: 'Easy',
    title: 'How can strangers make each other feel welcome?',
  },
  {
    id: 'speaking-039',
    category: 'Society',
    difficulty: 'Medium',
    title: 'Is social media making people feel more isolated?',
  },
  {
    id: 'speaking-040',
    category: 'Society',
    difficulty: 'Medium',
    title: 'Should public transport be free in large cities?',
  },
  {
    id: 'speaking-041',
    category: 'Society',
    difficulty: 'Hard',
    title: 'Do people have a responsibility to challenge unfair traditions?',
  },
  {
    id: 'speaking-042',
    category: 'Society',
    difficulty: 'Hard',
    title: 'What does a fair society actually look like?',
  },
  {
    id: 'speaking-043',
    category: 'Creativity',
    difficulty: 'Easy',
    title: 'What would you build if you had unlimited resources?',
  },
  {
    id: 'speaking-044',
    category: 'Creativity',
    difficulty: 'Easy',
    title: 'If you could invent a holiday, what would it celebrate?',
  },
  {
    id: 'speaking-045',
    category: 'Creativity',
    difficulty: 'Medium',
    title: 'Can creativity be taught?',
  },
  {
    id: 'speaking-046',
    category: 'Creativity',
    difficulty: 'Medium',
    title: 'Is boredom essential for original thinking?',
  },
  {
    id: 'speaking-047',
    category: 'Creativity',
    difficulty: 'Hard',
    title: 'Can art be meaningful without an audience?',
  },
  {
    id: 'speaking-048',
    category: 'Creativity',
    difficulty: 'Hard',
    title: 'Does technology help or weaken human imagination?',
  },
  {
    id: 'speaking-049',
    category: 'Philosophy',
    difficulty: 'Easy',
    title: 'What does a meaningful life look like to you?',
  },
  {
    id: 'speaking-050',
    category: 'Philosophy',
    difficulty: 'Easy',
    title: 'Is happiness a choice or a circumstance?',
  },
  {
    id: 'speaking-051',
    category: 'Philosophy',
    difficulty: 'Medium',
    title: 'Does success always require sacrifice?',
  },
  {
    id: 'speaking-052',
    category: 'Philosophy',
    difficulty: 'Medium',
    title: 'Is comfort the enemy of growth?',
  },
  {
    id: 'speaking-053',
    category: 'Philosophy',
    difficulty: 'Hard',
    title: 'Would life feel meaningful if nothing ever went wrong?',
  },
  {
    id: 'speaking-054',
    category: 'Philosophy',
    difficulty: 'Hard',
    title: 'Are people defined more by their intentions or their actions?',
  },
  {
    id: 'speaking-055',
    category: 'Relationships',
    difficulty: 'Easy',
    title: 'What makes a friendship last?',
  },
  {
    id: 'speaking-056',
    category: 'Relationships',
    difficulty: 'Easy',
    title: 'What is the best way to show appreciation?',
  },
  {
    id: 'speaking-057',
    category: 'Relationships',
    difficulty: 'Medium',
    title: 'Is honesty always the best policy?',
  },
  {
    id: 'speaking-058',
    category: 'Relationships',
    difficulty: 'Medium',
    title: 'Should friends always agree on important values?',
  },
  {
    id: 'speaking-059',
    category: 'Relationships',
    difficulty: 'Hard',
    title: 'Can a disagreement make a relationship stronger?',
  },
  {
    id: 'speaking-060',
    category: 'Relationships',
    difficulty: 'Hard',
    title: 'What do people owe to their communities?',
  },
  {
    id: 'speaking-061',
    category: 'Abstract',
    difficulty: 'Easy',
    title: 'If your life had a theme song, what would it represent?',
  },
  {
    id: 'speaking-062',
    category: 'Abstract',
    difficulty: 'Easy',
    title: 'If you could pause time for an hour, what would you do?',
  },
  {
    id: 'speaking-063',
    category: 'Abstract',
    difficulty: 'Medium',
    title: 'Is silence more powerful than words?',
  },
  {
    id: 'speaking-064',
    category: 'Abstract',
    difficulty: 'Medium',
    title: 'If fear had a color, what would it be?',
  },
  {
    id: 'speaking-065',
    category: 'Abstract',
    difficulty: 'Hard',
    title: 'Is a perfect world necessarily a boring world?',
  },
  {
    id: 'speaking-066',
    category: 'Abstract',
    difficulty: 'Hard',
    title: 'Would you rather know the future or change the past?',
  },
  ...EXTRA_SPEAKING_TOPICS,
];

export const TOPIC_CATEGORIES = ['All', ...new Set(SPEAKING_TOPICS.map((topic) => topic.category))];
export const TOPIC_DIFFICULTIES = ['All', 'Easy', 'Medium', 'Hard'];

/** Deterministic daily spotlight in the user's local time zone. */
export function topicOfTheDay(date = new Date()) {
  const utcDay = Math.floor(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000,
  );
  return SPEAKING_TOPICS[((utcDay % SPEAKING_TOPICS.length)+SPEAKING_TOPICS.length)%SPEAKING_TOPICS.length];
}

/** A fresh random selection that avoids repeating the topic currently on screen. */
export function pickRandomTopic(topics, previousId, random = Math.random) {
  if (!topics.length) return null;
  const otherTopics = topics.filter((topic) => topic.id !== previousId);
  const candidates = otherTopics.length ? otherTopics : topics;
  return candidates[Math.floor(random() * candidates.length)];
}

// Bound the index DOM while preserving discovery and search across all topics.
export const TOPIC_PAGE_SIZE=40;
export function topicIndexPage(topics,currentId){
 const index=Math.max(0,topics.findIndex(topic=>topic.id===currentId));
 const page=Math.floor(index/TOPIC_PAGE_SIZE),pageCount=Math.max(1,Math.ceil(topics.length/TOPIC_PAGE_SIZE));
 return {page,pageCount,rows:topics.slice(page*TOPIC_PAGE_SIZE,(page+1)*TOPIC_PAGE_SIZE)};
}
