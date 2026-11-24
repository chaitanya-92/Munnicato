// Original, curated examples of everyday spoken English. These are reference
// material, not automatically graded assessment questions.
export const EVERYDAY_GROUPS = [
  {id:'essential', title:'Essential everyday questions', description:'The questions you can use in almost any conversation.', questions:[
    'What do you think about this?', 'Why did you choose this?', 'When would be the best time?', 'Where did you find this?', 'Who is responsible for this?', 'Which option would you prefer?', 'How would you explain this?', 'How long will it take?', 'How often do you practice?', 'What would you do in this situation?',
  ]},
  {id:'conversation',title:'Daily conversations',description:'Start conversations and keep them flowing naturally.',questions:[
    'How are you doing?', 'How was your day?', 'What are you up to?', 'What do you usually do on weekends?', 'How did it go?', 'What have you been up to lately?', 'What do you like about it?', 'How do you know each other?', 'What are your plans for tomorrow?', 'What made you laugh today?',
  ]},
  {id:'work',title:'Work and meetings',description:'Ask clearly, politely and professionally.',questions:[
    'Could you explain that again?', 'What should we do next?', 'When is the deadline?', 'Who should I contact about this?', 'How can I help?', 'Could you give me an update?', 'What is the main priority?', 'Have we agreed on the next steps?', 'What do you need from me?', 'Would you mind sharing an example?',
  ]},
  {id:'clarifying',title:'Clarifying and follow-up',description:'Understand the other person before responding.',questions:[
    'What do you mean by that?', 'Could you be more specific?', 'Why do you think that?', 'How did you come to that conclusion?', 'Could you tell me more about it?', 'What happened next?', 'What is the difference between the two?', 'Am I understanding you correctly?', 'What would be another way to look at it?', 'Is there anything else I should know?',
  ]},
  {id:'social',title:'Social situations and requests',description:'Practise polite requests, invitations and practical questions.',questions:[
    'Could you help me with this?', 'Would you like to join us?', 'Is this seat available?', 'How much does this cost?', 'Where is the nearest station?', 'Could you tell me how to get there?', 'Would it be possible to reschedule?', 'Do you mind if I sit here?', 'What would you recommend?', 'When are you free to talk?',
  ]},
  {id:'opinions',title:'Opinions and decisions',description:'Express curiosity and invite another perspective.',questions:[
    'What would you suggest?', 'What are the pros and cons?', 'Which one makes more sense to you?', 'What makes you say that?', 'How would you approach this problem?', 'What is your biggest concern?', 'What could we do differently?', 'What would happen if we tried it?', 'What matters most to you?', 'What would you do if you were in my place?',
  ]},
];
export const TENSE_QUESTIONS = [
  {name:'Present simple',pattern:'What + do/does + subject + base verb?',example:'What do you do?',usage:'Habits, routines and general facts.',more:'Where do you live?'},
  {name:'Present continuous',pattern:'What + am/is/are + subject + verb-ing?',example:'What are you doing?',usage:'Actions happening now or around now.',more:'Where are you going?'},
  {name:'Past simple',pattern:'What + did + subject + base verb?',example:'What did you do?',usage:'A completed action in the past.',more:'When did you arrive?'},
  {name:'Present perfect',pattern:'What + have/has + subject + past participle?',example:'What have you done?',usage:'Past actions relevant to the present.',more:'Have you finished your work?'},
  {name:'Present perfect continuous',pattern:'What + have/has + subject + been + verb-ing?',example:'What have you been doing?',usage:'An activity continuing from the past or recently ongoing.',more:'How long have you been waiting?'},
  {name:'Future with going to',pattern:'What + am/is/are + subject + going to + base verb?',example:'What are you going to do?',usage:'Plans and intentions.',more:'When are you going to start?'},
  {name:'Future simple',pattern:'What + will + subject + base verb?',example:'What will you do?',usage:'Future actions, predictions or decisions.',more:'When will you arrive?'},
  {name:'Conditional with would',pattern:'What + would + subject + base verb?',example:'What would you do?',usage:'Hypothetical situations and polite questions.',more:'What would you choose?'},
  {name:'Past continuous',pattern:'What + was/were + subject + verb-ing?',example:'What were you doing?',usage:'An action in progress at a past time.',more:'What were you doing when I called?'},
  {name:'Past perfect',pattern:'What + had + subject + past participle?',example:'What had you done?',usage:'An action before another past event.',more:'Had you met her before?'},
  {name:'Past perfect continuous',pattern:'What + had + subject + been + verb-ing?',example:'What had you been doing?',usage:'An activity ongoing before a past event.',more:'How long had you been working there?'},
  {name:'Future continuous',pattern:'What + will + subject + be + verb-ing?',example:'What will you be doing?',usage:'An activity in progress at a future time.',more:'Will you be working tomorrow?'},
  {name:'Future perfect',pattern:'What + will + subject + have + past participle?',example:'What will you have completed?',usage:'An action completed by a future time.',more:'Will you have finished by Friday?'},
  {name:'Future perfect continuous',pattern:'How long + will + subject + have been + verb-ing?',example:'How long will you have been working here?',usage:'Duration of an activity up to a future time.',more:'How long will you have been studying by then?'},
];
export const EVERYDAY_QUESTIONS = EVERYDAY_GROUPS.flatMap(group=>group.questions.map((text,index)=>({id:'everyday-'+group.id+'-'+index,title:group.title,topic:group.title,type:'communication',text})));
