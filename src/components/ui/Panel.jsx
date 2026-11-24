import React from 'react';

/** Shared structural surface. Feature components own state, APIs and media. */
export function Panel({ as: Tag = 'div', className = '', children, ...props }) {
  return <Tag {...props} className={['muni-panel',className].filter(Boolean).join(' ')}>{children}</Tag>;
}
export function PanelRow({ as: Tag = 'div', part = 'plain', inset = true, className = '', children, ...props }) {
  return <Tag {...props} className={['muni-panel-row','muni-panel-row--'+part,!inset&&'muni-panel-row--flush',className].filter(Boolean).join(' ')}>{children}</Tag>;
}
export function PanelLabel({ icon: Icon, children, className = '', iconSize = 14 }) {
  return <span className={['muni-panel-label',className].filter(Boolean).join(' ')}>{Icon&&<Icon size={iconSize} aria-hidden="true"/>}{children}</span>;
}
