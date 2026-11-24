import React, { useMemo } from 'react';
import { clock, totalScore } from '../../lib/format.js';
export default function RecordingLibraryStats({records,audio=false,loading=false}) {
 const stats=useMemo(()=>records.reduce((s,r)=>({seconds:s.seconds+Math.max(0,Number(r.duration)||0),feedback:s.feedback+Number(Boolean(r.analysis)),scored:s.scored+Number(totalScore(r.analysis)!=null)}),{seconds:0,feedback:0,scored:0}),[records]);
 if(loading)return null;
 return <div className={audio?'voice-library-stats':'video-library-summary'}><span><strong>{records.length}</strong> {audio?'recordings':'sessions'}</span><span><strong>{clock(Math.floor(stats.seconds))}</strong> {audio?'practice time':'total practice'}</span><span><strong>{audio?stats.feedback:stats.scored}</strong> {audio?'with feedback':'with scores'}</span></div>;
}
