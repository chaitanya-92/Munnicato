import React from 'react';
export default function ConsentField({checked,onChange,disabled=false,title,description,className=''}) {
 return <label className={className}><input type="checkbox" className="checkbox checkbox-primary checkbox-sm" checked={checked} disabled={disabled} onChange={event=>onChange(event.target.checked)}/><span><strong>{title}</strong><small>{description}</small></span></label>;
}
