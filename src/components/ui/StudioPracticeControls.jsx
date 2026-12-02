import React from 'react';
import {Lightbulb,Shuffle,X,Square,Video,Mic2} from 'lucide-react';
import {SPEAKING_TOPICS,pickRandomTopic} from '../../config/speakingTopics.js';
import './StudioPracticeControls.css';

export function StudioTopicPrompt({topic,assignedPrompt='',onTopicChange,locked=false}){
 const assigned=Boolean(assignedPrompt);
 const title=assignedPrompt||topic?.title;
 return <section className="muni-studio-topic" aria-label="Speaking topic">
  <div className="muni-studio-topic-copy">
   <span className="muni-studio-topic-label"><Lightbulb size={14} aria-hidden="true"/>{assigned?'Assigned practice':topic?'Your speaking topic':'Free speaking'}</span>
   <p aria-live="polite"><span className="studio-fade" key={title||'free'}>{title||'Speak about anything, or get a suggested topic.'}</span></p>
   {!assigned&&topic&&<small>{topic.category} · {topic.difficulty}</small>}
  </div>
  {!assigned&&<div className="muni-studio-topic-actions">
   <button type="button" className="btn btn-outline btn-sm" disabled={locked} onClick={()=>onTopicChange(pickRandomTopic(SPEAKING_TOPICS,topic?.id))}><Shuffle size={15} aria-hidden="true"/>{topic?'New topic':'Suggest topic'}</button>
   {topic&&<button type="button" className="btn btn-outline btn-sm" disabled={locked} onClick={()=>onTopicChange(null)} aria-label="Clear speaking topic" title="Free speaking"><X size={15} aria-hidden="true"/></button>}
  </div>}
 </section>;
}

export function StudioRecordControls({kind,phase,canStart,onStart,onStop,hint}){
 const recording=phase==='recording',Icon=kind==='audio'?Mic2:Video;
 return <div className="muni-studio-record-controls" role="group" aria-label="Capture controls">
  <button type="button" className="btn btn-primary" disabled={!canStart} onClick={onStart} aria-label={kind==='audio'?'Start voice recording':'Start recording'}><Icon size={16} aria-hidden="true"/> Start recording</button>
  <button type="button" className="btn btn-outline" disabled={!recording} onClick={onStop} aria-label="Stop recording"><Square size={15} fill="currentColor" aria-hidden="true"/> Stop recording</button>
  <span className="muni-studio-record-hint" role="status">{hint}</span>
 </div>;
}
