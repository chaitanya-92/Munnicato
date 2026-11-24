import React from 'react';
export default function InlineError({message,className='muni-inline-error',onRetry}) {
 if(!message)return null;
 return <div role="alert" className={className}>{message}{onRetry&&<button type="button" className="btn btn-outline btn-xs" onClick={onRetry}>Retry</button>}</div>;
}
