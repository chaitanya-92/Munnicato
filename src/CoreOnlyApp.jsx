import React from 'react';
import WorkspaceRuntime from './WorkspaceRuntime.jsx';
import PublicLanding from './components/workspace/PublicLanding.jsx';
import CoreRoutes from './components/workspace/domains/CoreRoutes.jsx';
import {learningWorkspaceFor} from './config/navigation.js';
import {AnimatedTabs} from './components/motion/PremiumMotion.jsx';
import {load} from './config/domain-loaders/core.js';
import {coreExternalPath,domainPrefetch} from './config/experimentalDomainRouting.js';
const prefetch=domainPrefetch(load);
function CoreOnlyRoutes(props){
 const {view,navigate}=props.navigation;
 const family=learningWorkspaceFor(view);
 return <>{family&&<nav aria-label={family.label} className="muni-learning-workspace-tabs" style={{marginBottom:16,minWidth:0}}><AnimatedTabs namespace={'learning-'+family.id} className="recording-library-tabbar" itemClassName="recording-library-tab" ariaLabel={family.label+' sections'} items={family.tabs.map(([value,label])=>({value,label}))} value={view} onChange={navigate} rounded={false}/></nav>}<CoreRoutes {...props}/></>;
}
export default function CoreOnlyApp(){
 return <WorkspaceRuntime Routes={CoreOnlyRoutes} PublicLanding={PublicLanding} loadRoute={load} prefetchRoute={prefetch} pilotEnabled transferPractice externalPath={coreExternalPath}/>;
}
