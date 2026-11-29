import React, { useRef, useState } from 'react';
import { AudioLines, ArrowLeft, ArrowRight, Check, Copy, ExternalLink, MessageCircle, X } from 'lucide-react';
import AppModal from './AppModal.jsx';
import SelectControl from './ui/SelectControl.jsx';
import { SCENARIOS, LEVELS, FOCUSES, DURATIONS, LANGUAGES, FEEDBACK, AI_PROVIDERS, DEFAULT_PRACTICE, buildPracticePrompt } from '../config/aiPractice.js';
import '../styles/practice-assistant.css';

const STEPS = ['Situation','Personalize','Your prompt'];
function Field({label,children}) {
  return <div className="practice-ai-field"><span className="practice-ai-label">{label}</span>{children}</div>;
}
export default function PracticeWithAI({ onClose }) {
  const [settings,setSettings] = useState(DEFAULT_PRACTICE);
  const [step,setStep] = useState(0);
  const [copyState,setCopyState] = useState('');
  const [provider,setProvider] = useState('ChatGPT');
  const resultRef = useRef(null);
  const headingRef = useRef(null);
  const prompt = buildPracticePrompt(settings);
  const update = (key,value) => { setSettings(old=>({...old,[key]:value})); setCopyState(''); };
  const next = (value) => { setStep(value); setCopyState(''); requestAnimationFrame(()=>headingRef.current?.focus({preventScroll:true})); };
  const canContinue = (step!==0 || settings.scenario!=='custom' || settings.context.trim()) && (step!==1 || settings.language!=='Other' || settings.customLanguage.trim());
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(prompt);
      setCopyState('Prompt copied. Open your AI tool and paste it into a new chat.');
    } catch {
      resultRef.current?.focus();
      resultRef.current?.select();
      setCopyState('Prompt selected. Use your device’s Copy command.');
    }
  };
  const tool = AI_PROVIDERS.find(item=>item.name===provider)||AI_PROVIDERS[0];
  return <AppModal label="Practice with AI" onClose={onClose} className="practice-ai-modal max-w-lg p-0">
    <header className="practice-ai-header"><span className="practice-ai-icon"><AudioLines size={22}/></span><div><h2>Practice with AI</h2><p>Your personal conversation partner.</p></div><button type="button" className="btn btn-ghost btn-square btn-sm" onClick={onClose} aria-label="Close practice assistant"><X size={19}/></button></header>
    <div className="practice-ai-progress" aria-label={'Step '+(step+1)+' of 3'}>
      {STEPS.map((name,i)=><span key={name} className={i===step?'is-current':i<step?'is-done':''} aria-current={i===step?'step':undefined}><i>{i<step?<Check size={12}/>:i+1}</i>{name}</span>)}
    </div>
    <div className="practice-ai-body">
      <h3 ref={headingRef} tabIndex={-1}>{['What do you want to practice?','Make the conversation yours','Your speaking practice is ready'][step]}</h3>
      {step===0 && <>
        <p>Choose a real-life situation for your AI partner.</p>
        <div className="practice-ai-scenarios" role="group" aria-label="Practice situation">
          {SCENARIOS.map(item=><button type="button" key={item.value} className={'practice-ai-choice'+(settings.scenario===item.value?' is-selected':'')} aria-pressed={settings.scenario===item.value} onClick={()=>update('scenario',item.value)}>{item.label}{settings.scenario===item.value&&<Check size={15}/>}</button>)}
        </div>
        <label className="practice-ai-field"><span className="practice-ai-label">{settings.scenario==='custom'?'Describe your situation (required)':'Extra context (optional)'}</span><textarea className="textarea textarea-bordered w-full" rows={2} maxLength={400} placeholder="e.g. A first interview for a software role" value={settings.context} onChange={e=>update('context',e.target.value)}/></label>
      </>}
      {step===1 && <div className="practice-ai-fields">
        <Field label="Your current level"><SelectControl label="Your current level" options={LEVELS} value={settings.level} onChange={value=>update('level',value)}/></Field>
        <Field label="What to improve"><SelectControl label="What to improve" options={FOCUSES} value={settings.focus} onChange={value=>update('focus',value)}/></Field>
        <Field label="Practice duration"><SelectControl label="Practice duration" options={DURATIONS} value={settings.duration} onChange={value=>update('duration',value)}/></Field>
        <Field label="Practice language"><SelectControl label="Practice language" options={LANGUAGES} value={settings.language} onChange={value=>update('language',value)}/></Field>
        {settings.language==='Other'&&<label className="practice-ai-field"><span className="practice-ai-label">Language name</span><input className="input input-bordered w-full" value={settings.customLanguage} maxLength={60} onChange={e=>update('customLanguage',e.target.value)}/></label>}
        <Field label="When to receive feedback"><SelectControl label="When to receive feedback" options={FEEDBACK} value={settings.feedback} onChange={value=>update('feedback',value)}/></Field>
      </div>}
      {step===2 && <>
        <p>Copy the prompt, open your preferred AI tool, paste it into a new chat, and start its voice mode if available.</p>
        <Field label="Choose an AI tool"><SelectControl label="Choose an AI tool" options={AI_PROVIDERS.map(item=>({value:item.name,label:item.name}))} value={provider} onChange={setProvider}/></Field>
        <label className="practice-ai-field"><span className="practice-ai-label">Your personalized prompt</span><textarea ref={resultRef} className="textarea textarea-bordered practice-ai-prompt" readOnly value={prompt} rows={7}/></label>
        <button type="button" className="btn btn-outline w-full" onClick={copy}><Copy size={16}/> Copy prompt</button>
        {copyState&&<p role="status" className="practice-ai-copy-status">{copyState}</p>}
        <p className="practice-ai-privacy">Your selections stay in this dialog. Nothing is sent to another AI automatically. The external tool has its own privacy settings and voice availability; avoid sharing sensitive information.</p>
      </>}
    </div>
    <footer className="practice-ai-footer">
      {step>0?<button type="button" className="btn btn-outline" onClick={()=>next(step-1)}><ArrowLeft size={16}/> Back</button>:<button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>}
      {step<2?<button type="button" className="btn btn-primary" disabled={!canContinue} onClick={()=>next(step+1)}>{step===1?'Generate prompt':'Continue'}<ArrowRight size={16}/></button>:<a className="btn btn-primary" href={tool.url} target="_blank" rel="noopener noreferrer">Open {tool.name}<ExternalLink size={15}/></a>}
    </footer>
  </AppModal>;
}
export function PracticeAssistantTrigger({onClick,onDismiss}) {
  return <div className="practice-ai-floater"><button type="button" className="practice-ai-trigger" onClick={onClick} aria-label="Practice with AI"><span className="practice-ai-trigger-icon"><MessageCircle size={20}/></span><span><strong>Practice with AI</strong><small>Conversation partner</small></span></button>{onDismiss&&<button type="button" className="btn btn-ghost btn-circle practice-ai-dismiss" aria-label="Hide Practice with AI" title="Hide Practice with AI" onClick={onDismiss}><X size={14}/></button>}</div>;
}
