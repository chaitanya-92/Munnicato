import React from 'react';
import { X } from 'lucide-react';
export default function DialogHeader({title,description,icon:Icon,onClose,closeLabel='Close dialog',locked=false,className='muni-dialog-header',iconClassName='muni-dialog-icon',headingClassName='',titleGroupClassName='',titleClassName='text-base font-semibold',descriptionClassName='mt-1 text-xs text-base-content/60',iconSize=19,closeSize=17,closeClassName='btn btn-ghost btn-sm btn-square shrink-0'}) {
 const icon=Icon&&<span className={iconClassName} aria-hidden="true"><Icon size={iconSize}/></span>;
 const heading=<div className={headingClassName||'min-w-0 flex-1'}><h2 className={titleClassName}>{title}</h2>{description&&<p className={descriptionClassName}>{description}</p>}</div>;
 return <header className={className}>
   {titleGroupClassName?<div className={titleGroupClassName}>{icon}{heading}</div>:<>{icon}{heading}</>}
   <button type="button" className={closeClassName} aria-label={closeLabel} onClick={onClose} disabled={locked}><X size={closeSize} aria-hidden="true"/></button>
 </header>;
}
