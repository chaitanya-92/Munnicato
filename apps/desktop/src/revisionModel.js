// Derive revision material from genuine first attempts, never inferred speaking errors.
export function learningSessions(entries){
 return entries.filter(([key,v])=>key.startsWith('training:')&&v?.session?.curriculum&&v?.evidence).map(([key,v])=>({key,...v})).sort((a,b)=>b.session.date.localeCompare(a.session.date)||b.session.number-a.session.number);
}
export function mistakeBank(entries){
 const map=new Map();
 for(const {session:s,evidence:e} of learningSessions(entries)){
  const quiz=s.curriculum.grammar.quiz;
  for(const q of quiz){
   const answer=e.grammar?.answers?.[q.id];
   if(!Number.isInteger(answer)||answer===q.correctIndex||!q.options[answer])continue;
   const key='grammar:'+q.options.join('|'),old=map.get(key);
   if(old){old.count++;continue;}
   map.set(key,{id:key,kind:'Grammar',prompt:q.category,options:q.options,correct:q.correctIndex,explanation:q.explanation,wrong:answer,count:1,date:s.date});
  }
  for(const [kind,q,answer] of [['Listening',s.listening,e.listening?.answer],['Reading',s.reading,e.listening?.readingAnswer]]){
   if(!q||!Number.isInteger(answer)||answer===q.correct||!q.options[answer])continue;
   const key=kind+':'+q.question+'|'+q.options.join('|'),old=map.get(key);
   if(old){old.count++;continue;}
   map.set(key,{id:key,kind,prompt:q.question,passage:q.passage,options:q.options,correct:q.correct,explanation:q.explanation||'Locate evidence for the reference answer in the passage.',wrong:answer,count:1,date:s.date});
  }
 }
 return [...map.values()].sort((a,b)=>b.count-a.count||b.date.localeCompare(a.date));
}
export const RUBRIC=[
 {id:'structure',label:'Structure',cue:'Opening states the point; ideas connect; conclusion reinforces the message.'},
 {id:'clarity',label:'Clarity',cue:'Words are intelligible and sentences express one clear idea at a time.'},
 {id:'delivery',label:'Delivery',cue:'Pauses, emphasis and pace support the listener rather than distract.'},
 {id:'language',label:'Language',cue:'Words are accurate and natural; errors rarely obscure meaning.'},
 {id:'presence',label:'Presence',cue:'Posture, gestures and gaze support the message.'},
 {id:'listening',label:'Responsiveness',cue:'In dialogue, acknowledge the other person and respond to what they actually said.'}
];
export const ANCHORS=['1 · Needs attention','2 · Inconsistent','3 · Usually effective','4 · Consistently effective'];
export const BENCHMARK_PROMPT='Describe a problem you encountered, explain two possible responses, and justify the one you chose. Close with a practical lesson.';
export const EXERCISES=[
 {id:'impromptu-1',kind:'Impromptu',title:'Explain a decision',prompt:'A friend asks why you changed a habit. Explain your decision clearly without rehearsing.',steps:['Think for 15 seconds.','Speak for 60 seconds: point, reason, example, point.','Repeat in 30 seconds without losing the main idea.']},
 {id:'impromptu-2',kind:'Impromptu',title:'Respond to disagreement',prompt:'Someone disagrees with your recommendation because it costs too much.',steps:['Acknowledge their concern.','Ask one clarifying question.','Offer a realistic alternative in 60 seconds.']},
 {id:'story-1',kind:'Storytelling',title:'A lesson from a mistake',prompt:'Describe a real mistake that changed how you approach a problem.',steps:['Set the scene in one sentence.','Describe the obstacle and what you did.','Close with a specific lesson instead of a vague moral.']},
 {id:'story-2',kind:'Storytelling',title:'Make a small moment meaningful',prompt:'Tell a true story about someone who helped you unexpectedly.',steps:['Start with a moment of tension or surprise.','Use two concrete sensory details.','Explain why the experience mattered.']},
 {id:'listen-1',kind:'Active listening',title:'Listen before responding',prompt:'A teammate says: I can finish the slides by Friday, but I am concerned that the figures have not been verified. I need someone to review them by Thursday.',steps:['Listen without planning your reply.','Paraphrase the concern, deadline and request.','Ask one question that would genuinely help.'],answer:'Slides due Friday; figures unverified; review needed by Thursday.'},
 {id:'listen-2',kind:'Active listening',title:'Reflect feelings without assuming',prompt:'A friend says: I was excited about the interview, but I have not heard back. I do not know whether to contact them or move on.',steps:['Summarize the uncertainty without guessing the outcome.','Acknowledge the feeling.','Ask whether they want advice or simply someone to listen.'],answer:'They are uncertain after an interview, have no reply and are weighing follow-up versus moving on.'},
 {id:'names-1',kind:'Name recall',title:'Remember three introductions',prompt:'Maya works in design and enjoys cycling. Arjun is learning Spanish and works in finance. Neha plays the guitar and is moving to Pune.',steps:['Read once and say each name aloud.','Hide the prompt. Recall each person and one detail.','Make a follow-up question for each person.'],answer:'Maya — design/cycling; Arjun — Spanish/finance; Neha — guitar/Pune.'},
 {id:'names-2',kind:'Name recall',title:'Recall a short conversation',prompt:'Rohan is preparing a presentation on Monday. Aditi offered to review it on Sunday. Farah suggested opening with a customer story.',steps:['Repeat the names naturally.','Hide the prompt and recall who offered what.','Summarize the conversation in one sentence.'],answer:'Rohan presents Monday; Aditi reviews Sunday; Farah suggests a customer story.'}
];
export function validRubric(scores,kind){
 const fields=RUBRIC.filter(x=>x.id!=='listening'||kind==='dialogue');
 return fields.every(x=>Number.isInteger(scores?.[x.id])&&scores[x.id]>=1&&scores[x.id]<=4);
}
export function masteryLabel(streak){return streak>=5?'Long-term recall':streak>=3?'Consolidating':streak>=1?'Recently recalled':'Needs practice';}
