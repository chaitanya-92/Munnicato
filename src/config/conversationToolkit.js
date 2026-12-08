import {CONVERSATION_EXPRESSIONS as BASE_EXPRESSIONS} from '../data/conversationToolkit.js';
import {SPOKEN_EXPRESSIONS,spokenExpressionsForDate} from './spokenEnglishCore.js';
const CONVERSATION_EXPRESSIONS=[...SPOKEN_EXPRESSIONS,...BASE_EXPRESSIONS];
import {dailySelection} from './dailyPractice.js';
export {CONVERSATION_EXPRESSIONS};
export const TOOLKIT_SECTIONS=["Sentence starters","Natural expressions","Connecting phrases","Quick responses","Thinking time","Storytelling phrases","Professional phrases","Idioms","Phrasal verbs"];
const ids=new Set(CONVERSATION_EXPRESSIONS.map(x=>x.id));
export const validExpressionId=id=>ids.has(id);
export function dailyExpressions(date,count=5,spoken=false){if(spoken)return spokenExpressionsForDate(date,count);const old=date<'2026-11-29';return dailySelection(old?BASE_EXPRESSIONS.filter(x=>x.id.startsWith('p-')):BASE_EXPRESSIONS,date,count,old?5:20);}
export function filterExpressions({section='all',category='all',register='all',query=''}={}){const q=query.trim().toLowerCase();return CONVERSATION_EXPRESSIONS.filter(x=>(section==='all'||x.section===section)&&(category==='all'||x.category===category)&&(register==='all'||x.register===register)&&[x.text,x.meaning,x.example,x.context,x.category].some(s=>s.toLowerCase().includes(q)));}
export function similarExpressions(item){return CONVERSATION_EXPRESSIONS.filter(x=>x.id!==item.id&&x.section===item.section&&x.category===item.category).slice(0,3);}
export const PHRASE_ALTERNATIVES=[
['I think','Express a view',['In my view','The way I see it',"I'd say that"],'Use when offering a personal opinion.'],
['and then','Continue a sequence',['Shortly afterward','A little later','What happened next was'],'Match the timing.'],
['but','Introduce contrast',['However','Having said that','Even so'],'These may need a new sentence or different punctuation.'],
['because','Explain a cause',['The reason is','This is largely because'],'Adjust the sentence structure.'],
['basically','Simplify',['In essence','To put it simply','In simple terms'],'Use only when simplifying.'],
['you know','Manage hesitation',['A short intentional pause','What I mean is'],'A pause is often best; clarification has its own meaning.'],
["I don't know",'Express uncertainty',["I'm not sure","I'd need to check","It's hard to say"],'Do not imply certainty you do not have.'],
['so','Introduce a result',['As a result','Consequently','For that reason'],'Use for genuine consequences, not every conversational so.'],
['for example','Illustrate',['For instance','To illustrate',"Let's say"],'The last option often introduces a hypothetical example.'],
['I mean','Clarify',['Let me rephrase that','In other words','More precisely'],'Use only when clarification is needed.'],
['okay','Acknowledge information',['Got it','Understood','Thanks for the update'],'Acknowledgment is not necessarily agreement.'],
['yes','Agree or accept',['Absolutely','Sounds good','Certainly'],'Match the response to the question.']
].map(([original,purpose,alternatives,note])=>({original,purpose,alternatives,note}));
export function repeatedOpenings(transcript){const sentences=String(transcript||'').replaceAll('’',"'").split(/[.!?]+/).map(s=>s.trim().toLowerCase());return PHRASE_ALTERNATIVES.filter(x=>!['yes','okay','because'].includes(x.original)).map(item=>{const prefix=item.original.toLowerCase();return {...item,count:sentences.filter(s=>s===prefix||s.startsWith(prefix+' ')||s.startsWith(prefix+',')).length};}).filter(x=>x.count>=3).sort((a,b)=>b.count-a.count).slice(0,5);}
const quizCategories=["Agreement","Acknowledgment","Appreciation","Understanding","Interest","Partial agreement","Polite disagreement","Positive surprise","Encouragement","Empathy","Accepting a suggestion","Uncertainty","Reassurance","Responding to thanks","Compliments","Clarification","Professional commitments","Continuing a story","Declining politely","Congratulations","Apologizing","Accepting an apology","Offering help","Checking a plan","Closing a conversation"];
export function responseQuiz(index=0){const n=Math.max(0,Math.trunc(Number(index)||0));const category=quizCategories[n%quizCategories.length];const candidates=CONVERSATION_EXPRESSIONS.filter(x=>x.section==='Quick responses'&&x.category===category&&x.id.startsWith('ct-'));const correct=candidates[Math.floor(n/quizCategories.length)%candidates.length];const distractors=['Agreement','Empathy','Declining politely','Apologizing','Closing a conversation','Clarification'].filter(c=>c!==category).map(c=>CONVERSATION_EXPRESSIONS.find(x=>x.section==='Quick responses'&&x.category===c&&x.id.startsWith('ct-'))).filter(x=>x&&x.text!==correct.text).slice(0,3);const options=[correct,...distractors],offset=n%4;return {correct,options:[...options.slice(offset),...options.slice(0,offset)],total:quizCategories.length};}
