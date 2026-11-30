import React from 'react';
import {LazyMotion,domAnimation,m,useReducedMotion,useScroll,useSpring,useTransform} from 'motion/react';
export const landingMotion={duration:.48,ease:[.22,1,.36,1],stagger:.085,distance:14,viewport:{once:true,amount:.15}};
export function LandingMotion({children}){return <LazyMotion features={domAnimation}>{children}</LazyMotion>}
export function useLandingReveal(kind='up',delay=0){
 const reduced=useReducedMotion();
 const compact=typeof window!=='undefined'&&(window.matchMedia('(pointer: coarse)').matches||navigator.connection?.saveData|| (navigator.hardwareConcurrency||8)<=4);
 const distance=compact?6:landingMotion.distance;
 const start=kind==='left'?{x:-distance}:kind==='right'?{x:distance}:kind==='scale'?{scale:.98}:kind==='mask'?{y:distance,clipPath:'inset(0 0 100% 0)'}:{y:distance};
 return {initial:reduced?false:{opacity:.65,...start},whileInView:{opacity:1,x:0,y:0,scale:1,...(kind==='mask'?{clipPath:'inset(0 0 0% 0)'}:{})},viewport:landingMotion.viewport,transition:{duration:reduced?0:compact?.25:landingMotion.duration,delay:reduced?0:compact?delay*.35:delay,ease:landingMotion.ease}};
}
export function Reveal({as='div',kind='up',delay=0,children,...props}){const Tag=m[as]||m.div;const reveal=useLandingReveal(kind,delay);return <Tag {...props} {...reveal}>{children}</Tag>}
export function MaskedText(props){return <Reveal kind="mask" {...props}/>}
export function ScaleReveal(props){return <Reveal kind="scale" {...props}/>}
export function ImageReveal(props){return <Reveal kind="mask" {...props}/>}
export function Stagger({children,as='div',delay=0,...props}){const Tag=as;return <Tag {...props}>{React.Children.map(children,(child,i)=><Reveal delay={delay+Math.min(i,5)*landingMotion.stagger}>{child}</Reveal>)}</Tag>}
export function ScrollProgress(){const reduced=useReducedMotion();const {scrollYProgress}=useScroll();const scaleX=useSpring(scrollYProgress,{stiffness:180,damping:32,restDelta:.001});return reduced?null:<m.div aria-hidden="true" className="ml-scroll-progress" style={{scaleX}}/>}
export function AnimatedStatistic({children,...props}){return <ScaleReveal {...props}>{children}</ScaleReveal>}
