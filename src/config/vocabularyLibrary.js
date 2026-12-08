import {SPOKEN_WORDS,spokenLibraryItem,spokenWordsForDate} from './spokenEnglishCore.js';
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
const core=SPOKEN_WORDS.map(spokenLibraryItem),coreIds=new Set(core.map(x=>x.id));
export const VOCABULARY_LIBRARY=[...core,...prioritizePracticeWords(eligible.filter(hasCompleteLesson)).filter(x=>!coreIds.has(x.id))];
export const DAILY_VOCABULARY=VOCABULARY_LIBRARY;
export const vocabularyForDay=(date,count,spoken=false)=>spoken?spokenWordsForDate(date,count).map(spokenLibraryItem):dailyCommunicationWords(DAILY_VOCABULARY,date,count);
