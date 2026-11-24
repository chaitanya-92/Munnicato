// Pure helpers, shared by the compiler and its tests. No invented definitions or IPA.
export const SOURCE_VERSION='wordset-4503bfaf-ipa-972cd67-v1';
const clean=value=>typeof value==='string'?value.trim():'';
export function parseIpa(raw,allowed){
 const out=new Map();
 for(const line of raw.split(/\r?\n/)){
  const [word,values]=line.split('\t');
  const id=word?.trim().toLowerCase();
  if(!allowed.has(id)||!values)continue;
  const ipa=values.split(/,\s*/).map(clean).filter(x=>/^\/[^/\r\n]+\/$/.test(x));
  if(ipa.length)out.set(id,[...new Set([...(out.get(id)||[]),...ipa])].slice(0,5));
 }
 return out;
}
export function extractSenses(entry){
 return (Array.isArray(entry?.meanings)?entry.meanings:[]).map(m=>({part:clean(m.speech_part),definition:clean(m.def),example:clean(m.example)})).filter(s=>s.definition&&s.part);
}
export function compileEntry(word,senses=[],ipa=[],curated){
 const original=curated?.meaning?{part:'',definition:curated.meaning,example:curated.example||'',source:'Munnicato'}:null;
 const all=senses.map(s=>({...s,source:'Wordset'}));
 // Choose a definition with its own example, not an unrelated example from another sense.
 const preferred=all.find(s=>s.example)||all[0];
 const selected=original||preferred;
 const list=[selected,...all.filter(s=>s!==selected&&s.definition!==selected?.definition)].filter(Boolean).slice(0,4);
 return {senses:list,phonetics:ipa.map(text=>({text,accent:'US',audio:null,source:'ipa-dict'})),meaning:selected?.definition||'',example:selected?.example||'',prompt:curated?.prompt||'Say a sentence using "'+word+'" in the meaning above, then explain it in your own words.'};
}
export function coverage(entries){
 const rows=Object.entries(entries);
 const hasMeaning=x=>Boolean(x.meaning);
 const hasIpa=x=>x.phonetics.some(p=>p.text);
 const hasExample=x=>Boolean(x.example);
 const complete=x=>hasMeaning(x)&&hasIpa(x);
 return {total:rows.length,meaning:rows.filter(([,x])=>hasMeaning(x)).length,ipa:rows.filter(([,x])=>hasIpa(x)).length,meaningAndIpa:rows.filter(([,x])=>complete(x)).length,dailyReady:rows.filter(([,x])=>complete(x)&&hasExample(x)&&x.prompt).length,missingMeaning:rows.filter(([,x])=>!hasMeaning(x)).map(([w])=>w),missingIpa:rows.filter(([,x])=>!hasIpa(x)).map(([w])=>w),missingExample:rows.filter(([,x])=>!hasExample(x)).map(([w])=>w)};
}
