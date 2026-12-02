import React,{useState,useRef,useEffect} from 'react';
import {motion,useInView} from 'motion/react';
import {useStudioMotion} from '../../components/motion/StudioMotionPolicy.jsx';
import {Play,Pause,RotateCcw} from 'lucide-react';
const poses={
 neutral:[73,102,80,135,127,102,120,135,0],
 open:[64,99,42,82,136,99,158,82,0],
 count:[70,100,53,66,127,102,120,135,0],
 contrast:[60,102,34,107,140,102,166,107,0],
 gaze:[73,102,80,135,127,102,120,135,-8],
 nod:[73,102,80,135,127,102,120,135,8],
 point:[70,100,80,135,140,83,174,69,0]
};
const lessons={
 'body-posture':['neutral','open','Relax shoulders and establish stable support.','Avoid forcing a rigid posture.'],
 'body-hands':['neutral','open','Rest your hands, open them for a meaningful phrase, then return.','Avoid keeping your hands in constant motion.'],
 'body-gaze':['gaze','neutral','Look comfortably near the lens, then naturally glance away.','Avoid staring continuously.'],
 'body-expression':['neutral','nod','Match your expression to a greeting or serious message.','Avoid a fixed smile regardless of meaning.'],
 'body-gesture':['neutral','count','Mark a point with one deliberate gesture.','Avoid repeating the same gesture on every word.'],
 'body-stillness':['open','neutral','Finish the gesture and return to a comfortable resting position.','Avoid suppressing all natural movement.'],
 'body-listening':['neutral','nod','Pause and acknowledge the listener with a small nod if comfortable.','Avoid exaggerated nodding.'],
 'body-framing':['neutral','open','Frame your face and the space used by your hands.','Avoid cropping gestures that carry meaning.'],
 'body-audience':['neutral','open','Open your gesture slightly when addressing a group.','Avoid making every gesture large.'],
 'body-contrast':['neutral','contrast','Separate two ideas using comfortable contrasting gestures.','Avoid gestures that contradict your words.'],
 'body-qa':['neutral','open','Pause with resting hands, then respond with a small open gesture.','Avoid rushing into an answer.'],
 'body-adapt':['neutral','count','Choose a comfortable visual cue or verbal alternative.','Do not force a movement that is uncomfortable.'],
 'present-opening':['neutral','open','Open with a clear promise and a welcoming gesture.','Avoid starting with an apology or long preamble.'],
 'present-structure':['neutral','count','Mark the transition between your main points.','Avoid announcing more points than you deliver.'],
 'present-example':['neutral','contrast','Use a gesture to distinguish the idea from its example.','Avoid examples that do not support the point.'],
 'present-close':['open','neutral','Finish the takeaway, settle your hands and pause.','Avoid trailing off or adding unrelated points.'],
 'present-prep':['neutral','count','Signal the point, reason, example and return to the point.','Avoid burying the main point.'],
 'present-story':['neutral','contrast','Use a deliberate gesture at the turning point.','Avoid acting out every sentence.'],
 'present-slides':['neutral','point','Briefly indicate a visual, then return attention to the audience.','Avoid reading the slide aloud.'],
 'present-qa':['neutral','nod','Listen, pause, acknowledge and answer directly.','Avoid interrupting the question.'],
 'present-persuade':['neutral','open','Present the recommendation with an open gesture.','Avoid using gestures as a substitute for evidence.'],
 'present-data':['neutral','point','Indicate the relevant trend, then explain its implication.','Avoid implying certainty not supported by data.'],
 'present-executive':['neutral','count','Lead with the decision and mark supporting points.','Avoid a long background before the recommendation.'],
 'present-adapt':['neutral','open','Adjust gesture size and explanation to the audience.','Avoid assuming one style works for everyone.']
};
function Figure({pose,animate=false,playing=false,from}){
 const reduce=useStudioMotion().disabled,a=poses[pose],b=poses[from||pose], active=animate&&playing&&!reduce;
 const values=(i)=>active?[b[i],a[i],a[i],b[i]]:a[i];
 const transition=active?{duration:4,repeat:Infinity,times:[0,.35,.65,1],ease:'easeInOut'}:{duration:0};
 return <svg viewBox="0 0 200 170" width="100%" height="160" role="img" aria-label={pose+' posture illustration'}>
 <path d="M35 153H165" stroke="currentColor" opacity=".15"/>
 <path d="M82 146V102Q100 90 118 102V146" fill="currentColor" opacity=".09"/>
 <path d="M82 146V102Q100 90 118 102V146" fill="none" stroke="currentColor" strokeWidth="2"/>
 <motion.g animate={{rotate:values(8)}} transition={transition} style={{originX:'50%',originY:'50%'}}><circle cx="100" cy="55" r="21" fill="none" stroke="currentColor" strokeWidth="2"/><path d="M92 53h2m12 0h2m-14 10q6 3 12 0" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="2"/></motion.g>
 <path d="M100 76V96" stroke="currentColor" strokeWidth="2"/>
 {[[0,82],[4,118]].map(([i,x])=><React.Fragment key={i}><motion.line x1={x} y1="101" animate={{x2:values(i),y2:values(i+1)}} transition={transition} stroke="currentColor" strokeWidth="5" strokeLinecap="round"/><motion.line animate={{x1:values(i),y1:values(i+1),x2:values(i+2),y2:values(i+3)}} transition={transition} stroke="currentColor" strokeWidth="5" strokeLinecap="round"/><motion.circle r="5" animate={{cx:values(i+2),cy:values(i+3)}} transition={transition} fill="currentColor"/></React.Fragment>)}
 </svg>
}
export default function MovementGuide({lessonId}){
 const lesson=lessons[lessonId],reduce=useStudioMotion().disabled,[playing,setPlaying]=useState(false),[replay,setReplay]=useState(0);
 const root=useRef(null),inView=useInView(root),[pageVisible,setPageVisible]=useState(()=>!document.hidden);
 useEffect(()=>{const change=()=>setPageVisible(!document.hidden);document.addEventListener('visibilitychange',change);return()=>document.removeEventListener('visibilitychange',change)},[]);
 if(!lesson)return null;
 const [from,to,tip,avoid]=lesson;
 return <div ref={root} className="journey-example" style={{display:'grid',gap:12}}>
 <div className="flex items-center justify-between gap-2 flex-wrap"><h3>Observe the movement</h3><div className="muni-action-group"><button type="button" className="btn btn-outline btn-square btn-sm muni-icon-action" onClick={()=>setPlaying(v=>!v)} disabled={!!reduce} aria-label={playing?'Pause movement':'Play movement'}>{playing?<Pause size={15}/>:<Play size={15}/>}</button><button type="button" className="btn btn-outline btn-square btn-sm muni-icon-action" onClick={()=>{setReplay(v=>v+1);setPlaying(!reduce)}} disabled={reduce} aria-label="Replay movement"><RotateCcw size={15}/></button></div></div>
 <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">{[{label:'Starting position',pose:from},{label:'Guided movement',pose:to}].map((item,i)=><div key={item.label} className="rounded-lg p-2 text-center" style={{background:'var(--muni-surface-secondary)',color:'var(--muni-accent)'}}><Figure key={replay} pose={item.pose} from={from} animate={i===1} playing={playing&&inView&&pageVisible}/><small>{item.label}</small></div>)}</div>
 <p><strong>Try this:</strong> {tip}</p><p><strong>Common mistake:</strong> {avoid}</p><small>Illustrative guidance; adapt movements to your comfort, culture and abilities.</small>
 </div>
}
