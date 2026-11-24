import React from 'react';
export default function FormField({label,children,className=''}) {
  return <div className={'muni-field '+className}><span className="muni-field-label">{label}</span>{children}</div>;
}
