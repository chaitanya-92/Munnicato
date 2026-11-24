import headwords from '../data/ngsl-headwords.json';
import { WORDS } from './dailyLearning.js';
import { dailySelection } from './dailyPractice.js';
const curated=new Map(WORDS.map(item=>[item.word.toLowerCase(),item]));
export const VOCABULARY_LIBRARY=[...new Set([...headwords,...curated.keys()])].map(word=>({id:word,text:word,category:'Core vocabulary',...curated.get(word)}));
export const vocabularyForDay=(date,count)=>dailySelection(VOCABULARY_LIBRARY,date,count,30);
