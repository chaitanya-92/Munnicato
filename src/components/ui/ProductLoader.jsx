import React from 'react';
import { AudioLines } from 'lucide-react';
export default function ProductLoader({ variant = 'page', label = 'Preparing your workspace' }) {
  return <div className={'muni-loader muni-loader--' + variant} role="status" aria-live="polite">
    <div className="muni-loader-mark" aria-hidden="true"><AudioLines size={26} strokeWidth={1.8}/></div>
    <div className="muni-loader-copy"><strong>Munnicato<span>.</span></strong><p>{label}</p></div>
    <div className="muni-loader-signal" aria-hidden="true">{[0,1,2,3,4].map(i => <i key={i} style={{ '--i': i }}/>)}</div>
  </div>;
}
