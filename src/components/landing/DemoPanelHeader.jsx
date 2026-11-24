import React from 'react';
import { PanelRow, PanelLabel } from '../ui/Panel.jsx';

/** Demo tags deliberately distinguish illustrative visuals from real analytics. */
export default function DemoPanelHeader({icon,label,tag}) {
  return <PanelRow inset={false} className="muni-panel-topline">
    <PanelLabel icon={icon}>{label}</PanelLabel>
    <span className="muni-demo-label">{tag}</span>
  </PanelRow>;
}
