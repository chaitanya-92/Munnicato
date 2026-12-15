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
]);
export const SCENARIOS=Object.freeze(Object.fromEntries(PACKS.flatMap(p=>p.scenarios.map(s=>[s.id,{...s,pack:p.id}]))));
export const personaFor=id=>Object.hasOwn(PERSONAS,id)?PERSONAS[id]:PERSONAS.Emma;
export const scenarioFor=id=>Object.hasOwn(SCENARIOS,id)?SCENARIOS[id]:SCENARIOS.casual;
