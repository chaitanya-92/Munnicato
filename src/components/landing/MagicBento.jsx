import React from 'react';
import {
  ArrowUpRight, AudioLines, BookOpen, Check, GraduationCap,
  Lightbulb, Mic2, Sparkles, TrendingUp, Video,
} from 'lucide-react';
import AnimatedContent from '../reactbits/AnimatedContent.jsx';

// Original Munnicato feature art with the Magic Bento interaction pattern.
// No Pro assets, mock metrics or third-party badges are represented as real user data.
const features = [
  { id: 'video', title: 'Video Studio', caption: 'See yourself. Refine your delivery.', icon: Video, route: 'studio', label: '01 / PRACTICE' },
  { id: 'voice', title: 'Voice Recorder', caption: 'Speak without the camera.', icon: Mic2, route: 'voice', label: '02 / RECORD' },
  { id: 'coach', title: 'Focused Coach', caption: 'One skill at a time.', icon: GraduationCap, route: 'coach', label: '03 / IMPROVE' },
  { id: 'vocabulary', title: 'Daily Vocabulary', caption: 'Find the right words.', icon: BookOpen, route: 'vocabulary', label: '04 / LEARN' },
  { id: 'topics', title: 'Speaking Topics', caption: 'Never run out of ideas.', icon: Lightbulb, route: 'topics', label: '05 / EXPLORE' },
  { id: 'insights', title: 'Progress & Insights', caption: 'Notice how your practice evolves.', icon: TrendingUp, route: 'insights', label: '06 / REFLECT' },
];

function FeatureArt({ id }) {
  if (id === 'video') return (
    <div className="ml-bento-video-art" aria-hidden="true">
      <div className="ml-bento-video-top"><span className="ml-bento-live-dot" /> STUDIO PREVIEW <span>05:00</span></div>
      <div className="ml-bento-video-center"><span className="ml-bento-video-ring"><Video size={34}/></span><strong>Find your voice on camera</strong><small>Watch · Listen · Improve</small></div>
      <div className="ml-bento-video-controls"><span><span className="ml-bento-live-dot" /> Ready for your next take</span><AudioLines size={22}/></div>
    </div>
  );
  if (id === 'voice') return <div className="ml-bento-wave" aria-hidden="true">
    {Array.from({ length: 29 },(_,i)=><span key={i} style={{height:8+((i*19+13)%36)+'px',animationDelay:-(i*.09)+'s'}}/> )}
  </div>;
  if (id === 'coach') return <div className="ml-bento-coach-art" aria-hidden="true">
    <div><Check size={13}/> Pacing</div><div><Sparkles size={13}/> Intentional pauses</div><div><AudioLines size={13}/> Clarity</div>
  </div>;
  if (id === 'vocabulary') return <div className="ml-bento-vocab-art" aria-hidden="true"><span>ARTICULATION</span><strong>Express an idea clearly.</strong><span>1 of 3 daily words</span></div>;
  if (id === 'topics') return <div className="ml-bento-topics-art" aria-hidden="true"><span>Everyday</span><span>Interviews</span><span>Storytelling</span></div>;
  return (
    <div className="ml-bento-insights-art" aria-hidden="true">
      <svg viewBox="0 0 380 100" preserveAspectRatio="none" focusable="false">
        <defs><linearGradient id="ml-bento-progress" x1="0" x2="0" y1="0" y2="1"><stop stopColor="#e99ec7" stopOpacity=".22"/><stop offset="1" stopColor="#e99ec7" stopOpacity="0"/></linearGradient></defs>
        <path d="M0 86 C40 86 48 74 76 73 S119 74 149 61 S188 66 213 45 S271 53 298 30 S349 29 380 10 V100 H0Z" fill="url(#ml-bento-progress)"/>
        <path d="M0 86 C40 86 48 74 76 73 S119 74 149 61 S188 66 213 45 S271 53 298 30 S349 29 380 10" fill="none" stroke="#e99ec7" strokeWidth="2.6" strokeLinecap="round"/>
      </svg>
      <span>YOUR PRACTICE, OVER TIME</span>
    </div>
  );
}
function trackPointer(event) {
  if(event.pointerType !== 'mouse')return;
  const el=event.currentTarget,rect=el.getBoundingClientRect();
  el.style.setProperty('--pointer-x',((event.clientX-rect.left)/rect.width*100)+'%');
  el.style.setProperty('--pointer-y',((event.clientY-rect.top)/rect.height*100)+'%');
}

export default function MagicBento({ onOpenFeature }) {
  return (
    <AnimatedContent className="ml-magic-bento" distance={18}>
      {features.map(({id,title,caption,icon:Icon,route,label})=>(
        <button
          key={id} type="button" onClick={()=>onOpenFeature(route)}
          onPointerMove={trackPointer}
          className={'ml-bento-card ml-bento-card--'+id}
          aria-label={title + ': ' + caption}
        >
          <div className="ml-bento-card-meta"><span>{label}</span><Icon size={19} aria-hidden="true"/></div>
          <FeatureArt id={id}/>
          <div className="ml-bento-card-copy">
            <div><h3>{title}</h3><p>{caption}</p></div>
            <ArrowUpRight size={17} aria-hidden="true"/>
          </div>
        </button>
      ))}
    </AnimatedContent>
  );
}
