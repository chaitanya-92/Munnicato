import React from 'react';
export default function EmptyState({icon:Icon,title,description,children,className='',iconSize=28,heading=false}) {
  return <div className={'muni-empty-state '+className}>
    {Icon&&<Icon size={iconSize} aria-hidden="true"/>}
    {title&&(heading?<h3 className="card-title">{title}</h3>:<strong>{title}</strong>)}
    {description&&<p>{description}</p>}
    {children}
  </div>;
}
