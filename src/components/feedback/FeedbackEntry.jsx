import React from 'react';
import {Panel} from '../ui/Panel.jsx';
import {FEEDBACK_CATEGORIES,FEEDBACK_AREAS,FEEDBACK_STATUSES} from '../../config/feedback.js';
export default function FeedbackEntry({entry,showAccount=false,children}){
 return <Panel as="article" className="feedback-entry">
  <div className="feedback-entry-heading"><strong>{entry.title}</strong><span className="feedback-status">{FEEDBACK_STATUSES[entry.status]||entry.status}</span></div>
  <small>{FEEDBACK_CATEGORIES[entry.category]} · {FEEDBACK_AREAS[entry.area]} · {entry.rating?entry.rating+'/5 stars':'Not rated'}</small>
  <small>{showAccount&&entry.email?entry.email+' · ':''}{new Date(entry.createdAt).toLocaleString()}</small>
  <p>{entry.message}</p>{children}
 </Panel>;
}
