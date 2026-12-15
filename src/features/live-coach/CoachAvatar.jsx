import React,{useEffect,useRef,useState} from 'react';
import {useStudioMotion} from '../../components/motion/StudioMotionPolicy.jsx';

const THREE_URL='https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';
// Original procedural character, no external model or paid avatar service.
export default function CoachAvatar({state,coach,voiceLevel=null}) {
  const {disabled:reduceMotion}=useStudioMotion();
  const host=useRef(null),current=useRef({state,coach,reduceMotion,voiceLevel}),[ready,setReady]=useState(false);
  useEffect(()=>{current.current={state,coach,reduceMotion,voiceLevel};},[state,coach,reduceMotion,voiceLevel]);
  useEffect(()=>{
    let cancelled=false,cleanup=()=>{};
    async function init(){
      const T=await import(/* @vite-ignore */ THREE_URL);
      if(cancelled||!host.current)return;
      const element=host.current,scene=new T.Scene();
      const camera=new T.PerspectiveCamera(34,1,.1,100);camera.position.set(0,1.12,4.85);camera.lookAt(0,1.08,0);
      const renderer=new T.WebGLRenderer({alpha:true,antialias:true});
      renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));element.appendChild(renderer.domElement);
      let frame=0;let observer;
      cleanup=()=>{cancelAnimationFrame(frame);observer?.disconnect();scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose?.();});renderer.dispose();renderer.domElement.remove();};
      scene.add(new T.HemisphereLight(0xffffff,0xa5aab1,1.65));
      const key=new T.DirectionalLight(0xfff6ec,2.05);key.position.set(3,5,4);scene.add(key);const fill=new T.DirectionalLight(0xdceaff,1.15);fill.position.set(-3,2,3);scene.add(fill);const rim=new T.DirectionalLight(0xffffff,.8);rim.position.set(1,3,-3);scene.add(rim);
      const group=new T.Group();scene.add(group);
      const head=new T.Group();head.position.y=1.37;group.add(head);
      const material=(c)=>new T.MeshStandardMaterial({color:c,roughness:.86});
      const skin=material(0xd8a17c),hair=material(0x322622),jacket=material(0x344962),shirt=material(0xf4f0e8),white=material(0xfff8ef),iris=material(0x514139),dark=material(0x251b19),lip=material(0x994f50),lapel=material(0x25384a),catchlight=material(0xffffff),blush=material(0xc98b75);
      function oval(parent,mat,x,y,z,sx,sy,sz){const o=new T.Mesh(new T.SphereGeometry(1,32,24),mat);o.position.set(x,y,z);o.scale.set(sx,sy,sz);parent.add(o);return o;}
      oval(group,jacket,0,.14,0,.83,.59,.39);oval(group,shirt,0,.34,.32,.30,.40,.095);oval(group,skin,0,.79,0,.19,.31,.18);
      for(const side of [-1,1]){const collar=oval(group,lapel,side*.30,.40,.34,.12,.33,.065);collar.rotation.z=-side*.42;const shoulder=oval(group,jacket,side*.61,.13,-.015,.30,.36,.34);shoulder.rotation.z=side*.16;}
      oval(head,skin,0,0,0,.47,.62,.41);oval(head,skin,0,-.30,.075,.36,.29,.32);oval(head,skin,-.48,-.03,0,.095,.17,.11);oval(head,skin,.48,-.03,0,.095,.17,.11);
      const hairTop=oval(head,hair,0,.37,-.095,.49,.31,.42);const fringe=oval(head,hair,-.14,.40,.20,.34,.14,.24);fringe.rotation.z=.35;const sideHair=[];
      const eyes=[],brows=[];
      for(const side of [-1,1]){
        sideHair.push(oval(head,hair,side*.40,.18,-.08,.12,.33,.31));
        const eye=new T.Group();eye.position.set(side*.169,.075,.365);head.add(eye);eyes.push(eye);
        oval(eye,white,0,0,0,.099,.044,.028);oval(eye,iris,0,0,.022,.035,.037,.012);oval(eye,dark,0,0,.032,.018,.021,.007);oval(eye,catchlight,-.010,.012,.039,.009,.009,.004);
        const brow=oval(head,hair,side*.169,.166,.359,.104,.017,.016);brows.push(brow);
      }
      oval(head,skin,0,-.074,.386,.057,.106,.074);oval(head,skin,0,-.139,.422,.074,.044,.059);
      for(const side of [-1,1])oval(head,blush,side*.255,-.092,.325,.058,.027,.013);
      const mouth=oval(head,dark,0,-.276,.397,.108,.018,.021);
      const upperLip=oval(head,lip,0,-.258,.410,.111,.016,.020);
      const lowerLip=oval(head,lip,0,-.294,.407,.108,.020,.021);
      function resize(){const w=element.clientWidth||320,h=element.clientHeight||300;renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();}
      observer=new ResizeObserver(resize);observer.observe(element);resize();
      function animate(ms){if(cancelled)return;const t=ms/1000,s=current.current.state,talking=s==='speaking',listening=s==='listening';
        const reduced=current.current.reduceMotion;
        head.rotation.y=reduced?0:Math.sin(t*.65)*.045;head.rotation.x=reduced?0:Math.sin(t*(listening?2:.75))*(listening?.045:.018);
        const blink=!reduced&&(t%4.7)>4.53;eyes.forEach(e=>e.scale.y=blink?.08:1);
        const amplitude=current.current.voiceLevel;
        const opening=talking&&!reduced?(.018+(amplitude===null?Math.abs(Math.sin(t*13)*Math.sin(t*7))*.065:Math.max(0,Math.min(1,amplitude))*.09)):.012;
        mouth.scale.y=opening;upperLip.position.y=-.276+opening*.62;lowerLip.position.y=-.276-opening*.78;
        brows.forEach((b,i)=>b.rotation.z=(i?1:-1)*(s==='thinking'?.12:.045));
        const person=current.current.coach;
        skin.color.set(person==='Priya'?0xb97e53:person==='Alex'?0xc58d6d:0xe0af8a);
        hair.color.set(person==='Emma'?0x50362a:0x241c1a);
        jacket.color.set(person==='Priya'?0x685069:person==='Alex'?0x3c685c:0x344962);
        lapel.color.copy(jacket.color).multiplyScalar(.72);
        hairTop.rotation.z=person==='Alex'?.13:-.08;fringe.rotation.z=person==='Alex'?-.18:.35;
        sideHair.forEach(o=>{o.scale.y=person==='Alex'?.20:person==='Priya'?.41:.33;});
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
