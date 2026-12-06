export const emptyProgress=()=>({questions:[],words:[],phrases:[],mouthMinutes:0,grammarAnswers:{},trainingStages:[]});
export function applyProgress(previous,body,gradeGrammar){
 const progress={...emptyProgress(),...previous};
 const {kind,id,done,answer,minutes}=body;
 if (['words','phrases','questions','pronunciation-stage'].includes(kind)) {
   if(typeof id!=='string'||!id||id.length>200) throw Error('Invalid practice item.');
   const key=kind==='pronunciation-stage'?'trainingStages':kind;
   const items=new Set(progress[key]); if(done===false)items.delete(id);else items.add(id);
   return {...progress,[key]:[...items]};
 }
 if(kind==='grammar'){
   const result=gradeGrammar(id,answer); if(!result)throw Error('Invalid grammar answer.');
   return {...progress,grammarAnswers:{...progress.grammarAnswers,[id]:result}};
 }
 if(kind==='mouth'&&Number.isFinite(minutes)&&minutes>=0&&minutes<=1440)return {...progress,mouthMinutes:minutes};
 throw Error('Unsupported offline practice action.');
}
