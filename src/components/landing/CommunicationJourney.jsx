import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { AudioLines, CheckCircle2, Lightbulb, Mic2, TrendingUp } from 'lucide-react';
import AnimatedContent from '../reactbits/AnimatedContent.jsx';

const steps = [
  { title: 'Choose', text: 'Find a topic or focus.', icon: Lightbulb },
  { title: 'Speak', text: 'Record your own words.', icon: Mic2 },
  { title: 'Reflect', text: 'Listen and notice one thing.', icon: AudioLines },
  { title: 'Improve', text: 'Bring it into your next take.', icon: TrendingUp },
];

export default function CommunicationJourney() {
  const reduced = useReducedMotion();
  return (
    <section className="ml-journey" aria-label="Choose, Speak, Reflect, Improve communication practice">
      <AnimatedContent className="ml-journey-inner" distance={18}>
        {steps.map(({title,text,icon:Icon},index)=>(
          <React.Fragment key={title}>
            <div className="ml-journey-step">
              <motion.span
                className="ml-journey-icon"
                initial={reduced ? false : {scale:.8,opacity:.45}}
                whileInView={{scale:1,opacity:1}}
                viewport={{once:true,amount:.3}}
                transition={{delay:reduced?0:index*.17,duration:reduced?0:.42}}
              ><Icon size={19} aria-hidden="true"/></motion.span>
              <div><span className="ml-journey-index">0{index+1}</span><h3>{title}</h3><p>{text}</p></div>
            </div>
            {index<steps.length-1 && <div className="ml-journey-connector" aria-hidden="true"><motion.span initial={reduced?false:{scaleX:0}} whileInView={{scaleX:1}} viewport={{once:true}} transition={{duration:reduced?0:.68,delay:reduced?0:index*.17+.2}} /></div>}
          </React.Fragment>
        ))}
      </AnimatedContent>
    </section>
  );
}
