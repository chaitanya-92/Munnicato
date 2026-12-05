import SelectControl from '../../../src/components/ui/SelectControl.jsx';
import React,{useEffect,useId,useRef,useState} from 'react';
import {CalendarDays,Clock,ChevronDown,ChevronLeft,ChevronRight} from 'lucide-react';
import {localDateKey,parseLocalDate,validDateKey} from './reminderSchedule.ts';
type Schedule={startDate:string;hour:number;minute:number};
type Props={value:Schedule;disabled?:boolean;onSave:(value:Schedule)=>void|Promise<void>};
const weekdays=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const pad=(n:number)=>String(n).padStart(2,'0');
const timeLabel=(h:number,m:number)=>String(h%12||12)+':'+pad(m)+' '+(h<12?'AM':'PM');
export default function ReminderDateTimePicker({value,disabled=false,onSave}:Props){
 const [open,setOpen]=useState(false),[draft,setDraft]=useState(value),[month,setMonth]=useState(()=>parseLocalDate(value.startDate||localDateKey()));
 const panelId=useId(),trigger=useRef<HTMLButtonElement>(null);
 const today=localDateKey(),selected=value.startDate||today;
 const first=new Date(month.getFullYear(),month.getMonth(),1,12);
 const offset=(first.getDay()+6)%7;
 const days=new Date(month.getFullYear(),month.getMonth()+1,0,12).getDate();
 const monthLabel=first.toLocaleDateString(undefined,{month:'long',year:'numeric'});
 const dateLabel=value.startDate?parseLocalDate(value.startDate).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'}):'Every day';
 function close(){setOpen(false);requestAnimationFrame(()=>trigger.current?.focus());}
 function begin(){const next={...value,startDate:value.startDate||today};setDraft(next);setMonth(parseLocalDate(next.startDate));setOpen(true);}
 function move(delta:number){setMonth(new Date(month.getFullYear(),month.getMonth()+delta,1,12));}
 useEffect(()=>{if(disabled&&open)setOpen(false);},[disabled,open]);
 const previousMonth=new Date(month.getFullYear(),month.getMonth(),0,12);
 return <div className="preferences-schedule" onKeyDown={e=>{if(open&&e.key==='Escape'){e.stopPropagation();close();}}}>
  <div className="preferences-schedule-title"><strong>Practice reminder schedule</strong><small>Daily recurrence · local time on your Mac</small></div>
  <button type="button" ref={trigger} className="preferences-schedule-trigger" aria-expanded={open} aria-controls={panelId} disabled={disabled} onClick={()=>open?close():begin()}>
   <CalendarDays size={16}/><span>{dateLabel}</span><span className="preferences-schedule-divider"/><Clock size={15}/><span>{timeLabel(value.hour,value.minute)}</span><ChevronDown size={15} className="preferences-schedule-chevron"/>
  </button>
  {open&&<div id={panelId} className="preferences-calendar-panel" role="region" aria-label="Choose practice reminder date and time">
   <div className="preferences-calendar-header"><button type="button" className="preferences-calendar-arrow" aria-label="Previous month" disabled={localDateKey(previousMonth)<today&&localDateKey(previousMonth)<selected} onClick={()=>move(-1)}><ChevronLeft size={17}/></button><strong aria-live="polite">{monthLabel}</strong><button type="button" className="preferences-calendar-arrow" aria-label="Next month" disabled={month.getFullYear()===9999&&month.getMonth()===11} onClick={()=>move(1)}><ChevronRight size={17}/></button></div>
   <div className="preferences-calendar-grid">{weekdays.map(d=><span className="preferences-calendar-weekday" key={d}>{d}</span>)}{Array.from({length:offset},(_,i)=><span aria-hidden="true" key={'empty'+i}/>)}{Array.from({length:days},(_,i)=>{const key=localDateKey(new Date(month.getFullYear(),month.getMonth(),i+1,12));return <button type="button" key={key} aria-label={key} aria-pressed={draft.startDate===key} data-today={key===today} disabled={key<today&&key!==selected} onClick={()=>setDraft(d=>({...d,startDate:key}))}>{i+1}</button>;})}</div>
   <div className="preferences-calendar-time"><span>Time</span><div className="preferences-time-controls"><SelectControl label="Reminder hour" size="small" value={draft.hour%12||12} onChange={(value:number)=>setDraft(d=>({...d,hour:value%12+(d.hour>=12?12:0)}))} options={Array.from({length:12},(_,i)=>({value:i+1,label:pad(i+1)}))}/><span>:</span><SelectControl label="Reminder minute" size="small" value={draft.minute} onChange={(value:number)=>setDraft(d=>({...d,minute:value}))} options={Array.from({length:60},(_,i)=>({value:i,label:pad(i)}))}/><SelectControl label="AM or PM" size="small" value={draft.hour<12?'AM':'PM'} onChange={(value:string)=>setDraft(d=>({...d,hour:d.hour%12+(value==='PM'?12:0)}))} options={['AM','PM'].map(value=>({value,label:value}))}/></div></div>
   <div className="preferences-calendar-footer"><button type="button" className="btn btn-ghost btn-sm" onClick={()=>{setDraft(d=>({...d,startDate:today}));setMonth(parseLocalDate(today));}}>Today</button><div><button type="button" className="btn btn-outline btn-sm" onClick={close}>Cancel</button><button type="button" className="btn btn-primary btn-sm" disabled={!validDateKey(draft.startDate)||(draft.startDate<today&&draft.startDate!==selected)} onClick={()=>{const next={...draft};close();void onSave(next);}}>Apply</button></div></div>
  </div>}
 </div>;
}
