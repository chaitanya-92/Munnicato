import { useEffect,useRef,useState } from 'react';
import { request } from '../lib/api.js';
import { DEFAULT_GOALS, normalizeGoals, localDay } from '../config/dailyPractice.js';
const empty=()=>({questions:[],words:[],phrases:[],mouthMinutes:0,grammarAnswers:{},trainingStages:[],skippedGoals:[]});
export default function useDailyPractice(connected){
  const [date,setDate]=useState(localDay);
  const [goals,setGoals]=useState({...DEFAULT_GOALS});
  const [progress,setProgress]=useState(empty);
  const [loading,setLoading]=useState(true),[saving,setSaving]=useState(false),[error,setError]=useState('');
  const lock=useRef(false),generation=useRef(0),loaded=useRef(null);
  const [ready,setReady]=useState(false);
  useEffect(()=>{const tick=()=>setDate(localDay());const timer=setInterval(tick,30000);window.addEventListener('focus',tick);return()=>{clearInterval(timer);window.removeEventListener('focus',tick);};},[]);
  const url='/api/daily-practice/'+date;
  const load=async()=>{
    const id=++generation.current;
    loaded.current=null;setReady(false);
    if(!connected){setLoading(false);return;}
    setLoading(true);setError('');
    try{const result=await request(url);if(id===generation.current){setGoals(normalizeGoals(result.goals));setProgress({...empty(),...result.progress});loaded.current=url;setReady(true);}}
    catch(cause){if(id===generation.current)setError(cause.message||'Could not load your plan.');}
    finally{if(id===generation.current)setLoading(false);}
  };
  useEffect(()=>{setProgress(empty());void load();return()=>{generation.current++;};},[connected,date]);
  async function mutate(path,method,body){
    if(!connected||loading||lock.current)return false;
    if(loaded.current!==url){setError('Load your saved daily progress before making changes. Please retry.');return false;}
    const id=generation.current;lock.current=true;setSaving(true);setError('');
    try{
      const result=await request(url+path,{method,headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
      if(id!==generation.current)return false;
      if(result.goals)setGoals(normalizeGoals(result.goals));
      if(result.progress)setProgress(old=>({...old,...result.progress}));
      return true;
    }catch(cause){if(id===generation.current)setError(cause.message||'Could not save your progress.');return false;}
    finally{lock.current=false;setSaving(false);}
  }
  return {date,goals,progress,loading,saving,error,ready:connected&&ready&&!loading,retry:load,saveGoals:goals=>mutate('/goals','PUT',goals),mark:(kind,id,done)=>mutate('','PATCH',{kind,id,done}),answerGrammar:(id,answer)=>mutate('','PATCH',{kind:'grammar',id,answer}),completeTrainingStage:id=>mutate('','PATCH',{kind:'pronunciation-stage',id}),setGoalSkipped:(id,skip)=>mutate('','PATCH',{kind:'goal-status',id,skip}),setMouth:minutes=>mutate('','PATCH',{kind:'mouth',minutes})};
}
