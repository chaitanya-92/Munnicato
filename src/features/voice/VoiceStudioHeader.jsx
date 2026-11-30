import React from 'react';
import {clock} from '../../lib/format.js';
export default function VoiceStudioHeader({recording,busy,review,maxSeconds}){
 return <header className="studio-flow-heading"><div><h1 id="voice-studio-title">Audio Studio</h1><p>{review?'Listen to your recording before saving.':recording?'Speak naturally. You can stop whenever you are ready.':busy?'Preparing your audio session.':'A private five-minute speaking session.'}</p></div><span className="studio-flow-duration">{clock(maxSeconds)} target</span></header>;
}
