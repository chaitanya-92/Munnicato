import React from 'react';
export default function InlineError({message,className='muni-inline-error',onRetry, retryLabel='Retry', icon:Icon}) {
 if(!message)return null;
 return <div role="alert" className={className}>{Icon&&<Icon size={18} aria-hidden="true"/>}<span>{message}</span>{onRetry&&<button type="button" className="btn btn-outline btn-xs" onClick={onRetry}>{retryLabel}</button>}</div>;
}
