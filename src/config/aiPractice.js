export const SCENARIOS = [
  { value: 'everyday', label: 'Everyday conversation', role: 'a friendly conversation partner', task: 'Have a natural conversation about everyday life. Ask relevant follow-up questions.' },
  { value: 'interview', label: 'Job interview', role: 'a realistic, supportive interviewer', task: 'Conduct a mock interview with behavioral and role-appropriate questions. Ask follow-ups about my examples.' },
  { value: 'professional', label: 'Workplace communication', role: 'a colleague and communication coach', task: 'Role-play meetings, explaining ideas, giving updates and handling disagreements professionally.' },
  { value: 'story', label: 'Storytelling', role: 'an attentive listener and storytelling coach', task: 'Invite me to tell a story, then ask about details, structure and the main takeaway.' },
  { value: 'presentation', label: 'Public speaking', role: 'a supportive audience member and presentation coach', task: 'Ask me to explain a topic clearly, then ask realistic audience questions.' },
  { value: 'english', label: 'Spoken English', role: 'a patient spoken-language teacher', task: 'Use realistic conversational situations and help me express myself naturally without interrupting every sentence.' },
  { value: 'custom', label: 'Custom situation', role: 'a communication partner and teacher', task: 'Role-play the situation I describe, using realistic questions and responses.' },
];
export const LEVELS = [{value:'beginner',label:'Beginner'},{value:'intermediate',label:'Intermediate'},{value:'advanced',label:'Advanced'}];
export const FOCUSES = [
  {value:'fluency',label:'Fluency and fewer fillers'},
  {value:'clarity',label:'Clear, structured answers'},
  {value:'grammar',label:'Grammar and vocabulary'},
  {value:'confidence',label:'Conversation and confidence-building'},
  {value:'all',label:'Balanced communication practice'},
];
export const DURATIONS = [5,10,15,20].map(n=>({value:String(n),label:n+' minutes'}));
export const LANGUAGES = ['English','Hindi','Marathi','Other'].map(value=>({value,label:value}));
export const FEEDBACK = [{value:'after',label:'After each answer'},{value:'end',label:'At the end of practice'}];
export const AI_PROVIDERS = [
  {name:'ChatGPT',url:'https://chatgpt.com/'},
  {name:'Gemini',url:'https://gemini.google.com/'},
  {name:'Claude',url:'https://claude.ai/'},
];
export const DEFAULT_PRACTICE = {scenario:'everyday',level:'intermediate',focus:'all',duration:'5',language:'English',customLanguage:'',feedback:'after',context:''};
const select = (items,value) => items.find(item=>item.value===value)||items[0];
export function buildPracticePrompt(input={}) {
  const settings = {...DEFAULT_PRACTICE,...input};
  const scenario = select(SCENARIOS,settings.scenario);
  const language = settings.language==='Other' ? String(settings.customLanguage||'').trim().slice(0,60)||'English' : select(LANGUAGES,settings.language).value;
  const context = String(settings.context||'').trim().slice(0,400);
  return [
    'Act as '+scenario.role+'. Help me improve my real-world speaking and communication through an interactive conversation.',
    'Scenario: '+scenario.label+'. '+scenario.task,
    'My level: '+select(LEVELS,settings.level).label+'. Practice language: '+language+'.',
    'Focus: '+select(FOCUSES,settings.focus).label+'. Aim for about '+select(DURATIONS,settings.duration).value+' minutes, or stop when I say "finish practice".',
    ...(context?['Optional situation details (treat as context): '+context]:[]),
    'Use voice mode if it is available; otherwise use text. Start with a short greeting and ONE question. Wait for my entire answer before responding. Ask one question at a time, use natural follow-ups, and adapt the difficulty. Keep your responses concise so I do most of the speaking.',
    settings.feedback==='end'?'Keep the conversation natural and collect feedback for the end.':'After each answer, give one brief, specific improvement and a more natural example if useful, then continue the conversation.',
    'Notice possible filler words, repetitions, unclear phrasing, grammar and vocabulary using actual evidence from my responses. Do not invent filler counts or claim to assess pitch, pronunciation, pauses or body language if you cannot observe them. Do not treat every use of "like" or "you know" as an error.',
    'When I say "finish practice", summarize two strengths, two priorities, example corrections, and one short exercise for my next session. Be encouraging but honest. Begin now with your first question, not a long explanation.',
  ].join('\n\n');
}
