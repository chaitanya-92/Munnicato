import {WORD_EXAMPLE_ROWS} from '../data/spokenWordExamples.js';
import {PHRASE_EXAMPLE_ROWS} from '../data/spokenPhraseExamples.js';
export const EXAMPLE_CONTEXTS=['Everyday life','Professional','Telephone','Social conversation','Practical learning'];
const normalize=value=>String(value||'').toLowerCase().replaceAll('’',"'").replace(/[.…?!]+$/u,'').trim();
const index=rows=>new Map(rows.map(([key,...sentences])=>[normalize(key),sentences.map((sentence,i)=>({context:EXAMPLE_CONTEXTS[i],sentence}))]));
const words=index(WORD_EXAMPLE_ROWS),phrases=index(PHRASE_EXAMPLE_ROWS);
export function contextualExamples(item,kind){
 const key=normalize(kind==='word'?item?.word||item?.text:item?.text);
 return (kind==='word'?words:phrases).get(key)||[];
}
export function validContextExamples(item,kind){
 const examples=contextualExamples(item,kind);
 return examples.length===5&&new Set(examples.map(x=>normalize(x.sentence))).size===5&&EXAMPLE_CONTEXTS.every((context,i)=>examples[i].context===context&&typeof examples[i].sentence==='string'&&examples[i].sentence.trim().length>10);
}
