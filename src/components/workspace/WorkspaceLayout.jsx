import React from 'react';
import SectionHeading from '../ui/SectionHeading.jsx';
import {PageHeader,PageToolbar} from '../../shared/layout/Layouts.tsx';
import {layoutForRoute} from '../../shared/layout/routeLayout.ts';
import {Panel} from '../ui/Panel.jsx';

const layouts = {
 playground:'dashboard',leaderboards:'dashboard','activity-insights':'dashboard',
 'live-coach':'learning', studio:'studio', voice:'studio', pronunciation:'learning',
 'growth-journal':'dashboard', overview:'dashboard', journey:'dashboard', 'daily-plan':'dashboard', 'daily-extras':'dashboard', insights:'dashboard',
 references:'library', inspirations:'library', vocabulary:'library', recordings:'library', 'audio-recordings':'library',
 grammar:'learning', 'telephonic-conversations':'learning', questions:'learning', topics:'learning', coach:'learning',
 'body-language':'learning', presentations:'learning', listening:'learning',
 'conversation-practice':'learning', 'vocal-delivery':'learning',
 settings:'management', feedback:'management', admin:'management'
};
export function workspaceFamily(view){return layouts[view]||'learning'}
export function WorkspacePageHeader({title,description,eyebrow,actions,className='',...props}){
 return <PageHeader {...{title,description,eyebrow,actions,className}} {...props}/>;
}
/** Low-emphasis metadata that does not reserve a separate progress row. */
export function WorkspaceCount({label,value,detail}){
 return <span className="muni-workspace-count" title={detail||undefined}><strong className="studio-count-value" key={typeof value==='string'||typeof value==='number'?value:undefined}>{value}</strong><span>{label}</span></span>;
}
export function WorkspaceSection({children,title,description,className='',...props}){
 return <section className={'muni-workspace-section '+className} {...props}>{title&&<SectionHeading title={title} description={description}/ >}{children}</section>;
}
export function WorkspaceToolbar({children,className='',...props}){return <PageToolbar className={className} {...props}>{children}</PageToolbar>}
export function WorkspaceGrid({children,className='',...props}){return <div className={'muni-workspace-grid '+className} {...props}>{children}</div>}
export function ContextPanel({children,className='',...props}){return <Panel className={'muni-workspace-context '+className} {...props}>{children}</Panel>}
export function WorkspacePage({children,family='learning',className='',...props}){return <div className={'muni-workspace-page '+className} data-layout-family={family} {...props}>{children}</div>}
export const StudioWorkspace=props=><WorkspacePage {...props} family="studio"/>;
export const LearningWorkspace=props=><WorkspacePage {...props} family="learning"/>;
export const LibraryWorkspace=props=><WorkspacePage {...props} family="library"/>;
export const SettingsWorkspace=props=><WorkspacePage {...props} family="management"/>;

export {layoutForRoute};
