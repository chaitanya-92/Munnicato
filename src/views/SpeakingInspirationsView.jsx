import React,{useEffect,useMemo,useState} from 'react';
import {ArrowRight,Check,ExternalLink,Mic,Video,Star,BookOpen} from 'lucide-react';
import {Panel} from '../components/ui/Panel.jsx';
import {ScrollSelectionList,ScrollSelectionRow} from '../components/motion/ScrollSelectionList.jsx';
import {WorkspacePage,WorkspacePageHeader} from '../components/workspace/WorkspaceLayout.jsx';
import {AnimatedSegmentedControl} from '../components/motion/PremiumMotion.jsx';
import SelectControl from '../components/ui/SelectControl.jsx';
import SearchField from '../components/ui/SearchField.jsx';
import PageHint from '../components/ui/PageHint.jsx';
import {SPEAKING_INSPIRATIONS,readInspiration,saveInspiration,inspirationExercise} from '../config/speakingInspirations.js';
import {journeyRequest} from '../features/journey/JourneyControls.jsx';
import {StyleSettings,ShadowPractice,StyleProgress} from '../features/inspirations/StylePlan.jsx';
import '../styles/speaking-inspirations.css';
const skills=['All',...new Set(SPEAKING_INSPIRATIONS.map(p=>p.skill))];
export default function SpeakingInspirationsView({userId,connected,onPracticeMedia,navigate}){
 const [plan,setPlan]=useState(null),[loading,setLoading]=useState(Boolean(connected)),[saving,setSaving]=useState(false),[error,setError]=useState(''),[tab,setTab]=useState('discover');
 const [favorite,setFavorite]=useState(()=>readInspiration(userId)?.id||null);
 const [selected,setSelected]=useState(()=>favorite||SPEAKING_INSPIRATIONS[0].id);
 const [region,setRegion]=useState('All'),[skill,setSkill]=useState('All'),[query,setQuery]=useState(''),[notice,setNotice]=useState('');
 const filtered=useMemo(()=>SPEAKING_INSPIRATIONS.filter(p=>(region==='All'||p.region===region)&&(skill==='All'||p.skill===skill)&&(p.name+' '+p.skill).toLowerCase().includes(query.trim().toLowerCase())),[region,skill,query]);
 const person=filtered.find(p=>p.id===selected)||filtered[0];
 useEffect(()=>{let live=true;if(!connected){setLoading(false);return;}setLoading(true);setError('');journeyRequest('/style','GET').then(r=>{if(!live)return;setPlan(r.style);if(r.configured){const id=r.style?.primary||null;setFavorite(id);saveInspiration(userId,id);if(id)setSelected(id);}else{const local=readInspiration(userId);if(local){setSelected(local.id);setTab('style');setNotice('Your previous browser selection is ready. Apply it to save an account-wide training plan.');}}}).catch(e=>{if(live)setError(e.message);}).finally(()=>{if(live)setLoading(false);});return()=>{live=false;};},[connected,userId]);
 async function persist(style){setSaving(true);setError('');setNotice('');try{const r=await journeyRequest('/style','PUT',{style});setPlan(r.style);setFavorite(r.style?.primary||null);saveInspiration(userId,r.style?.primary||null);setNotice(r.style?'Personalization saved. Future training days will adapt; today and past progress remain unchanged.':'Personalization removed. Future days return to the core curriculum.');}catch(e){setError(e.message);}finally{setSaving(false);}}
 return <WorkspacePage family="library" className="inspiration-page">
 <WorkspacePageHeader title="Speaking Inspirations" description="Choose your influences, personalize future practice and develop your own voice."/>
 <PageHint id="inspirations" title="Learn from a speaker" steps={['Pick a speaker and choose Personalize my training','Select your communication goals and apply the account-wide plan','Future training days adapt; use Shadowing Studio to practise immediately']}/>
 {error&&<p role="alert" className="inspiration-note">{error}</p>}
 {notice&&<p role="status" className="inspiration-note">{notice}</p>}
 <div className="inspiration-tabs"><AnimatedSegmentedControl ariaLabel="Speaking style sections" value={tab} onChange={v=>{if(!saving)setTab(v);}} items={[{value:'discover',label:'Discover speakers'},{value:'style',label:'My speaking style'},{value:'shadow',label:'Shadowing Studio'},{value:'masterclass',label:'Style masterclass'},{value:'progress',label:'Style progress'}]}/>{plan&&<span className="inspiration-note">Active plan · {SPEAKING_INSPIRATIONS.find(p=>p.id===plan.primary)?.name}</span>}</div>
 {tab==='progress'?<Panel className="inspiration-detail style-progress"><StyleProgress connected={connected}/></Panel>:<>
 <div className="inspiration-controls"><AnimatedSegmentedControl ariaLabel="Speaker region" value={region} onChange={setRegion} items={['All','Global','India'].map(value=>({value,label:value==='All'?'All speakers':value}))}/><SearchField label="Search speakers" placeholder="Find a speaker" value={query} onChange={setQuery}/><SelectControl label="Communication skill" value={skill} onChange={setSkill} options={skills.map(value=>({value,label:value==='All'?'All skills':value}))}/></div>
 <div className="inspiration-layout">
 <ScrollSelectionList as="aside" className="muni-panel inspiration-index" aria-label="Speaker library"><h2>Speaker library <span>{filtered.length}</span></h2>{filtered.map(p=><ScrollSelectionRow key={p.id} selected={person?.id===p.id} className="inspiration-person" aria-pressed={person?.id===p.id} disabled={saving} onClick={()=>setSelected(p.id)}><span className="inspiration-initials" aria-hidden="true">{p.name.split(' ').slice(0,2).map(n=>n[0]).join('')}</span><span><strong>{p.name}</strong><small>{p.skill} · {p.region}</small></span>{favorite===p.id?<Star size={15} fill="currentColor"/>:<ArrowRight size={15}/>}</ScrollSelectionRow>)}{!filtered.length&&<p>No matching speakers. Try another search or filter.</p>}</ScrollSelectionList>
 {person&&<Panel as="section" className="inspiration-detail" key={person.id}>
 <div className="inspiration-heading"><div><span className="muni-page-kicker">{person.skill} · {person.region}</span><h2>{person.name}</h2></div><button className="btn btn-outline btn-sm" onClick={()=>setTab('style')}>{favorite===person.id&&plan?<Check size={15}/>:<Star size={15}/>} {favorite===person.id&&plan?'Manage my style':'Personalize my training'}</button></div>
 {tab==='style'?<StyleSettings key={person.id+':'+(plan?.primary===person.id?JSON.stringify(plan):'new')} person={person} plan={plan} onSave={persist} onRemove={()=>persist(null)} saving={saving} disabled={!connected||loading||saving}/>:tab==='shadow'?<ShadowPractice person={person} plan={plan} onPracticeMedia={onPracticeMedia}/>:<>
 <section><h3>01 · Observe</h3><p>{person.observe}</p><a className="btn btn-outline btn-sm" href={person.url} target="_blank" rel="noopener noreferrer"><BookOpen size={15}/> {person.title}<ExternalLink size={14}/></a></section>
 <section><h3>02 · Practise for five minutes</h3><p>{person.exercise}</p><div className="muni-workspace-toolbar"><button className="btn btn-primary" onClick={()=>onPracticeMedia(inspirationExercise(person),'video')}><Video size={16}/> Record video</button><button className="btn btn-outline" onClick={()=>onPracticeMedia(inspirationExercise(person),'audio')}><Mic size={16}/> Record audio</button></div></section>
 <section><h3>03 · Review and improve</h3><p>{person.review}</p><button className="btn btn-outline btn-sm" onClick={()=>navigate('recordings')}>Review saved videos <ArrowRight size={15}/></button> <button className="btn btn-outline btn-sm" onClick={()=>navigate('audio-recordings')}>Review saved audio <ArrowRight size={15}/></button></section>
 {tab==='masterclass'&&<section><h3>04 · Transfer to a new situation</h3><p>Describe a different everyday experience. Apply the same technique without repeating the reference wording. Compare your first and second attempts.</p><button className="btn btn-outline btn-sm" onClick={()=>setTab('shadow')}>Open shadowing practice</button></section>}</>}
 <p className="inspiration-note">Independent study guide. These are original exercises, not an endorsed course or a promise of matching another person's voice. Reference media opens on its original host.</p>
 </Panel>}
 </div></>}
 </WorkspacePage>;
}
