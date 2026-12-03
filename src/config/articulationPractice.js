import {SOUND_LESSONS} from './pronunciation.js';
import {SOUND_USAGE} from './realLifeLessons.js';
const bank={
 "th-voiceless": [
  "I think we have three things to discuss.",
  "Thank you for thinking of me.",
  "Take the third path through the park.",
  "I thought the weather would be better.",
  "Both friends thought the plan was worth trying.",
  "Think through the problem before you answer.",
  "The theatre opens at three on Thursday.",
  "I need a thick coat for the cold weather.",
  "We walked along the path for thirty minutes.",
  "My throat feels dry after a long conversation."
 ],
 "th-voiced": [
  "Those are the things that they need.",
  "This is the place we talked about yesterday.",
  "My brother and mother are coming together.",
  "They said the weather was getting warmer.",
  "These are the clothes I bought for them.",
  "I would rather take the other route.",
  "There is another way to solve the problem.",
  "That is the reason they chose this place.",
  "We can gather together after the meeting.",
  "I hope they find their way there safely."
 ],
 "v": [
  "We visited a very lovely village.",
  "I value your advice on this decision.",
  "Please leave a voice message after the tone.",
  "I have five videos to review this evening.",
  "The view from the valley was lovely.",
  "She gave a very convincing overview.",
  "Every evening we practise using our voices.",
  "I believe we can improve with regular practice.",
  "We have several events planned for November.",
  "He travelled to visit his relatives."
 ],
 "w": [
  "We will wait for the water to warm.",
  "Where would you like to walk this weekend?",
  "We went west when the wind became stronger.",
  "I wonder whether we should wait a while.",
  "Would you walk with me to the station?",
  "We were worried about the wet weather.",
  "When will we know which way to go?",
  "We want to welcome everyone warmly.",
  "What would work well for your schedule?",
  "We watched the waves from the window."
 ],
 "f": [
  "Five friends found fresh fruit.",
  "I feel fine after a few minutes of rest.",
  "Please finish the form before Friday.",
  "We found a friendly cafe near the office.",
  "Feel free to ask for further information.",
  "Four families filled the front seats.",
  "The first film was full of funny moments.",
  "My friend offered to fix the fan.",
  "I prefer fresh food for breakfast.",
  "The forecast for Friday looks fine."
 ],
 "r": [
  "Read the red report at a relaxed rate.",
  "Please return the red bag to the right room.",
  "Rachel wrote a really interesting review.",
  "We reached the roundabout just before sunrise.",
  "I remember the reason for our recent trip.",
  "Try to respond rather than rush your reply.",
  "The road runs around the river.",
  "We read the restaurant reviews before leaving.",
  "Repeat the request in a relaxed voice.",
  "Raise a relevant question during the review."
 ],
 "l": [
  "Learn to listen before leading.",
  "Let's leave a little later than usual.",
  "I like long walks along the lake.",
  "Please let me know your latest plan.",
  "Lily learned a lot during the lesson.",
  "Look at the lovely lights along the lane.",
  "I would love to learn another language.",
  "Listen carefully and let the speaker finish.",
  "The local library has a lovely reading room.",
  "Let's look for a less crowded location."
 ],
 "sh": [
  "She should share her short story.",
  "I wish I could finish the shopping today.",
  "She showed me a beautiful shirt.",
  "Please share the schedule with the group.",
  "We should wash the dishes before leaving.",
  "The shop has a shelf full of shoes.",
  "She chose a quiet spot near the shore.",
  "I wish you a short and pleasant journey.",
  "Let's share our thoughts after the show.",
  "She should check the fresh sheets."
 ],
 "s": [
  "Six speakers said the same sentence.",
  "See you at six outside the cinema.",
  "Please send the signed document soon.",
  "The sun was shining over the city.",
  "I saw some students sitting outside.",
  "Let's save some seats for our friends.",
  "Sarah shared a simple suggestion.",
  "We decided to spend Sunday sightseeing.",
  "Please speak slowly so I can understand.",
  "The service starts at seven on Saturday."
 ],
 "ch": [
  "Choose a chair and check your notes.",
  "Which chicken dish would you choose?",
  "I watched the children chase each other.",
  "Could you check the change in the schedule?",
  "We chatted over lunch in the kitchen.",
  "The teacher chose a cheerful challenge.",
  "Please choose the cheaper ticket.",
  "Each child picked a different picture.",
  "We reached the beach just after lunch.",
  "Check which chapter we need to read."
 ],
 "ee": [
  "Please keep these three seats free.",
  "We need to meet near the green tree.",
  "I see three people waiting by the street.",
  "Please read the email before the meeting.",
  "She feels pleased with her recent achievement.",
  "Keep the keys somewhere easy to reach.",
  "We leave at three on the weekend.",
  "The team needs a brief meeting.",
  "I enjoy reading in a peaceful place.",
  "These green beans are ready to eat."
 ],
 "ih": [
  "Sit with six friends and listen.",
  "I will finish this little bit of work.",
  "Please pick a different picture.",
  "The kids will visit the city in spring.",
  "I think this drink is a little bitter.",
  "We live in a village near the hills.",
  "Give him a minute to finish speaking.",
  "This is a simple list of things to bring.",
  "I missed the trip because I was sick.",
  "Sit still and listen to the instructions."
 ],
 "ae": [
  "That man had a black bag.",
  "I packed a map and a snack.",
  "Can you pass the glass of water?",
  "Jack sat at the back of the class.",
  "The cat ran after a small black rat.",
  "We planned to travel with a backpack.",
  "Ask Sam to bring a jacket and a hat.",
  "The last match was an exciting challenge.",
  "I had a sandwich and an apple.",
  "That is a fantastic plan for Saturday."
 ],
 "eh": [
  "Ten friends met near the desk.",
  "Let's meet at ten near the entrance.",
  "Please send the next message when ready.",
  "Ben left his pen on the desk.",
  "I checked the red dress before leaving.",
  "Seven guests entered the reception area.",
  "Tell me when the next lesson begins.",
  "We spent ten minutes checking the details.",
  "I felt better after getting some rest.",
  "The fresh bread smelled excellent."
 ],
 "oo": [
  "Two blue balloons flew to the moon.",
  "Could you choose two blue mugs?",
  "We moved the furniture into the new room.",
  "The food will be ready soon.",
  "Please move your shoes away from the door.",
  "The group agreed to meet at noon.",
  "I use a blue notebook at school.",
  "We found a smooth route to the pool.",
  "You can choose which room you prefer.",
  "The crew flew through the clouds."
 ],
 "uh": [
  "Look at the good book on the shelf.",
  "I took a good book from the library.",
  "Could you put the bag under the footrest?",
  "We stood by the wooden door and looked outside.",
  "The cook put the food on the table.",
  "I would look at the full list first.",
  "She took a quick look at the bookshelf.",
  "The good news is that we could go today.",
  "Put your books where you can find them.",
  "He shook his head and understood the joke."
 ]
};
export const ARTICULATION_REPETITIONS=5;
export const articulationSound=number=>SOUND_LESSONS[(number-1)%SOUND_LESSONS.length];
function legacyPlan(number,minutes){
 const sound=articulationSound(number),total=Math.max(1,Math.min(15,Math.round(Number(minutes)||5))),seconds=total*60;
 const candidates=[...new Set([sound.sentence,SOUND_USAGE[sound.id]?.sentence,...(bank[sound.id]||[])].filter(Boolean))];
 const offset=Math.floor((number-1)/SOUND_LESSONS.length)%candidates.length;
 const lines=Array.from({length:total},(_,i)=>candidates[(offset+i)%candidates.length]);
 return {sound,lines,seconds,repetitions:ARTICULATION_REPETITIONS,slotSeconds:12};
}
const shortPhrases={
 'th-voiceless':['think it through','three thin threads','thank you','third path','both things','thick cloth','Thursday thoughts','worth thinking'],
 'th-voiced':['this and that','those things','the other day','they are there','my brother','together with them','these clothes','rather than that'],
 v:['very vivid','visit the village','five voices','valuable advice','lovely view','seven videos','give your view','every evening'],
 w:['warm water','wait a while','west wind','we will win','which way','wet weather','welcome everyone','walk with me'],
 f:['fresh fruit','five friends','feel fine','finish the form','four families','first film','free food','Friday forecast'],
 r:['red report','right road','really ready','river route','read the review','return the bag','raise a question','relaxed reply'],
 l:['little light','learn to listen','long lane','local library','lovely lake','leave later','look left','listen closely'],
 sh:['share the story','short show','fresh sheets','she should','quiet shore','shop for shoes','wash the dishes','finish shopping'],
 s:['six seats','seven students','send soon','simple sentence','sunny Sunday','save some seats','speak slowly','sign the form'],
 ch:['choose a chair','check the change','cheerful children','chicken and chips','each chapter','watch the match','reach the beach','choose a ticket'],
 ee:['three green trees','keep these keys','meet at three','read the email','free seats','peaceful street','brief meeting','green beans'],
 ih:['sit still','six little kids','finish this','pick a picture','visit the city','give him this','drink a bit','listen to it'],
 ae:['black bag','pack a snack','cat and rat','map and hat','Jack sat','apple sandwich','fantastic match','backpack strap'],
 eh:['ten red pens','next lesson','fresh bread','seven guests','check the desk','get some rest','send the letter','better weather'],
 oo:['two blue mugs','move the shoes','food at noon','smooth route','blue moon','new room','choose two','crew flew'],
 uh:['good book','look and cook','put the book','wooden footrest','full list','quick look','good news','shook his head']
};
export function articulationPlan(number,minutes){
 const old=legacyPlan(number,minutes),phrases=shortPhrases[old.sound.id]||old.sound.words;
 const offset=Math.floor((number-1)/SOUND_LESSONS.length)%phrases.length;
 return {...old,lines:phrases.map((_,i)=>phrases[(offset+i)%phrases.length]),slotSeconds:3};
}
export function articulationPosition(plan,elapsed){
 const slot=Math.min(Math.ceil(plan.seconds/plan.slotSeconds)-1,Math.max(0,Math.floor(elapsed/plan.slotSeconds)));
 return {line:Math.floor(slot/plan.repetitions)%plan.lines.length,repeat:slot%plan.repetitions+1,remaining:Math.max(0,Math.min(plan.slotSeconds,(slot+1)*plan.slotSeconds-elapsed))};
}
export function articulationPrompt(number,minutes){
 const p=articulationPlan(number,minutes);return ('Articulation drill · Day '+number+' · '+p.sound.name+' · 3-second cues; repeat each short phrase five times, then cycle. '+p.lines.join(' | ')).slice(0,1000);
}
function legacyPrompt(number,minutes){const p=legacyPlan(number,minutes);return ('Articulation drill · Day '+number+' · '+p.sound.name+' · Repeat each line five times at a comfortable pace. '+p.lines.join(' | ')).slice(0,1000);}
const tokens=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/[’‘]/g,"'").match(/[\p{L}\p{N}]+(?:'[\p{L}]+)*/gu)||[];
export function transcriptRepetitions(lines,transcript){
 const spoken=tokens(transcript);
 return lines.map(line=>{const expected=tokens(line);let count=0;
  if(expected.length)for(let i=0;i<=spoken.length-expected.length;i++){if(expected.every((w,j)=>spoken[i+j]===w)){count++;i+=expected.length-1;}}
  return {line,count};
 });
}
export function validArticulationRecording(record,day){
 return !!record&&(record.kind==='audio'||String(record.mime||'').startsWith('audio/'))&&record.mode==='reading'&&(record.prompt===articulationPrompt(day.number,day.minutes.articulation)||record.prompt===legacyPrompt(day.number,day.minutes.articulation))&&typeof record.transcript==='string'&&!!record.transcript.trim()&&Number.isFinite(Number(record.duration))&&Number(record.duration)>=30&&Number(record.duration)<=articulationPlan(day.number,day.minutes.articulation).seconds+5&&Number.isFinite(Date.parse(record.createdAt))&&Date.parse(record.createdAt)>=Date.parse(day.createdAt);
}
