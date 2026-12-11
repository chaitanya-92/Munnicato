import {videoProgress,normalizeSkippedGoals} from './dailyPractice.js';
import {grammarSummary} from './grammar.js';
export function dailyRoutine({date,goals,progress,records=[],recordingsAvailable=true}){
 const video=videoProgress(records,date),grammar=grammarSummary(date,goals.grammar,progress.grammarAnswers);
 const tasks=[
 {id:'mouthMinutes',label:'Warm up',route:'pronunciation-gym',count:progress.mouthMinutes,target:goals.mouthMinutes},
 {id:'words',label:'Learn vocabulary',route:'vocabulary',count:progress.words.length,target:goals.words},
 {id:'grammar',label:'Practice grammar',route:'grammar',count:grammar.completed,target:goals.grammar},
 {id:'phrases',label:'Practice phrases',route:'conversation-toolkit',count:progress.phrases.length,target:goals.phrases},
 {id:'questions',label:'Ask better questions',route:'questions',count:progress.questions.length,target:goals.questions},
 {id:'videos',label:'Record a video',route:'studio',count:recordingsAvailable?video.complete:null,target:goals.videos}
 ].map(task=>({...task,done:task.count!==null&&task.count>=task.target}));
 const skipped=normalizeSkippedGoals(progress.skippedGoals);for(const task of tasks)task.skipped=!task.done&&skipped.includes(task.id);
 return {tasks,video,grammar,completed:tasks.filter(task=>task.done).length,skipped:tasks.filter(task=>task.skipped).length,next:tasks.find(task=>!task.done&&!task.skipped&&task.count!==null)};
}
