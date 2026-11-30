import React from 'react';
import {clock} from '../../lib/format.js';
import './RecordingStudioLayout.css';

export function StudioHeader({id,title,description,duration}){
 return <header className="studio-flow-heading muni-studio-header"><div><h1 id={id}>{title}</h1><p>{description}</p></div><span className="studio-flow-duration">{clock(duration)} target</span></header>;
}
export function StudioColumn({children,className='',...props}){
 return <div {...props} className={'muni-studio-column '+className}>{children}</div>;
}
export function StudioPreviewCard({children,className='',...props}){
 return <div {...props} className={'muni-studio-preview-card '+className}>{children}</div>;
}
export function StudioPreviewHeader({icon:Icon,label,status,live=false}){
 return <div className="muni-studio-preview-header"><span><Icon size={14} aria-hidden="true"/> {label}</span><span className={'muni-studio-status'+(live?' is-live':'')} role="status">{status}</span></div>;
}
