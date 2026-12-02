import SelectControl from '../../components/ui/SelectControl.jsx';
import FormField from '../../components/ui/FormField.jsx';
import React, { useMemo, useState } from 'react';
import { AnimatedSegmentedControl } from '../../components/motion/PremiumMotion.jsx';
import { INSIGHT_METRICS, TIME_RANGES, metricPoints } from './metrics.js';

export default function PerformanceChart({ records }) {
  const [metricId,setMetricId]=useState('score');
  const [range,setRange]=useState('all');
  const metric=INSIGHT_METRICS.find(m=>m.value===metricId);
  const points=useMemo(()=>metricPoints(records,metric,range),[records,metric,range]);
  const latest=points.at(-1);
  const [selected,setSelected]=useState(null);
  const active=points.find(p=>p.id===selected)||latest;
  const max=Math.max(metricId==='score'?100:1,...points.map(p=>p.value));
  const minDate=points[0]?.date || 0;
  const dateSpan=(latest?.date||0)-minDate;
  const x=(p,i)=>points.length===1?290:dateSpan?40+(p.date-minDate)/dateSpan*500:40+i/(points.length-1)*500;
  const y=p=>160-p.value/max*132;
  return <section className="insight-observatory-panel"><header className="insight-panel-heading"><div><span className="premium-kicker">PERFORMANCE OBSERVATORY</span><h2>Communication history</h2></div><AnimatedSegmentedControl ariaLabel="History time range" items={TIME_RANGES} value={range} onChange={setRange} itemClassName="btn btn-xs"/></header>
    <AnimatedSegmentedControl className="insight-metric-tabs" ariaLabel="Communication metric" items={INSIGHT_METRICS} value={metricId} onChange={id=>{setMetricId(id);setSelected(null);}} itemClassName="btn btn-sm" rounded={false}/>
    <div className="insight-chart-grid"><div className="insight-chart-area">
      {points.length ? <><svg className="studio-fade" key={metricId+":"+range} viewBox="0 0 580 190" role="img" aria-label={metric.label+' over '+points.length+' recorded sessions'}>
        {[0,.25,.5,.75,1].map(v=><g key={v}><line x1="40" x2="540" y1={160-v*132} y2={160-v*132} stroke="currentColor" opacity=".12"/><text x="34" y={164-v*132} textAnchor="end" fontSize="10" fill="currentColor" opacity=".65">{Math.round(v*max*10)/10}</text></g>)}
        {points.length>1&&<polyline points={points.map((p,i)=>x(p,i)+','+y(p)).join(' ')} fill="none" stroke="var(--color-primary)" strokeWidth="2.5" strokeLinejoin="round"/>}
        {points.map((p,i)=><circle className="studio-chart-point" key={p.id} cx={x(p,i)} cy={y(p)} r={active?.id===p.id?5:2.8} fill="var(--color-primary)" stroke="var(--color-base-100)" strokeWidth="1"><title>{p.title}: {p.value} {metric.unit}</title></circle>)}
        <text x="40" y="181" fontSize="10" fill="currentColor" opacity=".65">{new Date(points[0].date).toLocaleDateString()}</text><text x="540" y="181" textAnchor="end" fontSize="10" fill="currentColor" opacity=".65">{new Date(latest.date).toLocaleDateString()}</text>
      </svg><FormField label="Inspect session"><SelectControl size="small" label="Inspect session" value={active?.id||''} onChange={setSelected} options={points.map(p=>({value:p.id,label:new Date(p.date).toLocaleDateString()+' · '+p.title}))}/></FormField></>:<div className="insight-chart-empty">No comparable values for this metric in the selected period.</div>}
    </div><aside className="insight-chart-context"><span className="premium-kicker">{metric.label}</span><strong className="studio-fade" key={active?.id+":"+metricId}>{active?active.value+' '+metric.unit:'Unavailable'}</strong><p>{active?.title}</p><p>{metric.detail}</p><small>{points.length} sessions with available data</small></aside></div>
  </section>;
}
