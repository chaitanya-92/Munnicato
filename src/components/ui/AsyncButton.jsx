import React from 'react';
/** Pending status is owned by the real operation; no artificial delay or success. */
export default function AsyncButton({pending=false,pendingLabel='Working…',icon:Icon,children,disabled=false,className='',iconSize=15,type='button',...props}) {
  return <button {...props} type={type} className={className} disabled={disabled||pending} aria-busy={pending||undefined}>
    {pending?<span key="pending" className="loading loading-spinner loading-xs" aria-hidden="true"/>:Icon?<Icon key="idle" className="studio-async-icon" size={iconSize} aria-hidden="true"/>:null}
    {pending?pendingLabel:children}
  </button>;
}
