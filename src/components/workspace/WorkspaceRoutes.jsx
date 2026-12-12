import React from 'react';
import {parentView} from '../../config/workspaceSubroutes.js';
import {learningWorkspaceFor} from '../../config/navigation.js';
import {domainForRoute} from '../../config/domainOwnership.js';
import {AnimatedTabs} from '../motion/PremiumMotion.jsx';
import GamesRoutes from './domains/GamesRoutes.jsx';
import LearningRoutes from './domains/LearningRoutes.jsx';
import StudioRoutes from './domains/StudioRoutes.jsx';
import AssessmentsRoutes from './domains/AssessmentsRoutes.jsx';
import CoreRoutes from './domains/CoreRoutes.jsx';
const renderers={games:GamesRoutes,learning:LearningRoutes,studio:StudioRoutes,assessments:AssessmentsRoutes,core:CoreRoutes};
export default function WorkspaceRoutes(props){
  const {view:route,navigate}=props.navigation;
  const view=parentView(route);
  const Renderer=renderers[domainForRoute(route)];
  const family=learningWorkspaceFor(route);
  const selectedTab=family?.tabs.find(([id])=>id===route)?.[0] || (route.startsWith('speech-')?'speech-training':view);
  return (
    <>
      {(route.startsWith('cet-')||route==='rc-master')&&<div style={{marginBottom:12,display:'flex',alignItems:'center',flexWrap:'wrap',gap:12}}><a className="btn btn-sm btn-outline" href="/air/index.html" target="_blank" rel="noopener noreferrer">Open AIR 1 training</a><span>Timed challenges, reading drills and Catos mock reports</span></div>}
      {family&&<nav aria-label={family.label} className="muni-learning-workspace-tabs" style={{marginBottom:16,minWidth:0}}><AnimatedTabs namespace={'learning-'+family.id} className="recording-library-tabbar" itemClassName="recording-library-tab" ariaLabel={family.label+' sections'} items={family.tabs.map(([value,label])=>({value,label}))} value={selectedTab} onChange={navigate} rounded={false}/></nav>}
      {Renderer&&<Renderer {...props}/>}
    </>
  );
}
