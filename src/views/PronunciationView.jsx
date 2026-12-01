import {AnimatedNavGroup} from '../components/motion/PremiumMotion.jsx';
import {WorkspacePageHeader,WorkspaceCount} from '../components/workspace/WorkspaceLayout.jsx';
import '../styles/pronunciation-studio.css';
import {pronunciationRoute} from '../config/workspaceSubroutes.js';
import React,{useEffect,useState,lazy,Suspense} from 'react';
import {AnimatedSegmentedControl} from '../components/motion/PremiumMotion.jsx';
import ProductLoader from '../components/ui/ProductLoader.jsx';
const SpeechTraining=lazy(()=>import('../features/pronunciation/SpeechTraining.jsx'));
import {AudioLines,BookOpen,Camera,ChevronDown,ChevronUp,Mic2} from 'lucide-react';
import {SOUND_LESSONS} from '../config/pronunciation.js';
import SoundIndex from '../features/pronunciation/SoundIndex.jsx';
import SoundLesson from '../features/pronunciation/SoundLesson.jsx';
import PracticeMirror from '../features/pronunciation/PracticeMirror.jsx';
import PracticeSession from '../features/pronunciation/PracticeSession.jsx';
import usePracticeCapture from '../features/pronunciation/usePracticeCapture.js';
import useSampleVoice from '../features/pronunciation/useSampleVoice.js';
import usePronunciationProgress from '../features/pronunciation/usePronunciationProgress.js';
import PageHint from '../components/ui/PageHint.jsx';
import TemporaryNotice from '../components/ui/TemporaryNotice.jsx';
function PronunciationWorkspace({userId,connected,onPracticeMedia,routeSelection,onRouteChange}){
 const [selected,setSelected]=useState(SOUND_LESSONS[0].id);
 const [localTab,setTab]=useState('learn');
 const [localWorkspace,setWorkspace]=useState('sounds');
 const workspace=routeSelection?routeSelection.workspace||'sounds':localWorkspace,tab=routeSelection?routeSelection.tab||'learn':localTab;
 const [libraryOpen,setLibraryOpen]=useState(()=>typeof window==='undefined'||window.innerWidth>=1000);
 const {completed,complete}=usePronunciationProgress(userId);
 const capture=usePracticeCapture(),voice=useSampleVoice();
 const lesson=SOUND_LESSONS.find(item=>item.id===selected)||SOUND_LESSONS[0];
 useEffect(()=>{voice.stop();capture.stop();},[workspace,tab]);
 function changeTab(next){if(next===tab)return;voice.stop();if(next!=='mirror')capture.stop();if(onRouteChange)onRouteChange(pronunciationRoute('sounds',next));else setTab(next);}
 function select(id){voice.stop();capture.stop();setSelected(id);changeTab('learn');if(window.innerWidth<1000)setLibraryOpen(false);}
 return <section className="pron-studio pron-clear mt-5" aria-label="Pronunciation Studio">
  <WorkspacePageHeader className="pron-header" title={workspace==='training'?'Speech Training Lab':'Pronunciation Studio'} description={workspace==='training'?'Build clarity, rhythm and articulation through guided speech drills.':'Speak clearly with guided mouth movements and comfortable vocal projection.'} actions={<>{workspace==='sounds'&&<WorkspaceCount label="sounds practiced" value={completed.length+" / "+SOUND_LESSONS.length}/>}<TemporaryNotice id="pronunciation-safety" title="Practice note">Speak at a comfortable volume; never force your voice. Exercises are not a diagnostic or verified pronunciation score.</TemporaryNotice></>}/>
  <AnimatedSegmentedControl ariaLabel="Pronunciation training area" value={workspace} onChange={next=>{voice.stop();capture.stop();if(onRouteChange)onRouteChange(pronunciationRoute(next));else setWorkspace(next);}} items={[{value:'sounds',label:'Sound Academy',icon:BookOpen},{value:'training',label:'Speech Training Lab',icon:AudioLines}]}/>
  {workspace==='sounds'?<><PageHint id="pronunciation" title="How to use Pronunciation Studio" steps={['Choose a sound and listen to its examples','Copy the mouth position and repeat the practice sentence','Complete the five-minute mouth gym; use the mirror if helpful']}/>
  <div className="pron-clear-grid">
   <aside className="pron-clear-library"><button type="button" className="pron-library-toggle" aria-expanded={libraryOpen} onClick={()=>setLibraryOpen(v=>!v)}><BookOpen size={18}/><span><strong>Choose a sound</strong><small>/{lesson.ipa}/ · {lesson.name}</small></span>{libraryOpen?<ChevronUp size={17}/>:<ChevronDown size={17}/>}</button>{libraryOpen&&<SoundIndex selected={selected} completed={completed} onSelect={select}/>}</aside>
   <div className="pron-clear-main">
    <AnimatedNavGroup role="group" selectionMode="pressed" rounded={false} className="pron-clear-tabs muni-workspace-tabs" ariaLabel="Pronunciation workspace" items={[{value:"learn",label:"Learn sound",icon:BookOpen},{value:"practice",label:"Mouth gym",icon:Mic2},{value:"mirror",label:"Mirror & mic",icon:Camera}]} value={tab} onChange={changeTab}/>
    {tab==='learn'&&<><SoundLesson lesson={lesson} voice={voice}/><div className="pron-next"><span>Ready to put this sound into practice?</span><button className="btn btn-primary" onClick={()=>changeTab('practice')}>Start mouth gym</button></div></>}
    <div hidden={tab!=='practice'}><PracticeSession active={tab==='practice'} key={lesson.id} lesson={lesson} voice={voice} onComplete={complete} onPracticeMedia={onPracticeMedia} onBeforeRecord={()=>{capture.stop();voice.stop();}}/><div className="pron-next"><span>Optional: check your mouth movement locally.</span><button className="btn btn-outline" onClick={()=>changeTab('mirror')}>Open mirror &amp; mic</button></div></div>
    {tab==='mirror'&&<><PracticeMirror capture={capture}/><div className="pron-next"><span>Mirror and microphone meter are optional and private.</span><button className="btn btn-primary" onClick={()=>changeTab('practice')}>Back to mouth gym</button></div></>}
   </div>
  </div>
  </>:<Suspense fallback={<ProductLoader variant="inline" label="Preparing speech training"/>}><SpeechTraining routeSelection={routeSelection} onRouteChange={onRouteChange} connected={connected} onPracticeMedia={onPracticeMedia}/></Suspense>}
 </section>;
}
export default function PronunciationView(props){return <PronunciationWorkspace key={props.userId} {...props}/>;}
