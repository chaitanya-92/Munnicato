import React,{useMemo,useState} from 'react';
import {ArrowLeft,ArrowRight,BookOpen,Mic,Volume2} from 'lucide-react';
import {Panel} from '../../components/ui/Panel.jsx';
import SectionHeading from '../../components/ui/SectionHeading.jsx';
import SearchField from '../../components/ui/SearchField.jsx';
import SelectControl from '../../components/ui/SelectControl.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import InlineError from '../../components/ui/InlineError.jsx';
import {WORD_COMBINATIONS,COMBINATION_CATEGORIES,filterCombinations} from '../../config/wordCombinations.js';

const PAGE_SIZE=10;
export default function WordCombinations({voice,onPractice}){
 const [query,setQuery]=useState(''),[category,setCategory]=useState('all'),[page,setPage]=useState(0);
 const matches=useMemo(()=>filterCombinations(query,category),[query,category]);
 const pages=Math.max(1,Math.ceil(matches.length/PAGE_SIZE)),current=Math.min(page,pages-1);
 return <Panel as="section" className="combination-library" aria-label="Natural word combinations">
  <SectionHeading title="Natural word combinations" description="Learn words that naturally go together (collocations), plus useful conversation transitions. Practice the whole phrase instead of memorizing words in isolation."/>
  <div className="combination-tools"><SearchField label="Search word combinations" placeholder="Search phrases, meanings or examples" value={query} onChange={value=>{setQuery(value);setPage(0);}}/><SelectControl label="Word combination category" value={category} options={[{value:'all',label:'All categories'},...COMBINATION_CATEGORIES.map(value=>({value,label:value}))]} onChange={value=>{setCategory(value);setPage(0);}}/></div>
  <p className="vocab-clear-source">{matches.length} of {WORD_COMBINATIONS.length} phrases · {COMBINATION_CATEGORIES.length} categories</p>
  <InlineError message={voice.pronunciationError}/>
  {!voice.supported&&<p className="vocab-clear-source">Audio playback is unavailable in this browser.</p>}
  {!matches.length?<EmptyState icon={BookOpen} title="No matching combinations" description="Try another word or category."/>:matches.slice(current*PAGE_SIZE,(current+1)*PAGE_SIZE).map(item=><Panel as="article" key={item.id} className="combination-card">
   <div className="combination-card-heading"><div><small>{item.category}</small><h3>{item.phrase}</h3></div><button type="button" className="btn btn-outline btn-sm" disabled={!voice.supported} aria-label={'Listen to '+item.phrase} onClick={()=>voice.speak(item.phrase)}><Volume2 size={15}/> Listen</button></div>
   <p>{item.meaning}</p><div className="combination-example"><small>Use it in a sentence</small><p>{item.example}</p><button type="button" className="btn btn-ghost btn-sm" disabled={!voice.supported} onClick={()=>voice.speak(item.example)}><Volume2 size={15}/> Hear example</button></div>
   <button type="button" className="btn btn-outline btn-sm" onClick={()=>onPractice({mode:'free',label:'Word combination · '+item.phrase,prompt:'Say this example aloud: '+item.example+' Then use the expression "'+item.phrase+'" in three original sentences.'})}><Mic size={15}/> Practice speaking</button>
  </Panel>)}
  {pages>1&&<footer className="vocab-pagination"><button type="button" className="btn btn-outline btn-sm" disabled={current===0} onClick={()=>setPage(current-1)}><ArrowLeft size={15}/> Previous</button><span>Page {current+1} of {pages}</span><button type="button" className="btn btn-outline btn-sm" disabled={current+1>=pages} onClick={()=>setPage(current+1)}>Next <ArrowRight size={15}/></button></footer>}
  <p className="vocab-clear-source">Reference speech uses your selected browser voice. This optional phrase library does not count toward your daily single-word goal.</p>
 </Panel>;
}
