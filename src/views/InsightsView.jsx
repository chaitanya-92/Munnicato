import {WorkspacePageHeader,WorkspaceCount} from '../components/workspace/WorkspaceLayout.jsx';
import React, { useMemo } from 'react';
import { CheckCircle2, TrendingUp, Mic2, ArrowRight, Clock3, BarChart3 } from 'lucide-react';
import Heading from '../components/Heading.jsx';
import { PRACTICE_MODES } from '../config/practice.js';
import { totalScore } from '../lib/format.js';
import RecordingComparison from '../components/RecordingComparison.jsx';
import { getCoachFocus } from '../config/coaching.js';
import PerformanceChart from '../features/insights/PerformanceChart.jsx';
import { formatPracticeTime } from '../features/insights/metrics.js';
import ProductLoader from '../components/ui/ProductLoader.jsx';

export default function InsightsView({ records, todays, avg, onPractice, loading = false }) {
  const focus = useMemo(()=>getCoachFocus(records),[records]);
  const hasBaseline=records.some(r=>totalScore(r.analysis)!=null||Number.isFinite(r.metrics?.wordCount)&&r.metrics.wordCount>0);
  const seconds=useMemo(()=>records.reduce((sum,r)=>sum+Math.max(0,Number(r.duration)||0),0),[records]);
  const recent=useMemo(()=>records.filter(r=>totalScore(r.analysis)!=null||r.metrics).slice(0,5),[records]);
  return <section id="progress" className="insights-page insight-observatory max-w-6xl mx-auto">
    <WorkspacePageHeader title="Insights" description="Review your real practice history, available feedback and consistency."/>
    {loading ? <ProductLoader label="Loading practice history"/> : <>
    <div className="muni-workspace-counts insight-inline-metrics">{[['Total recordings',records.length],['Recorded today',todays.length],['Practice time',formatPracticeTime(seconds)],['AI score average',avg==null?'Not available':avg+'/100']].map(([label,value])=><WorkspaceCount key={label} label={label} value={value}/>)}</div>
    {!hasBaseline?<section className="insight-baseline"><div><span className="premium-kicker">START WITH A BASELINE</span><h2>Understand how you communicate today.</h2><p>Record a five-minute speaking session, then review your delivery. Optional analysis can reveal transcript-based coaching and estimated pace or filler frequency when data is available.</p><button className="btn btn-primary" type="button" onClick={()=>onPractice(getCoachFocus([]).exercise)}><Mic2 size={16}/> Record first baseline <ArrowRight size={15}/></button></div><aside><h3>What you can track</h3>{[['Practice consistency','Saved sessions and time'],['Speaking pace','Estimated from real transcript and duration'],['Filler expressions','Detected in available transcripts'],['Communication feedback','Optional AI text-based coaching']].map(([a,b])=><div key={a}><CheckCircle2 size={16}/><span><strong>{a}</strong><small>{b}</small></span></div>)}</aside></section>:<PerformanceChart records={records}/>}
    <div className="insight-two-column"><section className="insight-observatory-panel"><header className="insight-panel-heading"><h2>Practice modes</h2><Clock3 size={17}/></header>{PRACTICE_MODES.slice(0,5).map(m=>{const done=todays.some(r=>r.mode===m.id);return <div key={m.id} className="insight-slot"><span>{m.name}</span>{done?<span className="text-success flex gap-1 items-center"><CheckCircle2 size={15}/> Done</span>:<button type="button" className="btn btn-ghost btn-xs" onClick={()=>onPractice({mode:m.id,label:m.name,prompt:m.prompt})}>Practice <ArrowRight size={13}/></button>}</div>})}</section>
    <section className="insight-observatory-panel"><header className="insight-panel-heading"><h2>Current improvement focus</h2><TrendingUp size={17}/></header><h3>{focus.skill}</h3><p className="text-sm text-base-content/70">{focus.evidence}</p><button className="btn btn-primary btn-sm self-start" type="button" onClick={()=>onPractice(focus.exercise)}>Practice {focus.exercise.label}</button><div className="divider my-0"/><h3>Recent feedback</h3>{recent.length?recent.map(r=><div key={r.id} className="insight-slot"><span>{r.title}<small>{new Date(r.createdAt).toLocaleDateString()}</small></span><span>{totalScore(r.analysis)!=null?totalScore(r.analysis)+'/100 · text':'Metrics available'}</span></div>):<p className="text-xs text-base-content/60">Feedback will appear after an analysed session.</p>}</section></div>
    {records.length>0&&<section className="insight-observatory-panel"><header className="insight-panel-heading"><h2>Recent practice history</h2><BarChart3 size={17}/></header>{records.slice(0,6).map(r=><div className="insight-slot" key={r.id}><span>{r.title}<small>{new Date(r.createdAt).toLocaleDateString()}</small></span><span>{formatPracticeTime(r.duration)}</span></div>)}</section>}
    <RecordingComparison records={records}/>
    </>}
  </section>;
}
