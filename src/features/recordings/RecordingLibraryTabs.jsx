import React from 'react';
import { Video, Mic2 } from 'lucide-react';
import { AnimatedTabs } from '../../components/motion/PremiumMotion.jsx';
const TABS=[{value:'recordings',label:'Video recordings',icon:Video},{value:'audio-recordings',label:'Audio recordings',icon:Mic2}];
export default function RecordingLibraryTabs({value,onChange}) {
 return <AnimatedTabs namespace="recording-library" className="recording-library-tabbar" itemClassName="recording-library-tab" ariaLabel="Recording library type" items={TABS} value={value} onChange={onChange} rounded={false}/>;
}
