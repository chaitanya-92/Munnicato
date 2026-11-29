import {readFileSync} from 'node:fs';
import {WORDS} from '../src/config/dailyLearning.js';
import {GRAMMAR_EXERCISES} from '../src/data/grammarExercises.js';
import {CONVERSATION_EXPRESSIONS} from '../src/data/conversationToolkit.js';
import {WORD_COMBINATIONS} from '../src/data/wordCombinations.js';
import {SPEAKING_TOPICS} from '../src/config/speakingTopics.js';
import {BUILTIN_QUESTIONS} from '../src/config/questionAcademy.js';
import {SOUND_LESSONS,PROJECTION_DRILLS,PRONUNCIATION_PASSAGES} from '../src/config/pronunciation.js';
import {MINIMAL_PAIRS,TONGUE_TWISTERS,SHADOWING,RHYTHM,TRAINING_STAGES} from '../src/config/speechTraining.js';
import {COACH_EXERCISES} from '../src/config/coaching.js';
import {COMMUNICATION_DRILLS,LISTENING_LESSONS,JOURNEY_WORDS,PLACEMENT_QUESTIONS} from '../src/data/communicationCurriculum.js';
const headwords=JSON.parse(readFileSync(new URL('../src/data/ngsl-headwords.json',import.meta.url),'utf8'));
const questions=JSON.parse(readFileSync(new URL('../src/data/conversation-questions.json',import.meta.url),'utf8'));
const original='Munnicato editorial';
const difficulty=x=>['Easy','Beginner','Foundation'].includes(x)?0:['Hard','Advanced'].includes(x)?2:1;
const curated=new Map(WORDS.map(x=>[x.word.toLowerCase(),x]));
const journeyWords=new Map(JOURNEY_WORDS.map(x=>[x.id,x]));
const grammarBand=x=>{
 // Conservative editorial grouping; not a calibrated CEFR classification.
 if(/^(agreement|articles|article|questions|question|pronouns|pronoun|preposition|prep)-0[1-4]$/.test(x.id))return 0;
 if(/reported speech|passive voice|sentence structure/i.test(x.category)||/inversion|counterfactual|subjunctive/i.test(x.explanation))return 2;
 return 1;
};
const phraseBand=x=>x.section==='Idioms'||x.section==='Professional phrases'||x.section==='Storytelling phrases'?2:x.section==='Quick responses'&&x.text.length<=25||x.section==='Sentence starters'&&x.id.startsWith('p-')?0:1;
const item=(type,id,source,data,band=null)=>({...data,id,type,source,band,levelStatus:band===null?'unclassified':'provisional'});
function createCatalog(){
 return [
 ...[...new Set([...headwords,...curated.keys(),...journeyWords.keys()])].map(id=>item('word',id,headwords.includes(id)?'NGSL CC BY-SA 4.0; editorial practice where present':original,{word:id,...curated.get(id),...journeyWords.get(id)},journeyWords.get(id)?.band??null)),
 ...GRAMMAR_EXERCISES.map(x=>item('grammar',x.id,original,x,grammarBand(x))),
 ...CONVERSATION_EXPRESSIONS.map(x=>item('expression',x.id,original,x,phraseBand(x))),
 ...WORD_COMBINATIONS.map(x=>item('collocation',x.id,original,x,null)),
 ...SPEAKING_TOPICS.map(x=>item('topic',x.id,original,x,difficulty(x.difficulty))),
 ...questions.map(x=>item('question',x.id,original,x,null)),
 ...BUILTIN_QUESTIONS.map(x=>item('question-skill',x.id,x.source||original,x,difficulty(x.difficulty))),
 ...SOUND_LESSONS.map(x=>item('sound',x.id,original,x,null)),
 ...MINIMAL_PAIRS.map(x=>item('minimal-pair',x.id,original,x,null)),
 ...TONGUE_TWISTERS.map(x=>item('tongue-twister',x.id,original,x,difficulty(x.level))),
 ...SHADOWING.map(x=>item('shadowing',x.id,original,x,difficulty(x.level))),
 ...RHYTHM.map(x=>item('rhythm',x.id,original,x,null)),
 ...TRAINING_STAGES.map(x=>item('training-stage',x.id,original,x,null)),
 ...PROJECTION_DRILLS.map((x,i)=>item('projection',x.id||'projection-'+i,original,x,null)),
 ...PRONUNCIATION_PASSAGES.map((x,i)=>item('passage',x.id||'passage-'+i,original,x,null)),
 ...COACH_EXERCISES.map(x=>item('coach',x.id,original,x,null)),
 ...COMMUNICATION_DRILLS.map(x=>item('communication',x.id,original,x,x.band)),
 ...LISTENING_LESSONS.map(x=>item('listening',x.id,original,x,x.band)),
 ...PLACEMENT_QUESTIONS.map(x=>item('placement',x.id,original,x,x.band))
 ];
}
export const LEARNING_CATALOG=createCatalog();
export const findContent=(type,id)=>LEARNING_CATALOG.find(x=>x.type===type&&x.id===id)||null;
