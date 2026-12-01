import React from 'react';
import {Panel} from '../../components/ui/Panel.jsx';
import {WorkspaceCount} from '../../components/workspace/WorkspaceLayout.jsx';
import {CYCLE_DAYS} from '../../config/learningJourney.js';

/** Daily view: only today's context and completion. Full history stays in My Learning Journey. */
export default function DailyTrainingSummary({day,count,total}){
 const minutes=Object.values(day.minutes).reduce((sum,n)=>sum+n,0);
 return <Panel as="section" className="daily-training-summary" aria-label="Today's training summary">
  <div className="daily-training-context">
   <span className="journey-kicker">Day {day.number} · Week {day.week} of {CYCLE_DAYS/7} · Cycle {day.cycle}</span>
   <h2>{day.theme}</h2>
   <p className="journey-meta">{day.bandLabel} · {minutes} min</p>
  </div>
  <div className="daily-training-completion">
   <div className="daily-training-progress-label"><span>Today's progress</span><strong>{count}/{total} activities</strong></div>
   <WorkspaceProgress value={count} max={total} label="Today's training completion"/>
  </div>
 </Panel>;
}
