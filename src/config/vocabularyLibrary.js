import headwords from '../data/ngsl-headwords.json';
import compiled from '../data/vocabulary-enriched.json';
import { WORDS } from './dailyLearning.js';
import { dailySelection } from './dailyPractice.js';
const curated=new Map(WORDS.map(item=>[item.word.toLowerCase(),item]));
export const VOCABULARY_LIBRARY=[...new Set([...headwords,...curated.keys()])].map(word=>{
 const local=compiled.entries[word];
 return {id:word,text:word,category:'Core vocabulary',...curated.get(word),...local,dictionary:local};
});
export const hasCompleteLesson=item=>Boolean(item.meaning&&item.example&&item.prompt&&item.dictionary?.phonetics?.some(p=>p.text));
export const DAILY_VOCABULARY=VOCABULARY_LIBRARY.filter(hasCompleteLesson);
export const vocabularyForDay=(date,count)=>dailySelection(DAILY_VOCABULARY,date,count,30);
