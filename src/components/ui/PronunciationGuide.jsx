import React from 'react';
import {pronunciationGuide} from '../../lib/pronunciationRespelling.js';
import '../../styles/pronunciation-guide.css';

export default function PronunciationGuide({ipa,compact=false}){
 const parts=pronunciationGuide(ipa);
 if(!parts)return <span className="sounds-like-unavailable">Listen for pronunciation</span>;
 return <span className={'sounds-like'+(compact?' sounds-like-compact':'')} title="Approximate pronunciation guide. Bold syllables carry the main stress. Listen to the reference voice.">
  <span className="sounds-like-label">Sounds like</span>
  <span className="sounds-like-syllables">{parts.map((part,i)=><React.Fragment key={i}>{i>0&&<span className="sounds-like-dot" aria-hidden="true">·</span>}<span className={part.stress===1?'sounds-like-stress':part.stress===2?'sounds-like-secondary':''}>{part.stress===1?part.text.toUpperCase():part.text}</span></React.Fragment>)}</span>
 </span>;
}
