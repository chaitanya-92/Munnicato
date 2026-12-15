export const STAGE_EXPRESSIONS = Object.freeze([
  {
    "scenario": "stage-check",
    "title": "Sound & visibility",
    "phrases": [
      "Can everyone hear me clearly?",
      "Can you hear me at the back?",
      "Is the microphone working?",
      "Can everyone see the screen?",
      "Shall we begin?"
    ]
  },
  {
    "scenario": "stage-opening",
    "title": "Opening & introductions",
    "phrases": [
      "Good evening, everyone. It's wonderful to see you all here.",
      "For those of you who don't know me, I'm…",
      "Today, I'd like to talk about…",
      "Before we begin, let me ask you a question.",
      "I'd like you to imagine something for a moment."
    ]
  },
  {
    "scenario": "stage-corporate",
    "title": "Structure & transitions",
    "phrases": [
      "Let me give you a quick overview.",
      "That brings me to my next point.",
      "Let me illustrate that with a simple example.",
      "The key point here is…",
      "Let's look at this from another perspective."
    ]
  },
  {
    "scenario": "stage-engage",
    "title": "Audience interaction",
    "phrases": [
      "How many of you have experienced this?",
      "Does that make sense to everyone?",
      "What do you think?",
      "Feel free to raise your hand.",
      "Let's take a moment to reflect on that."
    ]
  },
  {
    "scenario": "stage-recovery",
    "title": "Recovery & time management",
    "phrases": [
      "It seems we're having a slight technical issue.",
      "Please bear with me for a moment.",
      "Let me put that another way.",
      "I'll come back to that in just a moment.",
      "In the interest of time, I'll keep this brief."
    ]
  },
  {
    "scenario": "stage-host",
    "title": "Hosting & introductions",
    "phrases": [
      "Please join me in welcoming our next speaker.",
      "It's my pleasure to introduce…",
      "Let's give them a round of applause.",
      "We'll take a short break before our next session.",
      "Thank you for that insightful presentation."
    ]
  },
  {
    "scenario": "stage-qa",
    "title": "Questions & answers",
    "phrases": [
      "I'd be happy to take a few questions.",
      "Could you repeat the question, please?",
      "That's an interesting question.",
      "If I understand you correctly, you're asking…",
      "I don't have that information right now, but I can look into it."
    ]
  },
  {
    "scenario": "stage-close",
    "title": "Closing & thanks",
    "phrases": [
      "Let me quickly summarize the main points.",
      "If there's one thing I'd like you to take away, it's this…",
      "I'd like to thank everyone for their time.",
      "On behalf of the organizers, thank you for joining us.",
      "I look forward to hearing your thoughts."
    ]
  },
  {
    "scenario": "stage-webinar",
    "title": "Online presentations",
    "phrases": [
      "Could you confirm in the chat if you can hear me?",
      "Let me share my screen.",
      "Please keep your microphones muted unless you're speaking.",
      "I'll address the questions in the chat shortly.",
      "Thank you for joining us online."
    ]
  },
  {
    "scenario": "stage-panel",
    "title": "Panel discussion",
    "phrases": [
      "I'd like to build on that point.",
      "I see it slightly differently.",
      "Could you elaborate on that?",
      "From my perspective, the main issue is…",
      "Let me briefly respond to that."
    ]
  },
  {
    "scenario": "stage-demo",
    "title": "Demonstrations",
    "phrases": [
      "Let me walk you through how this works.",
      "Notice what happens when I select this option.",
      "The main benefit is…",
      "Here's a practical use case.",
      "Let's try another example."
    ]
  },
  {
    "scenario": "stage-impromptu",
    "title": "Thinking on your feet",
    "phrases": [
      "Let me start with a simple observation.",
      "There are two ways to look at this.",
      "A good example would be…",
      "What matters most is…",
      "To sum up my thoughts…"
    ]
  }
]);
export const EXTRA_STAGE_EXPRESSIONS=Object.freeze([
  {
    "scenario": "stage-host",
    "title": "Applause & audience energy",
    "phrases": [
      "Make some noise for our next performer!",
      "Let's hear it for our amazing guests!",
      "Please give them a warm round of applause.",
      "Put your hands together for our next speaker.",
      "Let's give them another big round of applause.",
      "Are you ready for the next performance?",
      "How's everyone doing tonight?",
      "Let's keep that energy going."
    ]
  },
  {
    "scenario": "stage-welcome",
    "title": "Being welcomed onto the stage",
    "phrases": [
      "Thank you for that lovely introduction.",
      "Thank you for having me here today.",
      "It's an honor to be invited.",
      "I'm delighted to be here with all of you.",
      "What a warm welcome!",
      "Thank you for making me feel so welcome.",
      "It's a pleasure to share the stage with you.",
      "I really appreciate this opportunity."
    ]
  },
  {
    "scenario": "stage-award",
    "title": "Awards, congratulations & appreciation",
    "phrases": [
      "I'm truly honored to receive this award.",
      "I'd like to dedicate this to everyone who supported me.",
      "I couldn't have done this without my team.",
      "Congratulations to all the nominees.",
      "This recognition means a great deal to me.",
      "Please join me in congratulating the winners."
    ]
  },
  {
    "scenario": "stage-recovery",
    "title": "Unexpected situations",
    "phrases": [
      "Could we have the next slide, please?",
      "Let's carry on without the slides for now.",
      "I appreciate your patience.",
      "Could someone help us with the microphone?",
      "I seem to have lost my train of thought.",
      "Let me pick up where I left off."
    ]
  },
  {
    "scenario": "stage-engage",
    "title": "Participation & room management",
    "phrases": [
      "Could we have a little more energy in the room?",
      "Let's give everyone a chance to speak.",
      "Could I have your attention for a moment?",
      "Please take your seats so we can begin.",
      "Who's ready to get started?",
      "Would anyone like to volunteer?"
    ]
  }
]);
export const stageExpressionsFor=id=>[...STAGE_EXPRESSIONS,...EXTRA_STAGE_EXPRESSIONS].filter(g=>g.scenario===id).flatMap(g=>g.phrases);
export const dailyStageGroup=day=>{const all=[...STAGE_EXPRESSIONS,...EXTRA_STAGE_EXPRESSIONS];const group=all[(Math.max(1,day)-1)%all.length];return {...group,phrases:group.phrases.slice(0,5)};};
