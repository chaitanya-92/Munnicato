import {GROWTH_SOURCES} from '../config/growthJournal.js';
import React,{useState} from 'react';
import {ExternalLink,BookOpen} from 'lucide-react';
import {ScrollSelectionList,ScrollSelectionRow} from '../components/motion/ScrollSelectionList.jsx';
import {WorkspacePage,WorkspacePageHeader} from '../components/workspace/WorkspaceLayout.jsx';
import {Panel} from '../components/ui/Panel.jsx';
import {PRONUNCIATION_SOURCES} from '../config/pronunciation.js';
import {SPEAKING_INSPIRATIONS} from '../config/speakingInspirations.js';
import '../styles/references.css';

const sections=[
 {title:'Vocabulary & dictionaries',description:'Headwords, definitions, written pronunciation and licensing.',items:[
 ['New General Service List — Charles Browne, Brent Culligan, Joseph Phillips','https://www.newgeneralservicelist.com/','Adapted headwords: trimmed, lowercased, deduplicated and filtered. CC BY-SA 4.0. Source order is not an independently verified frequency ranking.'],
 ['NGSL source mirror','https://github.com/smnji/grade-level-drift/blob/main/src/evaluators/wordlists/ngsl.txt','Original repository attribution and adaptation details are in the notices below.'],
 ['CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0/','License for applicable adapted vocabulary data, not unrelated application code.'],
 ['Wordset dictionary','https://github.com/wordset/wordset-dictionary/tree/4503bfafbe4556361a296b9d368c18168dfb56c3','CC BY-SA 4.0 and Princeton WordNet notice.'],
 ['IPA Dictionary','https://github.com/open-dict-data/ipa-dict/tree/972cd67dd5f96bc5660e28070cde26e3928abcd7','MIT and upstream CMUdict notice.'],
 ['Cambridge Dictionary — Phonetics','https://dictionary.cambridge.org/help/phonetics.html','Reference for IPA symbols and primary/secondary stress. Munnicato derives its own approximate sounds-like spelling from dictionary IPA.'],
 ['Free Dictionary API','https://dictionaryapi.dev/','Fallback for words not found in the bundled Quick Dictionary; availability and pronunciation vary by word.'],
 ['Wiktionary copyright and attribution','https://en.wiktionary.org/wiki/Wiktionary:Copyrights','Individual entries and audio may carry their own attribution and license.'],
 ['Complete vocabulary license notices','/vocabulary-licenses.txt','Full notices for distributed vocabulary data.'],
 ['Dictionary coverage','/vocabulary-coverage.json','Coverage and completeness of the generated vocabulary dataset.']]},
 {title:'Communication & learning methodology',description:'Research and educational references informing the training design.',items:[
 ['Communication Mirror','https://www.youtube.com/watch?v=mXPIJosPsVU','Recording and self-review method.'],
 ['Speaking repetition','https://doi.org/10.1111/j.1467-9922.2010.00620.x','Research reference used in learning journey.'],
 ['Dunlosky et al. — Effective learning techniques','https://doi.org/10.1177/1529100612453266','Research review supporting practice testing and distributed practice.'],
 ['Distributed practice and second-language fluency','https://www.cambridge.org/core/journals/studies-in-second-language-acquisition/article/effects-of-distributed-practice-on-second-language-fluency-development/4F6787916C198376CAD222934D3B37E4','Speaking task repetition research; optimal spacing and transfer depend on context.'],
 ['CEFR framework','https://www.coe.int/en/web/common-european-framework-reference-languages','Reference framework; Munnicato placement bands are provisional, not certified CEFR levels.']]},
 {title:'Questions & expressions',description:'Topic and discourse-marker references; exercises and usage examples are original editorial material.',items:[
 ['ESL Conversation Questions','https://www.eslconversationquestions.com/','Question topic design.'],
 ['ESL Conversation Topics','https://eslconversationtopics.com/','Everyday conversation topics.'],
 ['British Council — Discourse markers','https://www.teachingenglish.org.uk/professional-development/teachers/teaching-knowledge-database/d-h/discourse-markers','Speaking functions and discourse markers.'],
 ['British Council — Grammar lessons','https://learnenglish.britishcouncil.org/free-resources/grammar','Reference for progressive foundation to advanced grammar instruction.'],
 ['XLRI — XAT question papers','https://xlri.ac.in/academic-programmes/xat-question-papers','Official papers for external exam practice; academy questions are original.'],
 ['Cambridge Grammar — Discourse markers','https://dictionary.cambridge.org/uk/grammar/british-grammar/discourse-markers-so-right-okay','Reference concepts for sentence starters and connectors.']]},
 {title:'Telephonic conversations',description:'Telephone interaction techniques informing original Munnicato lessons. The examples are independently written, not copied from these sources.',items:[
 ['Oxford University Press — Five tips for improving your telephone English','https://learningenglishwithoxford.oup.com/2021/07/19/5-tips-telephone-english/','Clear openings, clarification and preparation.'],
 ['British Council — Leaving a message','https://learnenglish.britishcouncil.org/free-resources/listening/a2/leaving-message','Listening for key details and taking messages.'],
 ['British Council — Requests, offers and invitations','https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/requests-offers-invitations','Polite requests and register.'],
 ['Council of Europe — CEFR Companion Volume','https://book.coe.int/en/education-and-modern-languages/8150-common-european-framework-of-reference-for-languages-learning-teaching-assessment-companion-volume.html','Telecommunications descriptors inform progression; this is not a certified proficiency assessment.']]},
 {title:'Personal growth & reflective learning',description:'Evidence informing the Growth Journal. Original exercises and self-ratings are not validated personality or clinical assessments.',items:Object.values(GROWTH_SOURCES)},
 {title:'Pronunciation & voice',description:'Reference material for original articulation and voice exercises.',items:PRONUNCIATION_SOURCES.map(s=>[s.label,s.url,''])},
 {title:'Speaking inspirations',description:'Curated observation material. Speakers do not endorse Munnicato; practice prompts are original.',items:SPEAKING_INSPIRATIONS.map(s=>[s.name+' — '+s.title,s.url,s.skill])}
];
export default function ReferencesView(){
 const [category,setCategory]=useState(0);
 const selected=sections[category];
 return <WorkspacePage className="references-page" family="library">
 <WorkspacePageHeader title="References" description="Learning sources, research, credits and content licenses in one place."/>
 <div className="references-layout">
 <ScrollSelectionList className="muni-panel references-nav" as="nav" aria-label="Reference categories">{sections.map((s,i)=><ScrollSelectionRow key={s.title} selected={category===i} aria-pressed={category===i} onClick={()=>setCategory(i)}><BookOpen size={16}/><span>{s.title}</span><small>{s.items.length}</small></ScrollSelectionRow>)}</ScrollSelectionList>
 <Panel as="section" className="references-detail"><header key={category} className="studio-fade"><h2>{selected.title}</h2><p>{selected.description}</p></header><div key={category} className="references-list studio-fade">{selected.items.map(([label,url,note])=><article key={label}><a href={url} target="_blank" rel="noopener noreferrer">{label}<ExternalLink size={14}/></a>{note&&<p>{note}</p>}</article>)}</div></Panel>
 </div><p className="references-note">Original exercises are educational material, not validated fluency assessments or guaranteed outcomes. Browser speech is reference audio, not a verified pronunciation score.</p>
 </WorkspacePage>;
}
