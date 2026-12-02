import {request} from '../../lib/api.js';
export const growthRequest=(path,method='GET',body)=>request('/api/growth'+path,{method,cache:'no-store',headers:{'Content-Type':'application/json','X-Munnicato-Journey':'1'},...(body===undefined?{}:{body:JSON.stringify(body)})});
export const saveGrowth=(id,body)=>growthRequest('/entries/'+encodeURIComponent(id),'PUT',body);
export const deleteGrowth=entry=>growthRequest('/entries/'+encodeURIComponent(entry.id),'DELETE',{expectedUpdatedAt:entry.updatedAt});
export async function exportGrowth(){
 const entries=[],seen=new Set(),cursors=new Set();let cursor=null;
 do{const page=await growthRequest('/entries'+(cursor?'?cursor='+encodeURIComponent(cursor):''));for(const entry of page.entries){if(!seen.has(entry.id)){seen.add(entry.id);entries.push(entry);}}cursor=page.nextCursor;if(cursor&&cursors.has(cursor))throw Error('Journal changed during export. Please retry.');if(cursor)cursors.add(cursor);}while(cursor);
 const blob=new Blob([JSON.stringify({exportedAt:new Date().toISOString(),entries},null,2)],{type:'application/json'});
 const url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download='munnicato-growth-journal.json';document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
