export const SOCIAL_RESPONSES=Object.freeze([
  {
    "id": "appreciation",
    "title": "Appreciation & gratitude",
    "phrases": [
      "Thanks a lot.",
      "That means a lot to me.",
      "I really appreciate it.",
      "That's very kind of you.",
      "I can't thank you enough."
    ]
  },
  {
    "id": "good-news",
    "title": "Reacting to good news",
    "phrases": [
      "I'm glad to hear that.",
      "That's wonderful news!",
      "I'm really happy for you.",
      "Good for you!",
      "You must be thrilled."
    ]
  },
  {
    "id": "empathy",
    "title": "Empathy & support",
    "phrases": [
      "I'm sorry to hear that.",
      "That sounds really difficult.",
      "I can see why you'd feel that way.",
      "I'm here if you need to talk.",
      "Take your time."
    ]
  },
  {
    "id": "acknowledge",
    "title": "Acknowledging & listening",
    "phrases": [
      "I see what you mean.",
      "That makes sense.",
      "I hear you.",
      "Absolutely.",
      "Tell me more about that."
    ]
  },
  {
    "id": "surprise",
    "title": "Surprise & interest",
    "phrases": [
      "Really? I had no idea.",
      "That's interesting.",
      "What a coincidence!",
      "I didn't expect that.",
      "How did that happen?"
    ]
  },
  {
    "id": "apology",
    "title": "Apologies & reassurance",
    "phrases": [
      "I'm sorry about that.",
      "No worries at all.",
      "Thanks for understanding.",
      "My apologies for the confusion.",
      "It's completely fine."
    ]
  },
  {
    "id": "agree",
    "title": "Agreement & disagreement",
    "phrases": [
      "I couldn't agree more.",
      "You have a point.",
      "I see it a little differently.",
      "That's fair enough.",
      "I understand where you're coming from."
    ]
  },
  {
    "id": "compliments",
    "title": "Compliments & receiving praise",
    "phrases": [
      "That's impressive.",
      "You did a great job.",
      "That means a lot, thank you.",
      "I'm glad you liked it.",
      "You've made real progress."
    ]
  },
  {
    "id": "requests",
    "title": "Requests & offers",
    "phrases": [
      "Would you mind helping me?",
      "Let me know if you need anything.",
      "I'd be happy to help.",
      "Could you do me a favor?",
      "Would that work for you?"
    ]
  },
  {
    "id": "closing",
    "title": "Goodbyes & follow-ups",
    "phrases": [
      "It was lovely talking to you.",
      "Let's catch up soon.",
      "Take care of yourself.",
      "I'll keep you posted.",
      "Have a great rest of your day."
    ]
  },
  {
    "id": "clarify",
    "title": "Clarification & repair",
    "phrases": [
      "What do you mean by that?",
      "Could you say that again?",
      "Let me make sure I understood.",
      "That's not quite what I meant.",
      "Let me rephrase that."
    ]
  },
  {
    "id": "polite",
    "title": "Polite refusals & boundaries",
    "phrases": [
      "I'd love to, but I can't today.",
      "Maybe another time.",
      "I appreciate the offer.",
      "I'm not comfortable with that.",
      "Thanks for respecting my decision."
    ]
  }
]);
export const dailySocialGroup=day=>SOCIAL_RESPONSES[(Math.max(1,day)-1)%SOCIAL_RESPONSES.length];
