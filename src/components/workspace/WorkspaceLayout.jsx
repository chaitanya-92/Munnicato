import React from 'react';
import SectionHeading from '../ui/SectionHeading.jsx';
import {Panel} from '../ui/Panel.jsx';

const layouts = {
 playground:'dashboard',leaderboards:'dashboard','activity-insights':'dashboard',
 studio:'studio', voice:'studio', pronunciation:'learning',
 'growth-journal':'dashboard', overview:'dashboard', journey:'dashboard', 'daily-plan':'dashboard', 'daily-extras':'dashboard', insights:'dashboard',
 references:'library', inspirations:'library', vocabulary:'library', recordings:'library', 'audio-recordings':'library',
 grammar:'learning', 'telephonic-conversations':'learning', questions:'learning', topics:'learning', coach:'learning',
 'body-language':'learning', presentations:'learning', listening:'learning',
 'conversation-practice':'learning', 'vocal-delivery':'learning',
 settings:'management', feedback:'management', admin:'management'
};
export function workspaceFamily(view){return layouts[view]||'learning'}
export function WorkspacePageHeader({title,description,eyebrow,actions,className='',...props}){
 return <header className={'muni-workspace-header '+className} {...props}><SectionHeading level="h1" title={title} description={description} eyebrow={eyebrow} titleClassName="muni-page-heading" descriptionClassName="muni-page-description"/>{actions&&<div className="muni-workspace-toolbar">{actions}</div>}</header>;
}
/** Low-emphasis metadata that does not reserve a separate progress row. */
export function WorkspaceCount({label,value,detail}){
 return <span className="muni-workspace-count" title={detail||undefined}><strong className="studio-count-value" key={typeof value==='string'||typeof value==='number'?value:undefined}>{value}</strong><span>{label}</span></span>;
}
export function WorkspaceSection({children,title,description,className='',...props}){
 return <section className={'muni-workspace-section '+className} {...props}>{title&&<SectionHeading title={title} description={description}/ >}{children}</section>;
}
export function WorkspaceToolbar({children,className='',...props}){return <div className={'muni-workspace-toolbar '+className} {...props}>{children}</div>}
export function WorkspaceGrid({children,className='',...props}){return <div className={'muni-workspace-grid '+className} {...props}>{children}</div>}
export function ContextPanel({children,className='',...props}){return <Panel className={'muni-workspace-context '+className} {...props}>{children}</Panel>}
export function WorkspacePage({children,family='learning',className='',...props}){return <div className={'muni-workspace-page '+className} data-layout-family={family} {...props}>{children}</div>}
export const StudioWorkspace=props=><WorkspacePage {...props} family="studio"/>;
export const LearningWorkspace=props=><WorkspacePage {...props} family="learning"/>;
export const LibraryWorkspace=props=><WorkspacePage {...props} family="library"/>;
export const SettingsWorkspace=props=><WorkspacePage {...props} family="management"/>;
