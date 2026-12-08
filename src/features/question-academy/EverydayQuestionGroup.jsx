import FavouriteButton,{FavouriteHeading} from '../../components/ui/FavouriteButton.jsx';
import React from 'react';
import { Mic2 } from 'lucide-react';
export default function EverydayQuestionGroup({group,practice}) {
 return <section className="everyday-group"><div className="everyday-group-title"><h3>{group.title}</h3><p>{group.description}</p></div><ol>{group.questions.map((question,index)=><li key={question}><span className="everyday-number">{String(index+1).padStart(2,'0')}</span><span>{question}</span><FavouriteButton kind="question" item={{text:question,context:group.title}} compact/><button type="button" className="btn btn-ghost btn-xs" aria-label={'Practise: '+question} onClick={()=>practice(question,group.title)}><Mic2 size={15}/><span>Practise</span></button></li>)}</ol></section>;
}
