import React,{useMemo} from 'react';
import {WorkspaceCount} from '../../components/workspace/WorkspaceLayout.jsx';
import {clock,totalScore} from '../../lib/format.js';
export default function RecordingLibraryStats({records,loading=false}){
 const stats=useMemo(()=>records.reduce((s,r)=>({seconds:s.seconds+Math.max(0,Number(r.duration)||0),scored:s.scored+Number(totalScore(r.analysis)!=null)}),{seconds:0,scored:0}),[records]);
 return <div className="muni-workspace-counts" aria-busy={loading}><WorkspaceCount label="sessions" value={loading?"—":records.length}/><WorkspaceCount label="total practice" value={loading?"—":clock(Math.floor(stats.seconds))}/><WorkspaceCount label="with scores" value={loading?"—":stats.scored}/></div>;
}
