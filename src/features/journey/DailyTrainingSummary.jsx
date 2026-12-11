import React from 'react';
import {Panel} from '../../components/ui/Panel.jsx';
import {WorkspaceCount} from '../../components/workspace/WorkspaceLayout.jsx';
import {CYCLE_DAYS} from '../../config/learningJourney.js';

/** Daily view: only today's context and completion. Full history stays in My Learning Journey. */
export default function DailyTrainingSummary({day,count,skipped=0,total,onGrowth}){
 const minutes=Object.values(day.minutes).reduce((sum,n)=>sum+n,0);
 return <Panel as="section" className="daily-training-summary" aria-label="Today's training summary">
  <div className="daily-training-context">
   <span className="journey-kicker">Day {day.number} · Week {day.week} of {CYCLE_DAYS/7} · Cycle {day.cycle}</span>
   <h2>{day.theme}</h2>
   <p className="journey-meta">{day.bandLabel} · {minutes} min</p>
  </div>
  <div className="daily-training-completion"><WorkspaceCount label="activities today" value={count+" / "+total}/>{skipped>0&&<span className="journey-skip-label">{skipped} skipped</span>}{onGrowth&&<button type="button" className="btn btn-outline btn-sm" onClick={onGrowth}>Growth Journal{day.minutes?.growth?' · '+day.minutes.growth+' min':''}</button>}</div>
 </Panel>;
}
