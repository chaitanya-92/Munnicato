// Original communication-specific definitions for common terms. The compiled
// dictionary provides wider coverage without any third-party runtime request.
const original={
 inspiration:{part:'noun',definition:'Someone or something that encourages you to do or create something.',example:'Her confidence was an inspiration to me.',ipa:'/ˌɪnspəˈreɪʃən/'},
 emphasis:{part:'noun',definition:'Special importance or attention given to something.',example:'Place emphasis on the most important word in the sentence.',ipa:'/ˈɛmfəsɪs/'},
 articulation:{part:'noun',definition:'The act of producing speech sounds clearly or expressing an idea clearly.',example:'Clear articulation helps listeners understand you.',ipa:'/ɑrˌtɪkjəˈleɪʃən/'},
 listening:{part:'noun',definition:'Paying attention to sounds or to what someone is saying.',example:'Active listening helps us understand other people.',ipa:'/ˈlɪsənɪŋ/'}
};
export function localWordLookup(word,entries={}){
 const own=Object.hasOwn(original,word)?original[word]:null;
 const entry=Object.hasOwn(entries,word)?entries[word]:null;
 const senses=[...(own?[{part:own.part,definition:own.definition,example:own.example}]:[]),...(Array.isArray(entry?.senses)?entry.senses:[])].filter(s=>typeof s?.definition==='string'&&s.definition.trim());
 if(!senses.length&&entry?.meaning)senses.push({part:'',definition:entry.meaning,example:entry.example||''});
 if(!senses.length)return null;
 const phonetics=entry?.phonetics?.filter(p=>p?.text)||[];
 return {source:entry?.meaning||entry?.senses?.length?'bundled':'editorial',senses:senses.filter((s,i,a)=>a.findIndex(x=>x.definition===s.definition)===i).slice(0,5),phonetics:phonetics.length?phonetics:own?[{text:own.ipa,accent:'US'}]:[],license:null};
}
