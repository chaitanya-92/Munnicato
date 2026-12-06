import React from 'react';
import {Volume2} from 'lucide-react';
import {contextualExamples} from '../../config/contextExamples.js';
import '../../styles/context-examples.css';
// Resolve by stable headword/phrase, including old persisted lesson snapshots.
// Uncurated dictionary entries retain their existing source example.
export default function ContextExamples({item,kind,renderAudio,onSpeak,disabled=false}){
 const examples=contextualExamples(item,kind);
 const rows=examples.length?examples:item?.example?[{context:'Reference example',sentence:item.example}]:[];
 if(!rows.length)return null;
 return <section className="muni-context-examples" aria-label="Real-life sentence examples">
  <div className="muni-context-heading"><h3>{examples.length?'Real-life sentence examples':'Reference example'}</h3><span>{rows.length} {rows.length===1?'sentence':'sentences'}</span></div>
  <ol className="muni-context-list">{rows.map(({context,sentence},i)=><li className="muni-context-row" key={context}><div className="muni-context-copy"><span className="muni-context-label">{String(i+1).padStart(2,'0')} · {context}</span><p>{sentence}</p></div>{renderAudio?renderAudio(sentence,i):<button type="button" className="btn btn-outline btn-sm muni-context-audio" aria-label={'Listen to '+context.toLowerCase()+' example'} disabled={disabled||!onSpeak} onClick={()=>onSpeak(sentence)}><Volume2 size={15}/></button>}</li>)}</ol>
 </section>;
}
