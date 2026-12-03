// Shared catalog. Game scores describe completed objective rounds, not language proficiency.
export const GAME_GROUPS=[
 ['conversation','Conversation'],['speaking','Speaking'],['words','Word games'],['reasoning','Grammar & reasoning'],['listening','Listening'],['social','Social skills']
];
const group=(category,rows)=>rows.map(([id,title,description,engine])=>({id,title,description,engine,category}));
export const GAMES=[
 ...group('conversation',[
 ['random-conversation','Random Conversation','Chat with an unpredictable practice partner.','chat'],
 ['what-to-say','What Would You Say?','Respond to an unexpected situation.','chat'],
 ['keep-going','Keep It Going','Keep a conversation flowing naturally.','chat'],
 ['question-master','Question Master','Ask meaningful follow-up questions.','chat'],
 ['awkward-silence','Awkward Silence','Restart a stalled conversation.','chat'],
 ['conversation-detective','Conversation Detective','Spot and repair communication mistakes.','quiz'],
 ['role-reversal','Role Reversal','Try the other person’s perspective.','chat']]),
 ...group('speaking',[
 ['just-a-minute','Just a Minute','Speak for sixty seconds on a surprise topic.','speech'],
 ['topic-roulette','Random Topic Roulette','Spin for a new speaking topic.','speech'],
 ['story-builder','Story Builder','Use five words in one original story.','speech'],
 ['sell-this','Sell Me This','Persuade someone to try an everyday object.','speech'],
 ['explain-five','Explain Like I’m Five','Explain something complicated in simple words.','speech'],
 ['forbidden-words','Forbidden Words','Describe an idea without its obvious words.','speech'],
 ['filler-challenge','Filler Word Challenge','Review your fillers after a short talk.','speech'],
 ['rapid-fire','Rapid Fire','Answer short, unexpected questions.','speech'],
 ['picture-story','Picture to Story','Invent a story from a visual scene.','speech']]),
 ...group('words',[
 ['wordle','Wordle-style Guess','Guess the five-letter word in six attempts.','wordle'],
 ['word-association','Word Association','Find the meaningful connection.','quiz'],
 ['vocabulary-sprint','Vocabulary Sprint','Recall precise meanings.','quiz'],
 ['word-detective','Word Detective','Identify the word from its clue.','quiz'],
 ['synonym-battle','Synonym Battle','Find the closest equivalent.','quiz'],
 ['word-upgrade','Word Upgrade','Replace an ordinary phrase with a precise word.','quiz'],
 ['word-connections','Word Connections','Find four groups of four related words.','groups'],
 ['context-master','Context Master','Choose the word that fits a sentence.','quiz'],
 ['crossword','Mini Crossword','Solve intersecting vocabulary clues.','crossword']]),
 ...group('reasoning',[
 ['grammar-battle','Grammar Battle','Choose the correct sentence.','quiz'],
 ['sentence-surgeon','Sentence Surgeon','Repair a sentence error.','quiz'],
 ['sentence-builder','Sentence Builder','Reorder words into a sentence.','order'],
 ['para-jumble','Para Jumble','Put sentences into a coherent paragraph.','order'],
 ['odd-sentence','Odd Sentence Out','Find the sentence that does not belong.','quiz'],
 ['missing-sentence','Missing Sentence','Complete the missing link in a paragraph.','quiz'],
 ['summary-master','Summary Master','Choose the best summary.','quiz'],
 ['inference-detective','Inference Detective','Find what the text supports.','quiz'],
 ['argument-master','Argument Master','Evaluate the strength of an argument.','quiz'],
 ['reading-sprint','Reading Sprint','Answer comprehension questions from a passage.','quiz']]),
 ...group('listening',[
 ['listen-recall','Listen & Recall','Listen, then recall an important detail.','listen'],
 ['shadowing','Shadowing Challenge','Listen and imitate a reference phrase.','speech'],
 ['minimal-pair','Minimal Pair Challenge','Distinguish similar English sounds.','listen'],
 ['missing-word','Missing Word','Listen and identify a missing word.','listen'],
 ['listen-retell','Listen & Retell','Retell a short passage in your own words.','speech'],
 ['detail-detective','Detail Detective','Remember details from a spoken exchange.','listen']]),
 ...group('social',[
 ['social-dilemma','Social Dilemma','Choose a constructive response to a tricky situation.','quiz'],
 ['assertiveness','Assertiveness Challenge','Practise setting respectful boundaries.','chat'],
 ['debate-arena','Debate Arena','Defend an opinion against counterarguments.','chat'],
 ['negotiation','Negotiation Room','Find a mutually useful agreement.','chat'],
 ['emotion-detective','Emotion Detective','Recognise plausible emotions from context.','quiz'],
 ['first-impressions','First Impressions','Practise introducing yourself.','chat'],
 ['interview-roulette','Interview Roulette','Answer an unexpected interview question.','chat'],
 ['difficult-conversations','Difficult Conversations','Handle disagreement and feedback.','chat']])
];
export const gameById=id=>GAMES.find(g=>g.id===id);
export const RANK_METRICS=['overall','activeSeconds','practiceDays','gamesPlayed','gamePoints'];
export const utcDay=(now=Date.now())=>new Date(now).toISOString().slice(0,10);
export function utcWeek(now=Date.now()){const d=new Date(now);d.setUTCHours(0,0,0,0);d.setUTCDate(d.getUTCDate()-((d.getUTCDay()+6)%7));return utcDay(d);}
export const emptyStats=()=>({activeSeconds:0,practiceDays:0,gamesPlayed:0,gamePoints:0,overall:0});
export function addStats(old={},delta={}){const s=emptyStats();for(const k of Object.keys(s))s[k]=Math.max(0,Number(old[k])||0)+Math.max(0,Number(delta[k])||0);return s;}
export const activeCredit=(last,now)=>Number.isFinite(last)&&now-last>=10000&&now-last<=45000?Math.min(30,Math.floor((now-last)/1000)):0;
export function validAlias(s){return typeof s==='string'&&/^[\p{L}\p{N} _.-]{3,24}$/u.test(s.trim());}
