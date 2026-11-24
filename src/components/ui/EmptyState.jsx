import React from 'react';
export default function EmptyState({icon:Icon,title,description,children,className='',iconSize=28}) {
  return <div className={'muni-empty-state '+className}>
    {Icon&&<Icon size={iconSize} aria-hidden="true"/>}
    {title&&<strong>{title}</strong>}
    {description&&<p>{description}</p>}
    {children}
  </div>;
}
