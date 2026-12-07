export const FAVOURITE_TYPES={word:'Vocabulary',expression:'Expressions',grammar:'Grammar lessons','grammar-question':'Grammar questions',question:'Questions','question-type':'Question types',reading:'Reading & comprehension',listening:'Listening',telephone:'Telephone',pronunciation:'Pronunciation',communication:'Communication skills',speaking:'Speaking topics',review:'Review techniques'};
const norm=x=>String(x??'').normalize('NFKC').trim().toLowerCase().replaceAll('’',"'").replace(/\s+/g,' ').replace(/[.!?…]+$/u,'');
export function favouriteItem(kind,item,title){
 if(!FAVOURITE_TYPES[kind]||!item)return null;
 const name=String(title||item.word||item.title||item.text||item.name||item.phrase||item.question||item.prompt||'').trim();
 const identity=kind==='word'?item.word||item.text||item.id:kind==='expression'?item.text||item.phrase||item.original:kind==='question'?item.text||item.model||item.example||item.question||item.id:kind==='grammar-question'?item.options?.slice().sort().join(' | ')||item.correct||item.id:item.id||item.title||item.name||name;
 if(!name||!norm(identity))return null;
 return {id:kind+':'+norm(identity),kind,title:name,item:JSON.parse(JSON.stringify(item))};
}
export function toggleFavourite(entries,entry,at=new Date().toISOString()){const next={...entries};if(!entry)return next;if(Object.hasOwn(next,entry.id))delete next[entry.id];else next[entry.id]={...entry,savedAt:at};return next;}
export function filterFavourites(entries,kind='all',query=''){const q=norm(query);return Object.values(entries||{}).filter(x=>x?.id&&FAVOURITE_TYPES[x.kind]&&(kind==='all'||x.kind===kind)&&(!q||norm([x.title,FAVOURITE_TYPES[x.kind],x.item?.meaning,x.item?.rule,x.item?.explanation,x.item?.text,x.item?.example].filter(Boolean).join(' ')).includes(q))).sort((a,b)=>String(b.savedAt).localeCompare(String(a.savedAt))||a.title.localeCompare(b.title));}
