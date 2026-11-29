import React from 'react';
import {MessageCircle,X} from 'lucide-react';
import '../styles/practice-assistant.css';
export function PracticeAssistantTrigger({onClick,onDismiss}) {
  return <div className="practice-ai-floater"><button type="button" className="practice-ai-trigger" onClick={onClick} aria-label="Practice with AI"><span className="practice-ai-trigger-icon"><MessageCircle size={20}/></span><span><strong>Practice with AI</strong><small>Conversation partner</small></span></button>{onDismiss&&<button type="button" className="btn btn-ghost btn-circle practice-ai-dismiss" aria-label="Hide Practice with AI" title="Hide Practice with AI" onClick={onDismiss}><X size={14}/></button>}</div>;
}
