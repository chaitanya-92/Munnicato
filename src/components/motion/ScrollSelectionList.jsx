import React,{useCallback,useId,useLayoutEffect,useRef,useState} from 'react';
import {LayoutGroup,motion} from 'motion/react';
import {MovingHoverSurface,SlidingIndicator} from './PremiumMotion.jsx';

/** The same persistent hover surface and spring as the sidebar.
 * Coordinates are relative to the scrolling content, not the viewport.
 * Selection remains controlled by each feature; no animation of the full list. */
export function ScrollSelectionList({as='div',className='',children,...props}){
 const id=useId(),ref=useRef(null),pointer=useRef(null),lastRow=useRef(null),[target,setTarget]=useState(null);
 const Tag=as==='aside'?motion.aside:as==='nav'?motion.nav:motion.div;
 const clear=useCallback(()=>{lastRow.current=null;setTarget(old=>old?.visible?{...old,visible:false}:old);},[]);
 const measure=useCallback(row=>{
  const list=ref.current;
  if(!list||!row||!list.contains(row)||row.disabled){clear();return;}
  lastRow.current=row;
  const a=list.getBoundingClientRect(),b=row.getBoundingClientRect();
  const next={x:b.left-a.left-list.clientLeft+list.scrollLeft,y:b.top-a.top-list.clientTop+list.scrollTop,width:b.width,height:b.height,visible:row.dataset.selected!=='true'};
  setTarget(old=>old&&Object.keys(next).every(k=>old[k]===next[k])?old:next);
 },[clear]);
 const refresh=useCallback(()=>{
  const list=ref.current,p=pointer.current;
  if(!list)return;
  const el=p?document.elementFromPoint(p.x,p.y):document.activeElement?.matches(':focus-visible')?document.activeElement:null;
  const row=el?.closest('[data-scroll-selection-row]');
  if(row&&list.contains(row))measure(row);else clear();
 },[measure,clear]);
 useLayoutEffect(()=>{refresh();},[children,refresh]);
 useLayoutEffect(()=>{
  const list=ref.current;if(!list||typeof ResizeObserver==='undefined')return;
  const observer=new ResizeObserver(refresh);observer.observe(list);
  return()=>observer.disconnect();
 },[refresh]);
 return <LayoutGroup id={'scroll-selection-'+id}><Tag {...props} ref={ref} layoutScroll className={'muni-scroll-selection '+className}
  onPointerMove={e=>{if(e.pointerType==='touch')return;pointer.current={x:e.clientX,y:e.clientY};const row=e.target.closest('[data-scroll-selection-row]');if(row){if(lastRow.current!==row)measure(row);}else clear();}}
  onPointerLeave={()=>{pointer.current=null;refresh();}}
  onFocusCapture={e=>{if(e.target.matches(':focus-visible'))measure(e.target.closest('[data-scroll-selection-row]'));}}
  onBlurCapture={e=>{if(!pointer.current&&!e.currentTarget.contains(e.relatedTarget))clear();}}
  onScroll={refresh}>
  <MovingHoverSurface target={target} className="muni-list-moving-hover"/>
  {children}
 </Tag></LayoutGroup>;
}

export function ScrollSelectionRow({selected=false,className='',children,...props}){
 return <button type="button" {...props} data-scroll-selection-row="" data-selected={selected} className={'muni-scroll-selection-row '+className}>
  {children}
  <SlidingIndicator active={selected} rounded={false} radius={8} className="muni-list-moving-selection"/>
 </button>;
}
