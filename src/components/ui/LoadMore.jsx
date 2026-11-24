import React from 'react';
export default function LoadMore({total,visible,onMore,className='btn btn-outline',label='Load more',wrapperClassName=''}) {
  if(total<=visible)return null;
  const button=<button type="button" className={className} onClick={onMore}>{label}</button>;
  return wrapperClassName?<div className={wrapperClassName}>{button}</div>:button;
}
