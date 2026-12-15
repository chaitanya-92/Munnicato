import React,{useEffect,useRef,useState} from 'react';
import {useStudioMotion} from '../../components/motion/StudioMotionPolicy.jsx';

const THREE_URL='https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';
// Original procedural character, no external model or paid avatar service.
export default function CoachAvatar({state,coach}) {
  const {disabled:reduceMotion}=useStudioMotion();
  const host=useRef(null),current=useRef({state,coach,reduceMotion}),[ready,setReady]=useState(false);
  useEffect(()=>{current.current={state,coach,reduceMotion};},[state,coach,reduceMotion]);
  useEffect(()=>{
    let cancelled=false,cleanup=()=>{};
    async function init(){
      const T=await import(/* @vite-ignore */ THREE_URL);
      if(cancelled||!host.current)return;
      const element=host.current,scene=new T.Scene();
      const camera=new T.PerspectiveCamera(34,1,.1,100);camera.position.set(0,1.12,5.6);camera.lookAt(0,1.03,0);
      const renderer=new T.WebGLRenderer({alpha:true,antialias:true});
      renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));element.appendChild(renderer.domElement);
      let frame=0;let observer;
      cleanup=()=>{cancelAnimationFrame(frame);observer?.disconnect();scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose?.();});renderer.dispose();renderer.domElement.remove();};
      scene.add(new T.HemisphereLight(0xffffff,0x9a8b7b,2.3));
      const key=new T.DirectionalLight(0xffffff,2.4);key.position.set(3,5,4);scene.add(key);
      const group=new T.Group();scene.add(group);
      const head=new T.Group();head.position.y=1.37;group.add(head);
      const material=(c)=>new T.MeshStandardMaterial({color:c,roughness:.86});
      const skin=material(0xd8a17c),hair=material(0x322622),jacket=material(0x344962),shirt=material(0xf4f0e8),white=material(0xfff8ef),iris=material(0x514139),dark=material(0x251b19),lip=material(0x994f50);
      function oval(parent,mat,x,y,z,sx,sy,sz){const o=new T.Mesh(new T.SphereGeometry(1,32,24),mat);o.position.set(x,y,z);o.scale.set(sx,sy,sz);parent.add(o);return o;}
      oval(group,jacket,0,.14,0,.85,.58,.4);oval(group,shirt,0,.32,.31,.31,.43,.11);oval(group,skin,0,.79,0,.20,.36,.19);
      oval(head,skin,0,0,0,.49,.65,.43);oval(head,skin,-.48,-.03,0,.095,.17,.11);oval(head,skin,.48,-.03,0,.095,.17,.11);
      const hairTop=oval(head,hair,0,.37,-.055,.52,.38,.43);
      const eyes=[],brows=[];
      for(const side of [-1,1]){
        oval(head,hair,side*.40,.2,-.05,.13,.38,.35);
        const eye=new T.Group();eye.position.set(side*.175,.075,.383);head.add(eye);eyes.push(eye);
        oval(eye,white,0,0,0,.105,.056,.035);oval(eye,iris,0,0,.029,.043,.044,.014);oval(eye,dark,0,0,.04,.021,.025,.008);
        const brow=oval(head,hair,side*.175,.185,.383,.115,.023,.018);brows.push(brow);
      }
      oval(head,skin,0,-.075,.426,.075,.13,.088);
      const mouth=oval(head,dark,0,-.28,.37,.117,.022,.027);
      const lowerLip=oval(head,lip,0,-.30,.383,.124,.025,.027);
      function resize(){const w=element.clientWidth||320,h=element.clientHeight||300;renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();}
      observer=new ResizeObserver(resize);observer.observe(element);resize();
      function animate(ms){if(cancelled)return;const t=ms/1000,s=current.current.state,talking=s==='speaking',listening=s==='listening';
        const reduced=current.current.reduceMotion;
        head.rotation.y=reduced?0:Math.sin(t*.65)*.045;head.rotation.x=reduced?0:Math.sin(t*(listening?2:.75))*(listening?.045:.018);
        const blink=!reduced&&(t%4.7)>4.53;eyes.forEach(e=>e.scale.y=blink?.08:1);
        const opening=talking&&!reduced?(.035+Math.abs(Math.sin(t*13)*Math.sin(t*7))*.078):.018;
        mouth.scale.y=opening;lowerLip.position.y=-.28-opening*.8;
        brows.forEach((b,i)=>b.rotation.z=(i?1:-1)*(s==='thinking'?.12:.045));
        jacket.color.set(current.current.coach==='Priya'?0x685069:current.current.coach==='Alex'?0x3c685c:0x344962);
        hairTop.rotation.z=current.current.coach==='Alex'?.13:-.08;
        renderer.render(scene,camera);frame=requestAnimationFrame(animate);
      }
      frame=requestAnimationFrame(animate);setReady(true);
    }
    init().catch(()=>{cleanup();if(!cancelled)setReady(false);});
    return()=>{cancelled=true;cleanup();};
  },[]);
  return <div className="lc-avatar" aria-label={coach+' animated AI avatar'}>
    {!ready&&<svg className="lc-fallback" viewBox="0 0 280 260" role="img" aria-label="Illustrated virtual coach">
      <path d="M45 260Q48 190 105 181L175 181Q232 190 235 260" fill="#344962"/>
      <path d="M111 158h58v55h-58z" fill="#c68d69"/><ellipse cx="140" cy="110" rx="58" ry="74" fill="#d8a17c"/>
      <path d="M80 113Q55 20 140 25Q218 25 200 117L180 65Q140 88 96 65Z" fill="#322622"/>
      <g className="lc-eyes" fill="#352922"><ellipse cx="118" cy="105" rx="5" ry="6"/><ellipse cx="162" cy="105" rx="5" ry="6"/></g>
      <path d="M140 110l-7 22h11" fill="none" stroke="#b77858" strokeWidth="3" strokeLinecap="round"/>
      <ellipse className={state==='speaking'?'lc-mouth speaking':'lc-mouth'} cx="140" cy="151" rx="15" ry="3" fill="#874b4e"/>
      <path d="M105 182L140 212L175 182L165 260H115Z" fill="#f4f0e8"/>
    </svg>}
    <div ref={host} className="lc-avatar-canvas" style={{visibility:ready?'visible':'hidden'}}/>
  </div>;
}
