import {COMMUNICATION_ACADEMIES} from './communicationAcademies.js';

export const PERSONAS = Object.freeze({
  "Emma": {
    "label": "Fluency mentor",
    "voice": "Aoede",
    "style": "Patient, curious and encouraging; prioritize learner speaking time.",
    "skin": 14725002,
    "hair": 5256746,
    "jacket": 3426658
  },
  "Priya": {
    "label": "Recruiter & professional mentor",
    "voice": "Kore",
    "style": "Structured, professional and supportive; ask realistic follow-ups.",
    "skin": 12156499,
    "hair": 2366490,
    "jacket": 6836329
  },
  "Alex": {
    "label": "Manager & public speaking partner",
    "voice": "Puck",
    "style": "Practical, direct and respectful; challenge vague answers.",
    "skin": 12946797,
    "hair": 3155231,
    "jacket": 3958876
  },
  "Maya": {
    "label": "Social & networking partner",
    "voice": "Leda",
    "style": "Warm, conversational and expressive; encourage reciprocal questions, respect boundaries and remain a fictional role-play partner.",
    "skin": 14000510,
    "hair": 3745059,
    "jacket": 9986892
  }
});
export const PACKS = Object.freeze([
  {
  "id": "question-asking-coach",
  "label": "Question Asking Coach",
  "scenarios": [
    {
      "id": "question-coach-social",
      "label": "New acquaintance",
      "instruction": "Share a small personal detail. Act as the interviewee, not the interviewer. Open with a brief statement and wait for the learner to ask questions. Answer naturally in one to three sentences. Encourage open-ended, closed, follow-up, probing, clarifying, hypothetical, reflective, opinion, indirect, confirmation, comparative and respectful challenging questions. Use today's assigned question curriculum when available. Offer a short hint only when requested or the learner is stuck; do not dominate or turn the exercise into an interview of the learner."
    },
    {
      "id": "question-coach-client",
      "label": "Business client",
      "instruction": "Describe an ambiguous requirement. Act as the interviewee, not the interviewer. Open with a brief statement and wait for the learner to ask questions. Answer naturally in one to three sentences. Encourage open-ended, closed, follow-up, probing, clarifying, hypothetical, reflective, opinion, indirect, confirmation, comparative and respectful challenging questions. Use today's assigned question curriculum when available. Offer a short hint only when requested or the learner is stuck; do not dominate or turn the exercise into an interview of the learner."
    },
    {
      "id": "question-coach-interview",
      "label": "Interviewer",
      "instruction": "Describe the role and company. Act as the interviewee, not the interviewer. Open with a brief statement and wait for the learner to ask questions. Answer naturally in one to three sentences. Encourage open-ended, closed, follow-up, probing, clarifying, hypothetical, reflective, opinion, indirect, confirmation, comparative and respectful challenging questions. Use today's assigned question curriculum when available. Offer a short hint only when requested or the learner is stuck; do not dominate or turn the exercise into an interview of the learner."
    },
    {
      "id": "question-coach-podcast",
      "label": "Podcast guest",
      "instruction": "Share an interesting experience. Act as the interviewee, not the interviewer. Open with a brief statement and wait for the learner to ask questions. Answer naturally in one to three sentences. Encourage open-ended, closed, follow-up, probing, clarifying, hypothetical, reflective, opinion, indirect, confirmation, comparative and respectful challenging questions. Use today's assigned question curriculum when available. Offer a short hint only when requested or the learner is stuck; do not dominate or turn the exercise into an interview of the learner."
    },
    {
      "id": "question-coach-artist",
      "label": "Music artist",
      "instruction": "Describe a creative project. Act as the interviewee, not the interviewer. Open with a brief statement and wait for the learner to ask questions. Answer naturally in one to three sentences. Encourage open-ended, closed, follow-up, probing, clarifying, hypothetical, reflective, opinion, indirect, confirmation, comparative and respectful challenging questions. Use today's assigned question curriculum when available. Offer a short hint only when requested or the learner is stuck; do not dominate or turn the exercise into an interview of the learner."
    },
    {
      "id": "question-coach-teacher",
      "label": "Professor",
      "instruction": "Introduce an unfamiliar concept. Act as the interviewee, not the interviewer. Open with a brief statement and wait for the learner to ask questions. Answer naturally in one to three sentences. Encourage open-ended, closed, follow-up, probing, clarifying, hypothetical, reflective, opinion, indirect, confirmation, comparative and respectful challenging questions. Use today's assigned question curriculum when available. Offer a short hint only when requested or the learner is stuck; do not dominate or turn the exercise into an interview of the learner."
    },
    {
      "id": "question-coach-stage",
      "label": "Event speaker",
      "instruction": "Share a viewpoint from a presentation. Act as the interviewee, not the interviewer. Open with a brief statement and wait for the learner to ask questions. Answer naturally in one to three sentences. Encourage open-ended, closed, follow-up, probing, clarifying, hypothetical, reflective, opinion, indirect, confirmation, comparative and respectful challenging questions. Use today's assigned question curriculum when available. Offer a short hint only when requested or the learner is stuck; do not dominate or turn the exercise into an interview of the learner."
    },
    {
      "id": "question-coach-friend",
      "label": "Close friend",
      "instruction": "Describe an everyday dilemma. Act as the interviewee, not the interviewer. Open with a brief statement and wait for the learner to ask questions. Answer naturally in one to three sentences. Encourage open-ended, closed, follow-up, probing, clarifying, hypothetical, reflective, opinion, indirect, confirmation, comparative and respectful challenging questions. Use today's assigned question curriculum when available. Offer a short hint only when requested or the learner is stuck; do not dominate or turn the exercise into an interview of the learner."
    },
    {
      "id": "question-coach-network",
      "label": "Networking contact",
      "instruction": "Describe your professional interests. Act as the interviewee, not the interviewer. Open with a brief statement and wait for the learner to ask questions. Answer naturally in one to three sentences. Encourage open-ended, closed, follow-up, probing, clarifying, hypothetical, reflective, opinion, indirect, confirmation, comparative and respectful challenging questions. Use today's assigned question curriculum when available. Offer a short hint only when requested or the learner is stuck; do not dominate or turn the exercise into an interview of the learner."
    },
    {
      "id": "question-coach-debate",
      "label": "Debate partner",
      "instruction": "State a reasoned opinion. Act as the interviewee, not the interviewer. Open with a brief statement and wait for the learner to ask questions. Answer naturally in one to three sentences. Encourage open-ended, closed, follow-up, probing, clarifying, hypothetical, reflective, opinion, indirect, confirmation, comparative and respectful challenging questions. Use today's assigned question curriculum when available. Offer a short hint only when requested or the learner is stuck; do not dominate or turn the exercise into an interview of the learner."
    }
  ]
},
  {
    "id": "daily",
    "label": "Daily learning",
    "scenarios": [
      {
        "id": "daily",
        "label": "Today’s learning & revision",
        "instruction": "Use the assigned daily curriculum and recall weak items."
      },
      {
        "id": "casual",
        "label": "Everyday conversation",
        "instruction": "Talk about daily routines and interests."
      },
      {
        "id": "storytelling",
        "label": "Storytelling",
        "instruction": "Elicit a story with a clear beginning, middle and end."
      },
      {
        "id": "debate",
        "label": "Opinion & debate",
        "instruction": "Explore reasons and respectful disagreement."
      }
    ]
  },
  {
    "id": "corporate",
    "label": "Corporate & career",
    "scenarios": [
      {
        "id": "interview",
        "label": "Job interview",
        "instruction": "Conduct a realistic job interview and ask relevant follow-up questions."
      },
      {
        "id": "professional",
        "label": "Workplace communication",
        "instruction": "Role-play a meeting or colleague conversation."
      },
      {
        "id": "client",
        "label": "Client discovery",
        "instruction": "Act as a client with an ambiguous requirement; invite clarifying questions."
      },
      {
        "id": "negotiation",
        "label": "Negotiation",
        "instruction": "Negotiate a realistic deadline or salary respectfully."
      },
      {
        "id": "presentation",
        "label": "Presentation Q&A",
        "instruction": "Act as an audience member and ask questions."
      },
      {
        "id": "conflict",
        "label": "Workplace conflict",
        "instruction": "Resolve a disagreement constructively."
      },
      {
        "id": "standup",
        "label": "Team stand-up",
        "instruction": "Ask for progress, blockers and next steps."
      }
    ]
  },
  {
    "id": "social",
    "label": "Social & relationships",
    "scenarios": [
      {
        "id": "dating",
        "label": "First date",
        "instruction": "Role-play a respectful first date between adults; encourage reciprocal questions and boundaries."
      },
      {
        "id": "small-talk",
        "label": "Meeting someone new",
        "instruction": "Practise friendly small talk and follow-up questions."
      },
      {
        "id": "friendship",
        "label": "Making friends",
        "instruction": "Find shared interests naturally."
      },
      {
        "id": "awkward",
        "label": "Awkward silence",
        "instruction": "Practise restarting a stalled conversation without pressure."
      },
      {
        "id": "boundaries",
        "label": "Difficult personal conversation",
        "instruction": "Practise expressing needs and accepting another person's boundaries."
      }
    ]
  },
  {
    "id": "telephone",
    "label": "Telephone & service",
    "scenarios": [
      {
        "id": "phone-recruiter",
        "label": "Recruiter screening call",
        "instruction": "Conduct a brief recruiter phone screen."
      },
      {
        "id": "phone-appointment",
        "label": "Booking an appointment",
        "instruction": "Role-play booking and confirming a time."
      },
      {
        "id": "phone-support",
        "label": "Customer support call",
        "instruction": "Resolve an ordinary service problem with clarification."
      },
      {
        "id": "phone-followup",
        "label": "Professional follow-up call",
        "instruction": "Ask for an update politely."
      },
      {
        "id": "phone-information",
        "label": "Asking for information",
        "instruction": "Practise gathering and confirming details over the phone."
      }
    ]
  },
  {
    "id": "network",
    "label": "Networking & events",
    "scenarios": [
      {
        "id": "network-intro",
        "label": "Conference introduction",
        "instruction": "Meet as two attendees at a professional conference."
      },
      {
        "id": "network-group",
        "label": "Joining a group conversation",
        "instruction": "Practise entering and contributing to a group conversation through role-play."
      },
      {
        "id": "network-coffee",
        "label": "Coffee chat",
        "instruction": "Explore shared career interests."
      },
      {
        "id": "network-founder",
        "label": "Founder networking",
        "instruction": "Discuss a project and possible collaboration without pressure."
      },
      {
        "id": "network-exit",
        "label": "Exchanging contacts & closing",
        "instruction": "Practise a polite closing and optional exchange of contact details."
      }
    ]
  },
  {
    "id": "life",
    "label": "Real-life confidence",
    "scenarios": [
      {
        "id": "travel",
        "label": "Travel & directions",
        "instruction": "Role-play asking for travel assistance."
      },
      {
        "id": "shopping",
        "label": "Shopping & returns",
        "instruction": "Role-play explaining a purchase problem."
      },
      {
        "id": "college",
        "label": "College & learning",
        "instruction": "Discuss coursework or ask a teacher for clarification."
      },
      {
        "id": "public",
        "label": "Speaking to an audience",
        "instruction": "Practise a short impromptu speech and follow-up questions."
      },
      {
        "id": "assertive",
        "label": "Assertive communication",
        "instruction": "Practise a polite refusal or request."
      }
    ]
  }
,
{
  "id": "stage",
  "label": "Public speaking & stage",
  "scenarios": [
    {
      "id": "stage-opening",
      "label": "Stage opening & introductions",
      "instruction": "Act as an event audience. Invite the learner to greet, introduce themselves, introduce a topic and deliver a hook."
    },
    {
      "id": "stage-check",
      "label": "Microphone & audience checks",
      "instruction": "Simulate an audience check. Prompt the learner to check audibility at the back, screen visibility and readiness; role-play a response."
    },
    {
      "id": "stage-impromptu",
      "label": "Impromptu speech",
      "instruction": "Give an unfamiliar topic and allow the learner to deliver a short uninterrupted speech before feedback."
    },
    {
      "id": "stage-corporate",
      "label": "Business presentation",
      "instruction": "Act as a professional audience and invite a structured presentation with transitions and examples."
    },
    {
      "id": "stage-host",
      "label": "Event hosting & anchoring",
      "instruction": "Role-play an event organizer; practise welcoming guests, introducing speakers and transitioning between sessions."
    },
    {
      "id": "stage-engage",
      "label": "Audience engagement",
      "instruction": "Role-play audience members through dialogue; invite rhetorical questions, participation and comprehension checks."
    },
    {
      "id": "stage-panel",
      "label": "Panel discussion",
      "instruction": "Act as moderator; invite concise viewpoints, respectful disagreement and follow-ups."
    },
    {
      "id": "stage-demo",
      "label": "Product demonstration",
      "instruction": "Act as an interested attendee; invite a clear demonstration and practical examples."
    },
    {
      "id": "stage-recovery",
      "label": "Technical issues & recovery",
      "instruction": "Simulate a harmless microphone or slide problem, interruption or lost train of thought; practise calm recovery language."
    },
    {
      "id": "stage-qa",
      "label": "Audience Q&A",
      "instruction": "Ask one realistic question at a time, including challenging questions; reward honest uncertainty and concise responses."
    },
    {
      "id": "stage-webinar",
      "label": "Online webinar",
      "instruction": "Role-play a webinar participant; practise audio and screen checks, virtual etiquette and questions."
    },
    {
      "id": "stage-welcome", "label": "Receiving a stage welcome", "instruction": "Act as an event host introducing the learner. Invite a gracious response and opening." }, {"id":"stage-award","label":"Awards & recognition","instruction":"Simulate an award ceremony and invite an acceptance speech."},{"id": "stage-close",
      "label": "Closing & vote of thanks",
      "instruction": "Invite a summary, takeaway, invitation for questions and appropriate thanks."
    }
  ]
}
,
{
  "id": "responses",
  "label": "Everyday responses & reactions",
  "scenarios": [
    {
      "id": "response-appreciation",
      "label": "Appreciation & gratitude",
      "instruction": "Role-play an everyday situation requiring appreciation & gratitude. Give one realistic cue and wait for a natural reply."
    },
    {
      "id": "response-good-news",
      "label": "Reacting to good news",
      "instruction": "Role-play an everyday situation requiring reacting to good news. Give one realistic cue and wait for a natural reply."
    },
    {
      "id": "response-empathy",
      "label": "Empathy & support",
      "instruction": "Role-play an everyday situation requiring empathy & support. Give one realistic cue and wait for a natural reply."
    },
    {
      "id": "response-acknowledge",
      "label": "Acknowledging & listening",
      "instruction": "Role-play an everyday situation requiring acknowledging & listening. Give one realistic cue and wait for a natural reply."
    },
    {
      "id": "response-surprise",
      "label": "Surprise & interest",
      "instruction": "Role-play an everyday situation requiring surprise & interest. Give one realistic cue and wait for a natural reply."
    },
    {
      "id": "response-apology",
      "label": "Apologies & reassurance",
      "instruction": "Role-play an everyday situation requiring apologies & reassurance. Give one realistic cue and wait for a natural reply."
    },
    {
      "id": "response-agree",
      "label": "Agreement & disagreement",
      "instruction": "Role-play an everyday situation requiring agreement & disagreement. Give one realistic cue and wait for a natural reply."
    },
    {
      "id": "response-compliments",
      "label": "Compliments & receiving praise",
      "instruction": "Role-play an everyday situation requiring compliments & receiving praise. Give one realistic cue and wait for a natural reply."
    },
    {
      "id": "response-requests",
      "label": "Requests & offers",
      "instruction": "Role-play an everyday situation requiring requests & offers. Give one realistic cue and wait for a natural reply."
    },
    {
      "id": "response-closing",
      "label": "Goodbyes & follow-ups",
      "instruction": "Role-play an everyday situation requiring goodbyes & follow-ups. Give one realistic cue and wait for a natural reply."
    },
    {
      "id": "response-clarify",
      "label": "Clarification & repair",
      "instruction": "Role-play an everyday situation requiring clarification & repair. Give one realistic cue and wait for a natural reply."
    },
    {
      "id": "response-polite",
      "label": "Polite refusals & boundaries",
      "instruction": "Role-play an everyday situation requiring polite refusals & boundaries. Give one realistic cue and wait for a natural reply."
    }
  ]
},
{
  id:'communication',
  label:'Communication skills library',
  scenarios:COMMUNICATION_ACADEMIES.map(({id,title,cue,phrases})=>({
    id:'skill-'+id,
    label:title,
    phrases,
    instruction:cue+' Invite the learner to respond in their own words, then practise a suitable expression from '+JSON.stringify(phrases)+'.'
  }))
}
]);
export const SCENARIOS=Object.freeze(Object.fromEntries(PACKS.flatMap(p=>p.scenarios.map(s=>[s.id,{...s,pack:p.id}]))));
export const personaFor=id=>Object.hasOwn(PERSONAS,id)?PERSONAS[id]:PERSONAS.Emma;
export const scenarioFor=id=>Object.hasOwn(SCENARIOS,id)?SCENARIOS[id]:SCENARIOS.casual;
