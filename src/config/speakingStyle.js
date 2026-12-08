import {SPEAKING_INSPIRATIONS} from './speakingInspirations.js';
export const STYLE_TRAITS=[['vocabulary','Vocabulary & expressions'],['pronunciation','Pronunciation & stress'],['rhythm','Rhythm & pauses'],['conversation','Conversational delivery'],['storytelling','Storytelling'],['confidence','Confidence & delivery'],['body','Body language'],['humour','Humour & spontaneity']];
export const STYLE_INTENSITIES=[['light','Light · 25% of training days'],['balanced','Balanced · 50% of training days'],['immersive','Immersive · 75% of training days']];
export const STYLE_ACCENTS=[['natural','Improve my natural accent'],['american','American English reference'],['british','British English reference'],['reference','Observe speaker pronunciation']];
const byId=id=>SPEAKING_INSPIRATIONS.find(p=>p.id===id);
const defaults={Voice:['rhythm','pronunciation','confidence'],Structure:['storytelling','vocabulary','confidence'],Conversation:['conversation','vocabulary','rhythm'],Storytelling:['storytelling','humour','conversation'],Professional:['vocabulary','confidence','conversation'],'Body Language':['body','confidence','storytelling']};
export function normalizeStyle(raw){
 if(!raw||!byId(raw.primary)||!STYLE_INTENSITIES.some(([id])=>id===raw.intensity)||!STYLE_ACCENTS.some(([id])=>id===raw.accent)||!Array.isArray(raw.traits))return null;
 const traits=[...new Set(raw.traits)];if(!traits.length||traits.some(t=>!STYLE_TRAITS.some(([id])=>id===t)))return null;
 const influences={};for(const t of traits){const id=raw.influences?.[t];if(id!==undefined&&id!==''&&!byId(id))return null;if(id&&id!==raw.primary)influences[t]=id;}
 return {version:1,primary:raw.primary,intensity:raw.intensity,accent:raw.accent,traits,influences};
}
export const defaultStyle=id=>normalizeStyle({primary:id,intensity:'balanced',accent:'natural',traits:id==='andrew-tate'?['confidence','rhythm','conversation','vocabulary']:defaults[byId(id)?.skill]||defaults.Conversation});
const cues={
 vocabulary:['Use two precise expressions that fit the meaning, rather than forcing impressive words.','Which expressions felt natural, and which sounded forced?'],
 pronunciation:['Notice one sound or stressed syllable in the reference. Repeat slowly, then use it in your own sentence.','Which sound or word stress became clearer? Listen to your own audio.'],
 rhythm:['Pause briefly between ideas and stress words that carry meaning.','Where did a pause or emphasis make your message easier to follow?'],
 conversation:['Answer directly, add one specific detail, then invite a natural follow-up.','Did your response address the question and leave room for the other person?'],
 storytelling:['Describe the situation, a turning point and what you learned.','Could a listener follow the sequence and understand why it mattered?'],
 confidence:['Speak at a comfortable volume, finish your thoughts and state your opinion respectfully.','Which moment sounded clear and assured to you?'],
 body:['Use comfortable posture and a purposeful gesture only when it supports meaning.','Watch muted video: did movement support the message?'],
 humour:['Use a light, relevant observation if appropriate; do not force a joke.','Did the spontaneous remark fit the situation and respect the listener?']
};
const topics={
 Voice:['Explain a habit that improved your life.','Describe a decision under pressure.','Explain a useful skill to a beginner.','Tell someone why a small achievement mattered.'],
 Structure:['Explain why a project matters.','Compare two approaches to a familiar problem.','Present an idea to improve your community.','Describe a change you would make and why.'],
 Conversation:['Describe a creative interest and how it began.','Explain a moment that changed your perspective.','Talk about something you learned from a friend.','Describe a time you changed your mind.','Discuss an ambition and an obstacle you face.','Explain what makes a friendship meaningful.','Describe a memorable everyday conversation.','Talk about a skill you want to develop.'],
 Storytelling:['Tell a story about a small mistake and its lesson.','Describe an unexpected change in your life.','Tell a story about helping someone.','Describe a moment that made you laugh.'],
 Professional:['Explain a difficult decision in plain language.','Describe how you would solve a team problem.','Explain the benefit of a project to a new colleague.','Discuss a disagreement and a practical next step.'],
 'Body Language':['Describe an experience with a clear beginning and ending.','Explain a process using purposeful gestures.','Tell a short story about a surprising event.','Present a familiar idea to a small audience.']
};
const themeWords={Voice:/clar|emphas|pace|voice|listen|express|stress|sound|pause|speak|deliver/,Structure:/reason|explain|objective|purpose|conclusion|coher|precis|context|compare|summar|evidence|logic/,Conversation:/reflect|perspect|acknowledge|honest|share|listen|empath|curios|relevant|authentic|experience|opinion|interest|consider|interpret|connect/,Storytelling:/describe|experience|reflect|detail|example|imagin|engag|creativ|compell|context|change|memory|lesson/,Professional:/objective|precis|credible|evaluate|collabor|initiative|priorit|clar|feedback|compromise|account|rationale|negotia/,'Body Language':/notice|express|aware|comfortable|confiden|emphas|clear|gesture|posture|intent|engag|focus/};
export function styleAssignment(raw,number,band){
 const p=normalizeStyle(raw);if(!p)return null;
 const pattern={light:[0],balanced:[0,2],immersive:[0,1,2]}[p.intensity],index=number-1;
 if(!pattern.includes(index%4))return null;
 const ordinal=Math.floor(index/4)*pattern.length+pattern.indexOf(index%4),trait=p.traits[ordinal%p.traits.length],speaker=byId(p.influences[trait]||p.primary),pool=topics[speaker.skill]||topics.Conversation;
 return {version:1,speakerId:speaker.id,name:speaker.name,skill:speaker.skill,primary:p.primary,trait,traits:p.traits,accent:p.accent,intensity:p.intensity,source:{title:speaker.title,url:speaker.url},observe:speaker.observe,exercise:speaker.exercise,topic:pool[(ordinal+Math.floor(index/84))%pool.length],cue:cues[trait][0],review:cues[trait][1],levelCue:band===0?'Use short complete sentences and one example.':band===1?'Give a clear point, specific example and natural closing.':'Address nuance or an alternative viewpoint, then close concisely.',phase:['Observe & establish a baseline','Practise & transfer','Apply independently'][Math.floor((index%84)/28)],ordinal};
}
const scenarios={Voice:['challenge','learning','college'],Structure:['project','opinion','career'],Conversation:['friend','career','change','social','learning','family'],Storytelling:['friend','change','challenge'],Professional:['project','career','opinion'],'Body Language':['challenge','friend','change']};
export function styleScenario(style){const pool=scenarios[style.skill]||scenarios.Conversation;return pool[style.ordinal%pool.length];}
export const stylePrompt=style=>style?style.topic+' '+style.levelCue+' Focus: '+style.cue:'';
function blend(base,candidates,count,offset,key){const unique=[...new Map(candidates.map(x=>[key(x),x])).values()],chosen=[];for(let i=0;i<Math.min(count,unique.length);i++)chosen.push(unique[(offset*count+i)%unique.length]);const seen=new Set(chosen.map(key));return [...chosen,...base.filter(x=>!seen.has(key(x)))].slice(0,base.length);}
export function styleLessonSet(base,style,words,expressions,band){
 if(!style||!style.traits.includes('vocabulary'))return base;
 const pattern=themeWords[style.skill]||themeWords.Conversation,count={light:2,balanced:4,immersive:6}[style.intensity];
 const related=words.filter(w=>w.band===band&&pattern.test(w.word.toLowerCase())&&w.ipa&&w.meaning&&w.example);
 const phrases=expressions.filter(x=>x.band===band&&/reflect|opinion|experience|interest|clarif|story|understand|explain|disagree|friend|listen|think|feel|reason|perspect|support/i.test([x.situation,x.context,x.meaning].join(' ')));
 return {...base,words:blend(base.words,related,count,style.ordinal,x=>x.word.toLowerCase()),expressions:blend(base.expressions,phrases,count,style.ordinal,x=>x.id)};
}
export const styleVoice=accent=>accent==='american'?'auto-us':accent==='british'?'auto-gb':undefined;
