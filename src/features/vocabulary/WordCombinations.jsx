import FavouriteButton,{FavouriteHeading} from '../../components/ui/FavouriteButton.jsx';
import React,{useMemo,useState} from 'react';
import {ArrowLeft,ArrowRight,BookOpen,Mic,Volume2} from 'lucide-react';
import {Panel} from '../../components/ui/Panel.jsx';
import LessonBrowser from '../../components/workspace/LessonBrowser.jsx';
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
  <div className="combination-tools"><SearchField label="Search word combinations" placeholder="Search phrases, meanings or examples" value={query} onChange={value=>{setQuery(value);setPage(0);}}/><SelectControl label="Word combination category" value={category} options={[{value:'all',label:'All categories'},...COMBINATION_CATEGORIES.map(value=>({value,label:value}))]} onChange={value=>{setCategory(value);setPage(0);}}/></div>
  <p className="vocab-clear-source">{matches.length} of {WORD_COMBINATIONS.length} phrases · {COMBINATION_CATEGORIES.length} categories · Practice the whole expression in context.</p>
  <InlineError message={voice.pronunciationError}/>
  {!voice.supported&&<p className="vocab-clear-source">Audio playback is unavailable in this browser.</p>}
  {!matches.length?<EmptyState icon={BookOpen} title="No matching combinations" description="Try another word or category."/>:<LessonBrowser key={current+":"+category+":"+query} items={matches.slice(current*PAGE_SIZE,(current+1)*PAGE_SIZE)} start={current*PAGE_SIZE} label="Word combinations" getLabel={item=>item.phrase} getMeta={item=>item.category} pagination={pages>1?<><button type="button" className="btn btn-ghost btn-sm" disabled={current===0} onClick={()=>setPage(current-1)} aria-label="Previous page"><ArrowLeft size={15}/></button><span>{current+1} / {pages}</span><button type="button" className="btn btn-ghost btn-sm" disabled={current+1>=pages} onClick={()=>setPage(current+1)} aria-label="Next page"><ArrowRight size={15}/></button></>:null} renderLesson={item=><Panel as="article" key={item.id} className="combination-card">
   <div className="combination-card-heading"><div><small>{item.category}</small><FavouriteHeading kind="expression" item={item} title={item.phrase} as="h3"/></div><button type="button" className="btn btn-outline btn-sm" disabled={!voice.supported} aria-label={'Listen to '+item.phrase} onClick={()=>voice.speak(item.phrase)}><Volume2 size={15}/> Listen</button></div>
   <p>{item.meaning}</p><div className="combination-example"><small>Use it in a sentence</small><p>{item.example}</p><button type="button" className="btn btn-ghost btn-sm" disabled={!voice.supported} onClick={()=>voice.speak(item.example)}><Volume2 size={15}/> Hear example</button></div>
   <button type="button" className="btn btn-outline btn-sm" onClick={()=>onPractice({mode:'free',label:'Word combination · '+item.phrase,prompt:'Say this example aloud: '+item.example+' Then use the expression "'+item.phrase+'" in three original sentences.'})}><Mic size={15}/> Practice speaking</button>
  </Panel>}/>}
 </Panel>;
}
