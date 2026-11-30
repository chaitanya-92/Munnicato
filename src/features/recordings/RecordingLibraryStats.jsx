import React,{useMemo} from 'react';
import {clock,totalScore} from '../../lib/format.js';
export default function RecordingLibraryStats({records,loading=false}){
 const stats=useMemo(()=>records.reduce((s,r)=>({seconds:s.seconds+Math.max(0,Number(r.duration)||0),scored:s.scored+Number(totalScore(r.analysis)!=null)}),{seconds:0,scored:0}),[records]);
 return <div className="video-library-summary recording-shared-stats" aria-busy={loading}><span><strong>{loading?'—':records.length}</strong> sessions</span><span><strong>{loading?'—':clock(Math.floor(stats.seconds))}</strong> total practice</span><span><strong>{loading?'—':stats.scored}</strong> with scores</span></div>;
}
