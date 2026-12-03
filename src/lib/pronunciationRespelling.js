// Approximate learner-friendly English respelling derived from the supplied IPA.
// This is not a phonetic standard, dictionary replacement or automatic scoring tool.
const vowels={
 'aɪ':'eye','ɑɪ':'eye','aʊ':'ow','ɑʊ':'ow','eɪ':'ay','ɛɪ':'ay','ɔɪ':'oy','oʊ':'oh','əʊ':'oh','ɪə':'eer','eə':'air','ɛə':'air','ʊə':'oor',
 'ɝ':'ur','ɚ':'er','ɜ':'ur','ɐ':'uh','ə':'uh','ʌ':'uh','æ':'a','ɑ':'ah','ɒ':'o','ɔ':'aw','ɛ':'eh','e':'eh','ɪ':'ih','i':'ee','ʊ':'oo','u':'oo','o':'oh','a':'ah','ɨ':'ih'
};
const consonants={'tʃ':'ch','dʒ':'j','ʃ':'sh','ʒ':'zh','θ':'th','ð':'th','ŋ':'ng','ɡ':'g','g':'g','ɹ':'r','r':'r','ɾ':'d','ɫ':'l','j':'y','p':'p','b':'b','t':'t','d':'d','k':'k','f':'f','v':'v','s':'s','z':'z','h':'h','m':'m','n':'n','l':'l','w':'w','ʍ':'wh','n̩':'uhn','l̩':'uhl','m̩':'uhm'};
const nuclei=new Set([...Object.keys(vowels),'n̩','l̩','m̩']);
const symbols=[...new Set([...Object.keys(vowels),...Object.keys(consonants),'ˈ','ˌ','.',' ','-'])].sort((a,b)=>b.length-a.length);
const onsets=new Set(['pl','pr','bl','br','tr','dr','kl','kr','gl','gr','fl','fr','θr','ʃr','sl','sm','sn','sp','st','sk','sw','tw','dw','kw','gw','spl','spr','str','skr','skw','pj','bj','tj','dj','kj','gj','fj','vj','mj','nj','hj','lj']);
const short=new Set(['æ','ɛ','e','ɪ','ʊ','ʌ','ɒ']);
const normalize=ipa=>typeof ipa==='string'?ipa.trim().replace(/^\[|\]$/g,'').replace(/^\/|\/$/g,'').normalize('NFC').replace(/t͡ʃ/g,'tʃ').replace(/d͡ʒ/g,'dʒ').replace(/ɹ/g,'r').replace(/ɡ/g,'g').replace(/ː|ˑ/g,'').replace(/\s+/g,' '):'';
function tokenize(input){
 const tokens=[];let i=0;
 while(i<input.length){const symbol=symbols.find(s=>input.startsWith(s,i));if(!symbol)return null;tokens.push(symbol);i+=symbol.length;}
 return tokens;
}
function onsetLength(cluster,prev,stress){
 // Prefer legal English onsets; keep a single consonant with a stressed short
 // vowel before an unstressed vowel (e.g. REL-uh-vuhnt).
 if(!cluster.length)return 0;
 if(cluster.length===1)return cluster[0]==='ŋ'||nuclei.has(cluster[0])||(stress===1&&short.has(prev))?0:1;
 for(let size=Math.min(3,cluster.length);size>=2;size--)if(onsets.has(cluster.slice(-size).join('')))return size;
 return cluster.at(-1)==='ŋ'?0:1;
}
function render(tokens){
 let value='';
 for(let i=0;i<tokens.length;i++){
  const t=tokens[i],next=tokens[i+1];
  if(next==='r'&&['ə','ɜ','ʌ','ɛ','e','ɪ','ʊ','ɔ','ɑ','ɒ'].includes(t)){
   value+=({'ə':'er','ɜ':'ur','ʌ':'ur','ɛ':'air','e':'air','ɪ':'eer','ʊ':'oor','ɔ':'or','ɑ':'ar','ɒ':'or'})[t];i++;continue;
  }
  let part=vowels[t]??consonants[t];
  if(t==='aɪ'||t==='ɑɪ')part=value||next&& !nuclei.has(next)?'y':'eye';
  if(t==='ɪ'&&i===tokens.length-1)part='ee';
  value+=part;
 }
 return value;
}
function splitGroup(tokens,stress){
 const indexes=tokens.flatMap((t,i)=>nuclei.has(t)?[i]:[]);
 if(!indexes.length)return null;
 let start=0;const out=[];
 for(let i=0;i<indexes.length;i++){
  const v=indexes[i],next=indexes[i+1];
  let end=tokens.length;
  if(next!==undefined){const cluster=tokens.slice(v+1,next);end=next-onsetLength(cluster,tokens[v],i===0?stress:0);}
  const segment=tokens.slice(start,end);if(!segment.length)return null;
  const text=render(segment);if(!text)return null;
  out.push({text,stress:i===0?stress:0});start=end;
 }
 return out;
}
// Exact-source overrides for common words whose written syllable grouping is
// more useful than an automatically inferred boundary. Never override an unrelated IPA variant.
const editorial={
 'kəmˈpelɪŋ':['kuhm','PEL','ing'],
 'kəmˈpɛlɪŋ':['kuhm','PEL','ing'],
 'əˈdæpt':['uh','DAPT'],
 'rɪˈflekt':['rih','FLEKT'],
 'rɪˈflɛkt':['rih','FLEKT'],
 'ˈreləvənt':['REL','uh','vuhnt'],
 'ˈrɛləvənt':['REL','uh','vuhnt'],
 'spəˈsɪfɪk':['spuh','SIF','ik'],
 'spɪˈsɪfɪk':['spih','SIF','ik'],
 'səˈsɪfɪk':['suh','SIF','ik']
};
export function pronunciationGuide(ipa){
 const clean=normalize(ipa);if(!clean||clean.length>100)return null;
 if(Object.hasOwn(editorial,clean))return editorial[clean].map(text=>({text:text.toLowerCase(),stress:text===text.toUpperCase()?1:0}));
 const tokens=tokenize(clean);if(!tokens)return null;
 const result=[];let group=[],stress=0;
 const flush=()=>{if(!group.length)return true;const parts=splitGroup(group,stress);if(!parts)return false;result.push(...parts);group=[];stress=0;return true;};
 for(const token of tokens){if(['ˈ','ˌ','.',' ','-'].includes(token)){if(!flush())return null;stress=token==='ˈ'?1:token==='ˌ'?2:0;}else group.push(token);}
 if(!flush()||!result.length)return null;
 if(result.length===1&&!result[0].stress)result[0].stress=1;
 return result;
}
export function respelling(ipa){const parts=pronunciationGuide(ipa);return parts?parts.map(p=>p.stress===1?p.text.toUpperCase():p.text).join(' · '):null;}
