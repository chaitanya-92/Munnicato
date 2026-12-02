import React,{useLayoutEffect,useRef,useState} from 'react';
import {ArrowLeft,ArrowRight,Check} from 'lucide-react';
import {ScrollSelectionList,ScrollSelectionRow} from '../motion/ScrollSelectionList.jsx';
import {Panel} from '../ui/Panel.jsx';
import '../../styles/lesson-browser.css';

/** Mount only one lesson at a time; the index and detail scroll independently.
 * Keep the current item visible without scrolling the parent workspace. */
export default function LessonBrowser({items,getId=item=>item.id,getLabel,getMeta,isDone,renderLesson,label='Lessons',start=0,pagination}){
 const [selected,setSelected]=useState(null),listRef=useRef(null),bodyRef=useRef(null);
 const index=Math.max(0,items.findIndex(item=>getId(item)===selected));
 const item=items[index],id=item?getId(item):null;
 useLayoutEffect(()=>{
  if(bodyRef.current)bodyRef.current.scrollTop=0;
  const list=listRef.current?.querySelector('.lesson-browser-rows'),row=list?.querySelector('[data-selected="true"]');
  if(!row)return;
  const a=list.getBoundingClientRect(),b=row.getBoundingClientRect();
  if(b.top<a.top)list.scrollTop+=b.top-a.top;
  else if(b.bottom>a.bottom)list.scrollTop+=b.bottom-a.bottom;
 },[id]);
 if(!item)return null;
 const move=offset=>{const next=items[index+offset];if(next)setSelected(getId(next));};
 return <div className="lesson-browser">
  <Panel as="aside" className="lesson-browser-index"><header><h3>{label}</h3><small>{items.length} on this page</small></header>
   <div ref={listRef} className="lesson-browser-index-body"><ScrollSelectionList className="lesson-browser-rows" aria-label={label}>
    {items.map((entry,i)=><ScrollSelectionRow key={getId(entry)} selected={id===getId(entry)} aria-current={id===getId(entry)?'true':undefined} onClick={()=>setSelected(getId(entry))}><small className="lesson-browser-row-number">{start+i+1}</small><span className="lesson-browser-row-label"><strong>{getLabel(entry)}</strong>{getMeta&&<small>{getMeta(entry)}</small>}</span>{isDone?.(entry)&&<Check size={15} aria-label="Practiced"/>}</ScrollSelectionRow>)}
   </ScrollSelectionList></div>
   {pagination&&<footer className="lesson-browser-nav">{pagination}</footer>}
  </Panel>
  <Panel as="section" className="lesson-browser-detail" aria-label="Selected lesson">
   <div key={id} className="lesson-browser-body" ref={bodyRef}>{renderLesson(item)}</div>
   <footer className="lesson-browser-nav"><button type="button" className="btn btn-outline btn-sm" disabled={index===0} onClick={()=>move(-1)}><ArrowLeft size={15}/> Previous lesson</button><span>{start+index+1} / {start+items.length}{isDone?.(item)?' · Practiced':''}</span><button type="button" className="btn btn-outline btn-sm" disabled={index+1>=items.length} onClick={()=>move(1)}>Next lesson <ArrowRight size={15}/></button></footer>
  </Panel>
 </div>;
}
