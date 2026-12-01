import {JOURNEY_WORDS} from '../data/communicationCurriculum.js';
import {CONVERSATION_EXPRESSIONS} from '../data/conversationToolkit.js';
import {QUESTION_SKILLS} from './dailyLearning.js';
// Original editorial examples; proficiency bands are provisional, not certified CEFR ratings.
const rows=(band,text)=>text.trim().split('\n').map(line=>{const [word,ipa,meaning,example]=line.split('|');return {word,ipa,meaning,example,band};});
const extra=[
...rows(0,`
notice|ˈnoʊtɪs|Become aware of something|I noticed a mistake in my answer.
share|ʃer|Give or tell something to another person|Can you share your idea?
invite|ɪnˈvaɪt|Ask someone to join|I will invite my friend to lunch.
answer|ˈænsər|Reply to a question|Please answer in a complete sentence.
decide|dɪˈsaɪd|Make a choice|We need to decide before Friday.
describe|dɪˈskraɪb|Say what something is like|Describe your favorite place.
suggest|səˈdʒest|Offer an idea|I suggest we take a break.
repeat|rɪˈpiːt|Say or do something again|Could you repeat the last word?
polite|pəˈlaɪt|Showing good manners|She gave a polite reply.
honest|ˈɑːnɪst|Truthful and sincere|Give me an honest answer.
patient|ˈpeɪʃənt|Able to wait calmly|Be patient while others speak.
compare|kəmˈper|Look at similarities and differences|Let us compare these plans.
clear|klɪr|Easy to understand|Your instructions were clear.
support|səˈpɔːrt|Help someone|My friends support my goals.
offer|ˈɔːfər|Say you are willing to give or do something|He offered to help me.
arrange|əˈreɪndʒ|Plan or organize|We arranged a meeting for Monday.
confirm|kənˈfɜːrm|Make sure something is definite|Please confirm the time.
available|əˈveɪləbəl|Free or ready to use|I am available this afternoon.
habit|ˈhæbɪt|Something done regularly|Reading aloud is a useful habit.
example|ɪɡˈzæmpəl|Something that shows an idea|Give an example of teamwork.
opinion|əˈpɪnjən|What someone thinks|I respect your opinion.
follow|ˈfɑːloʊ|Understand or go after something|I can follow your explanation.
change|tʃeɪndʒ|Make or become different|We can change the plan.
purpose|ˈpɜːrpəs|The reason for doing something|What is the purpose of this call?
effort|ˈefərt|Energy used to do something|Learning takes time and effort.
focus|ˈfoʊkəs|Give attention to one thing|Focus on the main point.
trust|trʌst|Believe someone is reliable|Good communication builds trust.
respect|rɪˈspekt|Treat someone with consideration|We respect different views.`),
...rows(1,`
adapt|əˈdæpt|Adjust to a new situation|Adapt your explanation to the audience.
reflect|rɪˈflekt|Think carefully about an experience|I reflect on feedback after each presentation.
relevant|ˈreləvənt|Connected to the matter being discussed|Ask a relevant follow-up question.
specific|spəˈsɪfɪk|Clearly identified rather than general|Give one specific example.
assertive|əˈsɜːrtɪv|Confidently expressing needs without aggression|An assertive reply can remain polite.
credible|ˈkredəbəl|Believable or trustworthy|Use credible evidence to support your point.
acknowledge|əkˈnɑːlɪdʒ|Recognize or accept something|Acknowledge the concern before responding.
interpret|ɪnˈtɜːrprət|Understand or explain the meaning|People may interpret the same message differently.
evaluate|ɪˈvæljueɪt|Judge quality using relevant criteria|Evaluate both options before deciding.
consistent|kənˈsɪstənt|Maintaining a similar standard over time|Consistent practice helps develop fluency.
compromise|ˈkɑːmprəmaɪz|Agreement involving concessions|They reached a compromise on the schedule.
collaborate|kəˈlæbəreɪt|Work together toward a goal|We collaborate on difficult assignments.
initiative|ɪˈnɪʃətɪv|Ability to act without being told|She took the initiative to organize the discussion.
objective|əbˈdʒektɪv|A goal or desired result|State your objective before giving details.
resourceful|rɪˈsɔːrsfəl|Skilled at finding practical solutions|He was resourceful when the plan failed.
considerate|kənˈsɪdərət|Thoughtful about other people|A considerate listener avoids interrupting.
distinguish|dɪˈstɪŋɡwɪʃ|Recognize a difference|Distinguish facts from personal opinions.
anticipate|ænˈtɪsəpeɪt|Expect or prepare for something|Anticipate questions from your audience.
summarize|ˈsʌməraɪz|State the main points briefly|Summarize the discussion in two sentences.
negotiate|nɪˈɡoʊʃieɪt|Discuss terms to reach agreement|We need to negotiate a realistic deadline.
facilitate|fəˈsɪləteɪt|Make an activity easier|Good questions facilitate discussion.
emphasize|ˈemfəsaɪz|Give special importance to something|Emphasize the benefit in your opening.
convincing|kənˈvɪnsɪŋ|Able to make someone believe something|Her example made the explanation convincing.
approach|əˈproʊtʃ|A way of dealing with a situation|Try a different approach to the problem.
feedback|ˈfiːdbæk|Information about performance|I asked for feedback on my delivery.
awareness|əˈwernəs|Understanding that something exists|Self-awareness helps us notice our habits.
precise|prɪˈsaɪs|Exact and clearly expressed|Use precise language when giving directions.
engaging|ɪnˈɡeɪdʒɪŋ|Interesting and able to hold attention|An engaging story has a clear purpose.`),
...rows(2,`
discern|dɪˈsɜːrn|Recognize a subtle distinction|Discern the difference between criticism and useful feedback.
concede|kənˈsiːd|Acknowledge a valid point, often reluctantly|I concede that the estimate is uncertain.
reconcile|ˈrekənsaɪl|Bring conflicting ideas into agreement|We must reconcile competing priorities.
cogent|ˈkoʊdʒənt|Clear, logical and convincing|She presented a cogent argument for change.
succinct|səkˈsɪŋkt|Expressed clearly in few words|Give a succinct explanation of the findings.
corroborate|kəˈrɑːbəreɪt|Confirm a claim with additional evidence|The survey results corroborate the interview findings.
delineate|dɪˈlɪnieɪt|Describe boundaries or distinctions precisely|Delineate each team's responsibilities.
extrapolate|ɪkˈstræpəleɪt|Infer beyond the available evidence|Do not extrapolate from one conversation.
qualify|ˈkwɑːləfaɪ|Limit or add conditions to a statement|Qualify your claim when evidence is incomplete.
ambiguous|æmˈbɪɡjuəs|Open to multiple interpretations|The ambiguous instruction caused confusion.
implicit|ɪmˈplɪsɪt|Suggested without being directly stated|An implicit assumption shaped the debate.
explicit|ɪkˈsplɪsɪt|Clearly stated rather than implied|Make your expectations explicit.
reciprocal|rɪˈsɪprəkəl|Mutual or two-way|Trust grows through reciprocal communication.
tenable|ˈtenəbəl|Able to be reasonably defended|That conclusion is tenable given the evidence.
salient|ˈseɪliənt|Especially important or noticeable|Highlight the most salient findings.
judicious|dʒuˈdɪʃəs|Showing careful judgment|Make judicious use of humor in a formal talk.
discourse|ˈdɪskɔːrs|Extended discussion or communication|Respectful discourse allows disagreement.
rationale|ˌræʃəˈnæl|Underlying reason for a decision|Explain the rationale behind your recommendation.
inference|ˈɪnfərəns|Conclusion drawn from evidence|Distinguish an inference from an observation.
contingency|kənˈtɪndʒənsi|Possible future event requiring preparation|Prepare a contingency plan for technical problems.
equivocal|ɪˈkwɪvəkəl|Unclear or open to different interpretations|The response was equivocal about the deadline.
pertinent|ˈpɜːrtɪnənt|Directly relevant to the issue|Ask a pertinent question before closing.
discrepancy|dɪˈskrepənsi|Difference between things that should agree|Clarify the discrepancy between the reports.
compelling|kəmˈpelɪŋ|Powerfully convincing or interesting|The speaker used a compelling example.
meticulous|məˈtɪkjələs|Extremely careful about details|Meticulous preparation reduced avoidable errors.
contextualize|kənˈtekstʃuəlaɪz|Place information in context|Contextualize the statistic before interpreting it.
artful|ˈɑːrtfəl|Skillful or clever in expression|Her artful transition connected the ideas.
discernible|dɪˈsɜːrnəbəl|Able to be noticed|There was a discernible improvement in clarity.`)
];
const ipa=['help:help','need:niːd','choose:tʃuːz','reason:ˈriːzən','improve:ɪmˈpruːv','explain:ɪkˈspleɪn','listen:ˈlɪsən','practice:ˈpræktɪs','remember:rɪˈmembər','comfortable:ˈkʌmfərtəbəl','agree:əˈɡriː','prepare:prɪˈper','clarify:ˈklærəfaɪ','concise:kənˈsaɪs','perspective:pərˈspektɪv','constructive:kənˈstrʌktɪv','coherent:koʊˈhɪrənt','empathy:ˈempəθi','resilient:rɪˈzɪliənt','prioritise:praɪˈɔːrətaɪz','transparent:trænsˈperənt','context:ˈkɑːntekst','insight:ˈɪnsaɪt','accountable:əˈkaʊntəbəl','substantiate:səbˈstænʃieɪt','nuance:ˈnuːɑːns','pragmatic:præɡˈmætɪk','synthesize:ˈsɪnθəsaɪz','trade-off:ˈtreɪd ɔːf','articulate:ɑːrˈtɪkjəleɪt','consensus:kənˈsensəs','persuasive:pərˈsweɪsɪv','elaborate:ɪˈlæbəreɪt','proactive:proʊˈæktɪv','intentional:ɪnˈtenʃənəl','mitigate:ˈmɪtəɡeɪt'].reduce((out,pair)=>{const [w,p]=pair.split(':');out[w]=p;return out;},{});
const dedupe=(items,key)=>[...new Map(items.map(x=>[key(x),x])).values()];
const normalize=text=>text.toLowerCase().replace(/[^a-z0-9 ]/g,'').trim();
const rotate=(items,day,count=10)=>Array.from({length:Math.min(count,items.length)},(_,i)=>items[((day-1)*count+i)%items.length]);
const wordBank=dedupe([...extra,...JOURNEY_WORDS.map(w=>({...w,ipa:ipa[w.word]}))],w=>w.band+':'+normalize(w.word));
const phraseBand=x=>['Idioms','Professional phrases','Storytelling phrases'].includes(x.section)?2:x.section==='Quick responses'&&x.text.length<=25||x.section==='Sentence starters'&&x.id.startsWith('p-')?0:1;
const phraseBank=dedupe(CONVERSATION_EXPRESSIONS.filter(x=>x.text&&x.meaning&&x.example&&x.context),x=>normalize(x.text));
const when=[
 'When an instruction, deadline or unfamiliar term is unclear.',
 'When meeting someone, learning their opinion or exploring a decision.',
 'When a person mentions a detail you want to understand better.',
 'When a recommendation or conclusion needs supporting reasons.',
 'Before committing to a plan with time, budget or other limitations.',
 'When a decision seems premature or several solutions are possible.',
 'When competing goals need to be ranked.',
 'When a plan depends on beliefs that have not been checked.',
 'After a presentation, interview or completed task; ask for one actionable change.',
 'After hearing instructions or a complex explanation; confirm your summary.',
 'When a discussion has overlooked a viewpoint or someone has not contributed.',
 'When ending a meeting or conversation that requires an action.'
];
const questions=QUESTION_SKILLS.map((q,i)=>({...q,id:'question-type-'+i,when:when[i]}));
export function dailyLessonSet(band,day,dictionaryWords=[]){
 // The editorial bank comes first; use complete dictionary lessons afterwards.
 // Keep curated examples when a dictionary headword overlaps.
 const seen=new Set(wordBank.map(w=>normalize(w.word)));
 const extended=dedupe([...wordBank,...dictionaryWords.filter(w=>!seen.has(normalize(w.word))&&w.meaning&&w.example&&w.ipa)],w=>w.band+':'+normalize(w.word));
 const words=rotate(extended.filter(x=>x.band===band),day);
 const expressions=rotate(phraseBank.filter(x=>phraseBand(x)===band),day);
 const questionTypes=Array.from({length:10},(_,i)=>questions[((day-1)*5+i)%questions.length]);
 return {words,expressions,questionTypes};
}
