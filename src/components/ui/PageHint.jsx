import React,{useState,useCallback} from 'react';
import {Lightbulb,RotateCcw} from 'lucide-react';
import IntroStepper from './IntroStepper.jsx';
export default function PageHint({id,title,steps}){
 return <HintIntro key={id} title={title} steps={steps}/>;
}
function HintIntro({title,steps}){
 const [run,setRun]=useState(0),[finished,setFinished]=useState(false);
 const finish=useCallback(()=>setFinished(true),[]);
 return <section className="muni-page-hint" aria-label={title}>
 <button type="button" className="muni-page-hint-toggle" onClick={()=>{setFinished(false);setRun(n=>n+1)}} aria-label={'Replay '+title}><Lightbulb size={17}/><strong>{title}</strong><span>{finished?'Replay guide':'Replay'}</span><RotateCcw size={15}/></button>
 <IntroStepper key={run} steps={steps} title={title} onFinish={finish}/>
 </section>;
}
