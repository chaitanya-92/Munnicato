import React, { useEffect, useRef } from 'react';
import { Ellipsis, Pencil, Trash2, ExternalLink } from 'lucide-react';
export default function VideoSessionMenu({record,onEdit,onDelete}) {
  const ref=useRef(null);
  useEffect(()=>{
    const node=ref.current;
    const outside=e=>{if(node.open&&!node.contains(e.target))node.open=false;};
    document.addEventListener('pointerdown',outside);
    return()=>document.removeEventListener('pointerdown',outside);
  },[]);
  function close(){if(ref.current)ref.current.open=false;}
  return <details ref={ref} className="dropdown dropdown-end video-card-menu" onKeyDown={e=>{if(e.key==='Escape'){close();ref.current?.querySelector('summary')?.focus();}}}>
    <summary className="btn btn-ghost btn-sm" aria-label={'More actions for '+record.title}><Ellipsis size={17}/></summary>
    <div className="dropdown-content video-card-actions-menu">
      <button type="button" onClick={()=>{close();onEdit(record);}} aria-label={'Edit recording '+record.title}><Pencil size={14}/> Edit details</button>
      {record.driveUrl&&<a href={record.driveUrl} target="_blank" rel="noopener noreferrer" onClick={close} aria-label={'Open '+record.title+' in Google Drive'}><ExternalLink size={14}/> Open in Drive</a>}
      <button type="button" className="text-error" onClick={()=>{close();onDelete(record);}} aria-label={'Delete recording '+record.title}><Trash2 size={14}/> Delete</button>
    </div>
  </details>;
}
