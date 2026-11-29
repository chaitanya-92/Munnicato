// Original editorial material. Difficulty bands are provisional, not CEFR certification.
export const LEVELS=["A1","A2","B1","B2","C1","C2"];
export const COMMUNICATION_DRILLS=[
  {
    "id": "body-posture",
    "kind": "body",
    "band": 0,
    "title": "Comfortable posture",
    "instruction": "Sit or stand with a comfortable, balanced posture.",
    "action": "Say a short introduction in your usual posture, then repeat with relaxed shoulders and stable support.",
    "review": "Watch silently: did the change help you appear engaged without discomfort?"
  },
  {
    "id": "body-hands",
    "kind": "body",
    "band": 0,
    "title": "Natural resting hands",
    "instruction": "Find a comfortable place for your hands between gestures.",
    "action": "Explain three everyday activities. Let your hands rest between points.",
    "review": "Did the gestures support the message, or distract from it?"
  },
  {
    "id": "body-gaze",
    "kind": "body",
    "band": 0,
    "title": "Camera connection",
    "instruction": "Choose a comfortable gaze near the camera. Looking away naturally is fine.",
    "action": "Address an imagined listener, occasionally returning your gaze to the lens.",
    "review": "Did your gaze support connection? Do not force prolonged eye contact."
  },
  {
    "id": "body-expression",
    "kind": "body",
    "band": 0,
    "title": "Facial expression",
    "instruction": "Match facial expression to the meaning of the message.",
    "action": "Say a greeting, a thank-you and a serious request.",
    "review": "Did your expression fit each message naturally?"
  },
  {
    "id": "body-gesture",
    "kind": "body",
    "band": 1,
    "title": "Meaningful gestures",
    "instruction": "Use a gesture to illustrate size, sequence or contrast.",
    "action": "Explain a process in three steps. Use a gesture only when it adds meaning.",
    "review": "Could a silent viewer identify the three points?"
  },
  {
    "id": "body-stillness",
    "kind": "body",
    "band": 1,
    "title": "Purposeful movement",
    "instruction": "Notice repetitive movements without judging yourself.",
    "action": "Record a short explanation, then try a second take with fewer distracting movements.",
    "review": "Which movements helped the message? Which could be reduced?"
  },
  {
    "id": "body-listening",
    "kind": "body",
    "band": 1,
    "title": "Visible listening",
    "instruction": "Use comfortable orientation and responses to indicate attention.",
    "action": "Imagine hearing a colleague's concern. Pause, acknowledge it and respond.",
    "review": "Did your response show attention without exaggerated nodding?"
  },
  {
    "id": "body-framing",
    "kind": "body",
    "band": 1,
    "title": "On-camera framing",
    "instruction": "Set the camera so relevant gestures and your face are visible.",
    "action": "Deliver a one-minute update in two framings and compare.",
    "review": "Which framing best supports understanding?"
  },
  {
    "id": "body-audience",
    "kind": "body",
    "band": 2,
    "title": "Audience awareness",
    "instruction": "Adapt delivery to a small group versus a camera.",
    "action": "Present the same message to an imagined teammate and to a large group.",
    "review": "Which changes were helpful and authentic?"
  },
  {
    "id": "body-contrast",
    "kind": "body",
    "band": 2,
    "title": "Nonverbal congruence",
    "instruction": "Use expression and gestures to clarify a contrast, not perform a role.",
    "action": "Explain a benefit and a drawback with a natural pause and contrasting emphasis.",
    "review": "Did the movement clarify the distinction?"
  },
  {
    "id": "body-qa",
    "kind": "body",
    "band": 2,
    "title": "Composure during questions",
    "instruction": "Pause, listen and respond without forcing a confident pose.",
    "action": "Answer an unexpected question about your opinion and acknowledge uncertainty where appropriate.",
    "review": "Did your behavior support a respectful response?"
  },
  {
    "id": "body-adapt",
    "kind": "body",
    "band": 2,
    "title": "Accessible delivery",
    "instruction": "Choose gestures, positioning or alternatives that work for your abilities.",
    "action": "Explain a concept using the visual or verbal cues most comfortable for you.",
    "review": "Was the message clear without requiring a particular movement style?"
  },
  {
    "id": "present-opening",
    "kind": "presentation",
    "band": 0,
    "title": "Clear opening",
    "instruction": "Tell the audience what the talk is about and why it matters.",
    "action": "Introduce a familiar topic in two sentences. Then preview two points.",
    "review": "Could a listener explain what the talk promises?"
  },
  {
    "id": "present-structure",
    "kind": "presentation",
    "band": 0,
    "title": "Beginning, middle, end",
    "instruction": "Use a clear sequence rather than a memorized script.",
    "action": "Describe how to do an everyday activity. Open, explain steps, conclude.",
    "review": "Were the steps in a useful order?"
  },
  {
    "id": "present-example",
    "kind": "presentation",
    "band": 0,
    "title": "Explain with an example",
    "instruction": "Add a concrete example to clarify one point.",
    "action": "Explain why a habit helps you. Give an example from your own life.",
    "review": "Did the example support the point?"
  },
  {
    "id": "present-close",
    "kind": "presentation",
    "band": 0,
    "title": "Memorable conclusion",
    "instruction": "Restate one takeaway and suggest an action.",
    "action": "Finish a short talk with a clear takeaway rather than an abrupt stop.",
    "review": "Could a listener remember the takeaway?"
  },
  {
    "id": "present-prep",
    "kind": "presentation",
    "band": 1,
    "title": "PREP opinion",
    "instruction": "State a point, reason, example and return to the point.",
    "action": "Should meetings have an agenda? Explain your view with PREP.",
    "review": "Did each reason support the main point?"
  },
  {
    "id": "present-story",
    "kind": "presentation",
    "band": 1,
    "title": "Story arc",
    "instruction": "Give context, challenge, action and outcome.",
    "action": "Tell a short story about solving a problem. Include the lesson learned.",
    "review": "Was the sequence clear and relevant?"
  },
  {
    "id": "present-slides",
    "kind": "presentation",
    "band": 1,
    "title": "Slide rehearsal",
    "instruction": "Use one message per imagined slide; explain rather than read.",
    "action": "Outline three slides: problem, evidence, recommendation. Speak through each.",
    "review": "Did the talk explain the relationship between slides?"
  },
  {
    "id": "present-qa",
    "kind": "presentation",
    "band": 1,
    "title": "Audience questions",
    "instruction": "Listen, clarify when needed, answer concisely.",
    "action": "Present an idea, then answer: What is the biggest drawback? What would you do next?",
    "review": "Did you answer the question directly?"
  },
  {
    "id": "present-persuade",
    "kind": "presentation",
    "band": 2,
    "title": "Persuasive case",
    "instruction": "Support a proposal with evidence and acknowledge a trade-off.",
    "action": "Propose a change at work. Address a reasonable objection and invite feedback.",
    "review": "Did the case separate facts from assumptions?"
  },
  {
    "id": "present-data",
    "kind": "presentation",
    "band": 2,
    "title": "Explain data responsibly",
    "instruction": "Explain the trend, uncertainty and implication without inventing numbers.",
    "action": "Describe a hypothetical chart with a rise then a plateau. State what you cannot conclude.",
    "review": "Did the explanation avoid unsupported causal claims?"
  },
  {
    "id": "present-executive",
    "kind": "presentation",
    "band": 2,
    "title": "Executive briefing",
    "instruction": "Lead with the recommendation and then the reasoning.",
    "action": "Give a concise decision brief with options, risk and next step.",
    "review": "Could a decision maker act on the conclusion?"
  },
  {
    "id": "present-adapt",
    "kind": "presentation",
    "band": 2,
    "title": "Adapt to an audience",
    "instruction": "Change detail and vocabulary while preserving meaning.",
    "action": "Explain the same technical idea to a novice and a specialist.",
    "review": "Did both audiences receive enough useful context?"
  },
  {
    "id": "conv-clarify",
    "kind": "conversation",
    "band": 0,
    "title": "Ask for clarification",
    "instruction": "Ask a short question when you do not understand.",
    "action": "Respond to an unclear instruction by asking one specific follow-up.",
    "review": "Did the question identify what was unclear?"
  },
  {
    "id": "conv-respond",
    "kind": "conversation",
    "band": 0,
    "title": "Acknowledge and respond",
    "instruction": "Acknowledge a message before adding a thought.",
    "action": "A friend says they had a difficult day. Respond kindly and ask a question.",
    "review": "Was the reply appropriate rather than rehearsed?"
  },
  {
    "id": "conv-listen",
    "kind": "conversation",
    "band": 1,
    "title": "Active listening",
    "instruction": "Paraphrase the speaker's main point before replying.",
    "action": "A colleague says deadlines are unclear. Summarize their concern and ask what would help.",
    "review": "Did you preserve the original concern?"
  },
  {
    "id": "conv-retell",
    "kind": "conversation",
    "band": 1,
    "title": "Retell and paraphrase",
    "instruction": "Explain a familiar story in new words.",
    "action": "Retell a recent event without repeating your original wording.",
    "review": "Did you keep the essential meaning?"
  },
  {
    "id": "conv-disagree",
    "kind": "conversation",
    "band": 2,
    "title": "Respectful disagreement",
    "instruction": "Acknowledge the other view and explain your reason.",
    "action": "A colleague prefers speed over quality. Disagree respectfully and propose a compromise.",
    "review": "Did you address the idea rather than the person?"
  },
  {
    "id": "conv-negotiation",
    "kind": "conversation",
    "band": 2,
    "title": "Explore interests",
    "instruction": "Clarify needs before offering solutions.",
    "action": "Two teammates want the same resource. Ask what matters most and propose options.",
    "review": "Did you seek a mutually useful outcome?"
  },
  {
    "id": "voice-pauses",
    "kind": "delivery",
    "band": 0,
    "title": "Purposeful pauses",
    "instruction": "Pause between complete thoughts rather than rushing.",
    "action": "Read a short paragraph, then explain it naturally with pauses.",
    "review": "Did pauses clarify the message?"
  },
  {
    "id": "voice-emphasis",
    "kind": "delivery",
    "band": 1,
    "title": "Meaning through emphasis",
    "instruction": "Stress the word that carries the key distinction.",
    "action": "Say “I wanted the blue folder” with different emphasis, then explain a choice.",
    "review": "Did the emphasis make the intended meaning clear?"
  },
  {
    "id": "voice-variation",
    "kind": "delivery",
    "band": 2,
    "title": "Expressive vocal variety",
    "instruction": "Vary rate, emphasis and melody comfortably.",
    "action": "Deliver a recommendation and a contrasting caution with appropriate vocal variation.",
    "review": "Did the delivery fit the content without strain?"
  }
];
export const LISTENING_LESSONS=[
  {
    "id": "listen-01",
    "band": 0,
    "title": "At the cafe",
    "passage": "I would like tea, please. No sugar. Could I also have a glass of water?",
    "question": "What does the customer ask for besides tea?",
    "options": [
      "Coffee",
      "Water",
      "Juice"
    ],
    "correct": 1,
    "explanation": "The customer asks for a glass of water."
  },
  {
    "id": "listen-02",
    "band": 0,
    "title": "Meeting time",
    "passage": "The meeting is at ten on Monday, not Tuesday. Please bring your notebook.",
    "question": "When is the meeting?",
    "options": [
      "Tuesday at ten",
      "Monday at ten",
      "Monday at two"
    ],
    "correct": 1,
    "explanation": "Monday at ten is stated explicitly."
  },
  {
    "id": "listen-03",
    "band": 0,
    "title": "Travel plan",
    "passage": "My bus leaves at eight. I will walk to the station because it is near my house.",
    "question": "How will the speaker reach the station?",
    "options": [
      "By car",
      "By train",
      "On foot"
    ],
    "correct": 2,
    "explanation": "The speaker says they will walk."
  },
  {
    "id": "listen-04",
    "band": 0,
    "title": "A simple request",
    "passage": "Could you open the window? It is warm in here, but please leave the door closed.",
    "question": "What should remain closed?",
    "options": [
      "The door",
      "The window",
      "The curtains"
    ],
    "correct": 0,
    "explanation": "The speaker asks to leave the door closed."
  },
  {
    "id": "listen-05",
    "band": 1,
    "title": "Schedule change",
    "passage": "We had planned to finish on Friday, but the supplier needs two more days. Let's send the first draft now and update the figures on Monday.",
    "question": "What is the proposed immediate action?",
    "options": [
      "Wait until Monday",
      "Send the first draft now",
      "Cancel the project"
    ],
    "correct": 1,
    "explanation": "The proposed action is to send the first draft now."
  },
  {
    "id": "listen-06",
    "band": 1,
    "title": "A friend's concern",
    "passage": "I enjoyed the course, although some sessions felt rushed. I would recommend it if the teacher allowed more time for questions.",
    "question": "What would make the course better for the speaker?",
    "options": [
      "More time for questions",
      "Fewer sessions",
      "A different subject"
    ],
    "correct": 0,
    "explanation": "The recommendation is conditional on more time for questions."
  },
  {
    "id": "listen-07",
    "band": 1,
    "title": "Planning an event",
    "passage": "The room is available, but it holds only twenty people. If more guests confirm, we will need a larger venue or two sessions.",
    "question": "What determines whether the plan changes?",
    "options": [
      "The weather",
      "The speaker's preference",
      "The number of confirmed guests"
    ],
    "correct": 2,
    "explanation": "Attendance determines whether a larger venue or two sessions are needed."
  },
  {
    "id": "listen-08",
    "band": 1,
    "title": "Clarifying instructions",
    "passage": "When I said to revise the report, I meant the introduction and the summary. The analysis section is fine as it is.",
    "question": "Which section does not need revision?",
    "options": [
      "Introduction",
      "Analysis",
      "Summary"
    ],
    "correct": 1,
    "explanation": "The analysis section is fine as it is."
  },
  {
    "id": "listen-09",
    "band": 2,
    "title": "Interpreting evidence",
    "passage": "The initial survey suggests satisfaction has increased, but only a small group responded. We should investigate whether nonrespondents had a different experience before drawing a broad conclusion.",
    "question": "What is the main limitation?",
    "options": [
      "The survey is too expensive",
      "The survey has no questions",
      "The respondents may not represent everyone"
    ],
    "correct": 2,
    "explanation": "The speaker cautions against generalizing from a small responding group."
  },
  {
    "id": "listen-10",
    "band": 2,
    "title": "Competing priorities",
    "passage": "While automating the process would save time in the long run, the team lacks capacity this month. A limited pilot could reveal whether the savings justify a larger investment.",
    "question": "What does the speaker recommend?",
    "options": [
      "A limited pilot",
      "Immediate full automation",
      "Abandon all changes"
    ],
    "correct": 0,
    "explanation": "A pilot is proposed to test the justification."
  },
  {
    "id": "listen-11",
    "band": 2,
    "title": "A nuanced disagreement",
    "passage": "I agree that the proposal addresses a real problem. My reservation is that the proposed timetable assumes resources we have not secured. I would support it if the schedule reflected that uncertainty.",
    "question": "What is the speaker's position?",
    "options": [
      "They reject the problem entirely",
      "They support the proposal conditionally",
      "They accept the schedule without changes"
    ],
    "correct": 1,
    "explanation": "Support depends on accounting for resource uncertainty."
  },
  {
    "id": "listen-12",
    "band": 2,
    "title": "Communication trade-off",
    "passage": "The presentation was technically accurate, yet several listeners missed the central argument. Simplifying the opening might improve comprehension without sacrificing the detail in later sections.",
    "question": "Which improvement is suggested?",
    "options": [
      "Remove all technical details",
      "Make the presentation longer",
      "Clarify the opening"
    ],
    "correct": 2,
    "explanation": "The speaker recommends simplifying the opening while preserving later detail."
  }
];
export const PLACEMENT_QUESTIONS=[
  {
    "id": "p-basic-1",
    "band": 0,
    "skill": "grammar",
    "question": "Choose the correct sentence.",
    "options": [
      "She work here.",
      "She works here.",
      "She working here."
    ],
    "correct": 1,
    "explanation": "Use -s with she in the present simple."
  },
  {
    "id": "p-basic-2",
    "band": 0,
    "skill": "grammar",
    "question": "Complete: Yesterday I ___ home early.",
    "options": [
      "go",
      "going",
      "went"
    ],
    "correct": 2,
    "explanation": "Went is the past form of go."
  },
  {
    "id": "p-basic-3",
    "band": 0,
    "skill": "vocabulary",
    "question": "Which word means not expensive?",
    "options": [
      "Cheap",
      "Heavy",
      "Early"
    ],
    "correct": 0,
    "explanation": "Cheap means low in price."
  },
  {
    "id": "p-basic-4",
    "band": 0,
    "skill": "grammar",
    "question": "Choose the natural question.",
    "options": [
      "Where you live?",
      "Where do you live?",
      "Where does you live?"
    ],
    "correct": 1,
    "explanation": "Use do with you."
  },
  {
    "id": "p-basic-5",
    "band": 0,
    "skill": "reading",
    "question": "Read: The shop closes at six. It is five now. Can we visit before closing?",
    "options": [
      "No",
      "Only tomorrow",
      "Yes"
    ],
    "correct": 2,
    "explanation": "Five is before six."
  },
  {
    "id": "p-basic-6",
    "band": 0,
    "skill": "vocabulary",
    "question": "Someone says “Thank you.” Choose a suitable reply.",
    "options": [
      "You're welcome.",
      "I'm late.",
      "Never mind the price."
    ],
    "correct": 0,
    "explanation": "You're welcome acknowledges thanks."
  },
  {
    "id": "p-mid-1",
    "band": 1,
    "skill": "grammar",
    "question": "Complete: If I had more time, I ___ another course.",
    "options": [
      "will take",
      "would take",
      "take"
    ],
    "correct": 1,
    "explanation": "Use would for a hypothetical situation."
  },
  {
    "id": "p-mid-2",
    "band": 1,
    "skill": "grammar",
    "question": "Choose the sentence about a continuing situation.",
    "options": [
      "I lived here since 2020.",
      "I live here since 2020.",
      "I have lived here since 2020."
    ],
    "correct": 2,
    "explanation": "The present perfect can express a continuing state."
  },
  {
    "id": "p-mid-3",
    "band": 1,
    "skill": "vocabulary",
    "question": "What does “raise a concern” mean?",
    "options": [
      "Bring up a possible problem",
      "Lift an object",
      "End a discussion"
    ],
    "correct": 0,
    "explanation": "It means bringing a concern to someone's attention."
  },
  {
    "id": "p-mid-4",
    "band": 1,
    "skill": "grammar",
    "question": "Complete: The report ___ before the meeting yesterday.",
    "options": [
      "has sent",
      "was sent",
      "sends"
    ],
    "correct": 1,
    "explanation": "Use past passive was sent."
  },
  {
    "id": "p-mid-5",
    "band": 1,
    "skill": "reading",
    "question": "Read: Although the train was delayed, we arrived before the event began. What happened?",
    "options": [
      "They missed the event.",
      "The train was early.",
      "They arrived in time despite the delay."
    ],
    "correct": 2,
    "explanation": "The contrast indicates they arrived in time."
  },
  {
    "id": "p-mid-6",
    "band": 1,
    "skill": "vocabulary",
    "question": "“Could you elaborate?” means…",
    "options": [
      "Could you explain in more detail?",
      "Could you stop talking?",
      "Could you arrive earlier?"
    ],
    "correct": 0,
    "explanation": "Elaborate means provide more detail."
  },
  {
    "id": "p-high-1",
    "band": 2,
    "skill": "grammar",
    "question": "Choose the sentence with appropriate inversion.",
    "options": [
      "Rarely we have seen such progress.",
      "Rarely have we seen such progress.",
      "Rarely have seen we such progress."
    ],
    "correct": 1,
    "explanation": "A fronted negative-frequency adverb triggers inversion here."
  },
  {
    "id": "p-high-2",
    "band": 2,
    "skill": "vocabulary",
    "question": "What does “qualify a claim” mean here?",
    "options": [
      "Prove it beyond doubt",
      "Withdraw it completely",
      "Limit or add conditions to it"
    ],
    "correct": 2,
    "explanation": "Qualifying adds scope or conditions."
  },
  {
    "id": "p-high-3",
    "band": 2,
    "skill": "reading",
    "question": "Read: The evidence is consistent with the hypothesis but does not establish it. What follows?",
    "options": [
      "The hypothesis is possible, not proven.",
      "The hypothesis is false.",
      "The hypothesis is established."
    ],
    "correct": 0,
    "explanation": "Consistency is not proof."
  },
  {
    "id": "p-high-4",
    "band": 2,
    "skill": "grammar",
    "question": "Choose the appropriate mixed conditional.",
    "options": [
      "If I accepted the offer last year, I will be there now.",
      "If I had accepted the offer last year, I would be there now.",
      "If I had accept the offer, I am there now."
    ],
    "correct": 1,
    "explanation": "The past counterfactual has a present consequence."
  },
  {
    "id": "p-high-5",
    "band": 2,
    "skill": "vocabulary",
    "question": "Choose the most tactful request in a formal meeting.",
    "options": [
      "You're wrong, change it.",
      "Do it my way.",
      "Could we reconsider that assumption?"
    ],
    "correct": 2,
    "explanation": "It invites reconsideration without attacking the person."
  },
  {
    "id": "p-high-6",
    "band": 2,
    "skill": "reading",
    "question": "Read: The recommendation is contingent on securing funding. What does “contingent on” imply?",
    "options": [
      "It depends on funding.",
      "Funding is guaranteed.",
      "Funding is irrelevant."
    ],
    "correct": 0,
    "explanation": "Contingent means dependent on a condition."
  }
];
export const JOURNEY_WORDS=[
  {
    "id": "help",
    "word": "help",
    "band": 0,
    "meaning": "Give someone assistance.",
    "example": "Can you help me with this?",
    "prompt": "Describe a time you helped someone."
  },
  {
    "id": "need",
    "word": "need",
    "band": 0,
    "meaning": "Require something.",
    "example": "I need a pen.",
    "prompt": "Say three things you need today."
  },
  {
    "id": "choose",
    "word": "choose",
    "band": 0,
    "meaning": "Decide between options.",
    "example": "Choose a book to read.",
    "prompt": "Explain a choice."
  },
  {
    "id": "reason",
    "word": "reason",
    "band": 0,
    "meaning": "An explanation for something.",
    "example": "What is the reason for the delay?",
    "prompt": "Give a reason for a preference."
  },
  {
    "id": "improve",
    "word": "improve",
    "band": 0,
    "meaning": "Make something better.",
    "example": "I want to improve my English.",
    "prompt": "Say what you want to improve."
  },
  {
    "id": "explain",
    "word": "explain",
    "band": 0,
    "meaning": "Make something understandable.",
    "example": "Please explain the rule.",
    "prompt": "Explain a simple activity."
  },
  {
    "id": "listen",
    "word": "listen",
    "band": 0,
    "meaning": "Pay attention to sound or speech.",
    "example": "Listen to the question.",
    "prompt": "Describe how you listen."
  },
  {
    "id": "practice",
    "word": "practice",
    "band": 0,
    "meaning": "Do an activity repeatedly to improve.",
    "example": "I practice speaking every day.",
    "prompt": "Describe your routine."
  },
  {
    "id": "remember",
    "word": "remember",
    "band": 0,
    "meaning": "Keep something in your memory.",
    "example": "I remember the story.",
    "prompt": "Retell a memory."
  },
  {
    "id": "comfortable",
    "word": "comfortable",
    "band": 0,
    "meaning": "Feeling at ease.",
    "example": "Choose a comfortable seat.",
    "prompt": "Describe a comfortable place."
  },
  {
    "id": "agree",
    "word": "agree",
    "band": 0,
    "meaning": "Have the same opinion.",
    "example": "I agree with your idea.",
    "prompt": "Say what you agree with."
  },
  {
    "id": "prepare",
    "word": "prepare",
    "band": 0,
    "meaning": "Get ready for something.",
    "example": "I prepare before a meeting.",
    "prompt": "Describe how you prepare."
  },
  {
    "id": "clarify",
    "word": "clarify",
    "band": 1,
    "meaning": "Make something easier to understand.",
    "example": "Could you clarify the instructions?",
    "prompt": "Clarify a request."
  },
  {
    "id": "concise",
    "word": "concise",
    "band": 1,
    "meaning": "Brief but clear.",
    "example": "Give a concise update.",
    "prompt": "Summarize an event."
  },
  {
    "id": "perspective",
    "word": "perspective",
    "band": 1,
    "meaning": "A way of viewing something.",
    "example": "Consider her perspective.",
    "prompt": "Explain two perspectives."
  },
  {
    "id": "constructive",
    "word": "constructive",
    "band": 1,
    "meaning": "Useful for improving something.",
    "example": "Give constructive feedback.",
    "prompt": "Suggest a useful improvement."
  },
  {
    "id": "coherent",
    "word": "coherent",
    "band": 1,
    "meaning": "Logically connected and clear.",
    "example": "The explanation was coherent.",
    "prompt": "Organize a response."
  },
  {
    "id": "empathy",
    "word": "empathy",
    "band": 1,
    "meaning": "Understanding another person's feelings.",
    "example": "Show empathy when someone is upset.",
    "prompt": "Respond to a concern."
  },
  {
    "id": "resilient",
    "word": "resilient",
    "band": 1,
    "meaning": "Able to recover after difficulties.",
    "example": "She remained resilient.",
    "prompt": "Describe a setback."
  },
  {
    "id": "prioritise",
    "word": "prioritise",
    "band": 1,
    "meaning": "Put the most important things first.",
    "example": "We need to prioritise the tasks.",
    "prompt": "Explain your priorities."
  },
  {
    "id": "transparent",
    "word": "transparent",
    "band": 1,
    "meaning": "Open and clear about information.",
    "example": "Be transparent about the risks.",
    "prompt": "Explain a decision openly."
  },
  {
    "id": "context",
    "word": "context",
    "band": 1,
    "meaning": "Background that helps explain meaning.",
    "example": "Let me provide some context.",
    "prompt": "Provide background for a story."
  },
  {
    "id": "insight",
    "word": "insight",
    "band": 1,
    "meaning": "A useful understanding of something.",
    "example": "The discussion gave us an insight.",
    "prompt": "Share a lesson learned."
  },
  {
    "id": "accountable",
    "word": "accountable",
    "band": 1,
    "meaning": "Responsible for an action or outcome.",
    "example": "We are accountable for the decision.",
    "prompt": "Discuss responsibility."
  },
  {
    "id": "substantiate",
    "word": "substantiate",
    "band": 2,
    "meaning": "Support a statement with evidence.",
    "example": "Can you substantiate that claim?",
    "prompt": "Support an opinion with evidence."
  },
  {
    "id": "nuance",
    "word": "nuance",
    "band": 2,
    "meaning": "A subtle difference in meaning.",
    "example": "The argument needs more nuance.",
    "prompt": "Explain a subtle distinction."
  },
  {
    "id": "pragmatic",
    "word": "pragmatic",
    "band": 2,
    "meaning": "Focused on practical results.",
    "example": "We took a pragmatic approach.",
    "prompt": "Propose a practical solution."
  },
  {
    "id": "synthesize",
    "word": "synthesize",
    "band": 2,
    "meaning": "Combine information into a coherent whole.",
    "example": "Synthesize the main findings.",
    "prompt": "Summarize two viewpoints together."
  },
  {
    "id": "trade-off",
    "word": "trade-off",
    "band": 2,
    "meaning": "A balance between competing benefits.",
    "example": "There is a trade-off between cost and speed.",
    "prompt": "Explain a trade-off."
  },
  {
    "id": "articulate",
    "word": "articulate",
    "band": 2,
    "meaning": "Express thoughts clearly.",
    "example": "Articulate the central concern.",
    "prompt": "Explain a difficult idea."
  },
  {
    "id": "consensus",
    "word": "consensus",
    "band": 2,
    "meaning": "General agreement within a group.",
    "example": "We reached a consensus.",
    "prompt": "Describe reaching agreement."
  },
  {
    "id": "persuasive",
    "word": "persuasive",
    "band": 2,
    "meaning": "Able to convince someone through reasons.",
    "example": "The argument was persuasive.",
    "prompt": "Present a reasoned recommendation."
  },
  {
    "id": "elaborate",
    "word": "elaborate",
    "band": 2,
    "meaning": "Explain in greater detail.",
    "example": "Could you elaborate on the reasoning?",
    "prompt": "Expand a brief answer."
  },
  {
    "id": "proactive",
    "word": "proactive",
    "band": 2,
    "meaning": "Acting before a problem arises.",
    "example": "A proactive response may prevent delays.",
    "prompt": "Propose a preventive measure."
  },
  {
    "id": "intentional",
    "word": "intentional",
    "band": 2,
    "meaning": "Done with a deliberate purpose.",
    "example": "Use intentional pauses.",
    "prompt": "Explain a deliberate choice."
  },
  {
    "id": "mitigate",
    "word": "mitigate",
    "band": 2,
    "meaning": "Reduce the severity of something.",
    "example": "We can mitigate the risk.",
    "prompt": "Suggest how to reduce a risk."
  }
];
