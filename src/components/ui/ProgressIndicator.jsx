import React from 'react';
export default function ProgressIndicator({value,max=100,label,className='',pending=false}) {
 const validMax=Number.isFinite(max)&&max>0?max:100;
 const actual=Number.isFinite(value)?Math.min(validMax,Math.max(0,value)):0;
 return <progress className={'progress progress-primary '+className} max={validMax} value={pending?undefined:actual} aria-label={label}/>;
}
