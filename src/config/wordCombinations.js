import {WORD_COMBINATIONS} from '../data/wordCombinations.js';
export {WORD_COMBINATIONS};
export const COMBINATION_CATEGORIES=[...new Set(WORD_COMBINATIONS.map(x=>x.category))];
export function filterCombinations(query='',category='all'){
 const q=query.trim().toLowerCase();
 return WORD_COMBINATIONS.filter(x=>(category==='all'||x.category===category)&&[x.phrase,x.meaning,x.example,x.category].some(s=>s.toLowerCase().includes(q)));
}
