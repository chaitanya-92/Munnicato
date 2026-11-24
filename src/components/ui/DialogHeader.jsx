import React from 'react';
import { X } from 'lucide-react';
export default function DialogHeader({title,description,icon:Icon,onClose,closeLabel='Close dialog',locked=false,className='muni-dialog-header',iconClassName='muni-dialog-icon',headingClassName='',titleGroupClassName='',closeClassName='btn btn-ghost btn-sm btn-square shrink-0'}) {
 const icon=Icon&&<span className={iconClassName} aria-hidden="true"><Icon size={19}/></span>;
 const heading=<div className={headingClassName||'min-w-0 flex-1'}><h2 className="text-base font-semibold">{title}</h2>{description&&<p className="mt-1 text-xs text-base-content/60">{description}</p>}</div>;
 return <header className={className}>
   {titleGroupClassName?<div className={titleGroupClassName}>{icon}{heading}</div>:<>{icon}{heading}</>}
   <button type="button" className={closeClassName} aria-label={closeLabel} onClick={onClose} disabled={locked}><X size={17} aria-hidden="true"/></button>
 </header>;
}
