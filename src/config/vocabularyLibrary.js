import headwords from '../data/ngsl-headwords.json';
import compiled from '../data/vocabulary-enriched.json';
import { WORDS } from './dailyLearning.js';
import {isPracticeHeadword,prioritizePracticeWords,dailyCommunicationWords} from './vocabularyPolicy.js';
const curated=new Map(WORDS.map(item=>[item.word.toLowerCase(),item]));
const ranks=new Map(headwords.map((word,i)=>[word,i]));
export const hasCompleteLesson=item=>Boolean(item.meaning&&item.example&&item.prompt&&item.dictionary?.phonetics?.some(p=>p.text));
const eligible=[...new Set([...headwords,...curated.keys()])].filter(word=>isPracticeHeadword(word,ranks.get(word))).map(word=>{
 const local=compiled.entries[word],editorial=curated.get(word);
 return {id:word,text:word,category:'Practical vocabulary',...local,...editorial,editorial:Boolean(editorial),dictionary:local};
});
export const VOCABULARY_LIBRARY=prioritizePracticeWords(eligible.filter(hasCompleteLesson));
export const DAILY_VOCABULARY=VOCABULARY_LIBRARY;
export const vocabularyForDay=(date,count)=>dailyCommunicationWords(DAILY_VOCABULARY,date,count);
