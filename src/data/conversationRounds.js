// Original scripted prompts. The follow-up must work regardless of the learner's first answer.
function scene(title, question, followUp, model) {
  return { title, question, followUp, model };
}

export const tracks = {
  interview: {
    label: 'Interview',
    partner: 'Interviewer',
    scenes: [
      scene(
        'Introduce yourself',
        'What would you like me to remember about you?',
        'Can you give me one example of that from a project?',
        'I like turning unclear requests into small, testable steps. On a college project I interviewed two users, sketched the flow and tested it with them before we wrote any code.',
      ),
      scene(
        'Explain a setback',
        'Tell me about a time something you planned went wrong.',
        'If the same thing happened on Monday, what would you do first?',
        'I underestimated how long testing would take. I told the team early and agreed on a smaller demo. Since then I have included a test run in every estimate.',
      ),
      scene(
        'Choose this role',
        'What interests you about this role?',
        'What would you want to learn in your first month?',
        'I enjoy asking customers questions and turning their answers into a clear brief. This role would let me follow that brief all the way through to delivery.',
      ),
      scene(
        'Handle disagreement',
        'Describe a time you disagreed with a teammate.',
        'What did the other person get right?',
        'I wanted to release a feature on Friday. My teammate worried about weekend support. We agreed on a small trial on Friday and a wider release on Monday.',
      ),
      scene(
        'Learn quickly',
        'How do you get started when an assignment is unfamiliar?',
        'What would make you stop and ask for help?',
        'I first define what a good result looks like. When I had to build a report, I checked one sample row with my manager before processing the whole file.',
      ),
      scene(
        'Talk about feedback',
        'What piece of feedback changed the way you work?',
        'How did you check that the change helped?',
        'My mentor found my updates hard to scan. I started putting the decision first, followed by two facts. She could then answer the request in a single reply.',
      ),
      scene(
        'Show ownership',
        'Tell me about a problem you spotted before anyone asked you to fix it.',
        'How did you decide it was worth your time?',
        'I saw classmates entering the same information twice. I asked where the duplicate form came from, then got approval to remove it and checked that signups still worked.',
      ),
      scene(
        'Set priorities',
        'How do you choose between two urgent tasks?',
        'What do you tell the person whose request has to wait?',
        'I check who is blocked and what happens if we wait. Last week I fixed a login problem first and agreed on a later time for the weekly report.',
      ),
    ],
  },
  work: {
    label: 'At work',
    partner: 'Colleague',
    scenes: [
      scene(
        'Clarify a request',
        'The client wants a better dashboard by Friday. Where should we start?',
        'We can only change one thing this week. How will we decide?',
        'I would ask which decision the dashboard needs to support. If the client checks overdue orders each morning, we could show those first and test the change on Thursday.',
      ),
      scene(
        'Renegotiate a deadline',
        'Can we deliver the whole project tomorrow?',
        'Our customer has already booked a demo. What can we show?',
        'We can show the sign-up flow tomorrow. The reporting screen still needs testing, so I would deliver that on Friday. Would a working sign-up demo meet the immediate need?',
      ),
      scene(
        'Give a concise update',
        'I have a minute before my next call. Where are we on the launch?',
        'Is there a decision you need from me today?',
        'The page is ready, but we need approval on the price. If you confirm it by noon, I can publish before the afternoon call.',
      ),
      scene(
        'Respond to criticism',
        'Your report was hard to follow. Can we talk about it?',
        'I need something I can share with the whole team. What will you change?',
        'Thanks for flagging that. Which section slowed you down? I can move the recommendations to the first page and link to the detailed figures.',
      ),
      scene(
        'Hand over a task',
        'I am covering for you tomorrow. What do I need to know?',
        'What should I do if the customer calls before lunch?',
        'Please check the delivery list at ten. If an order is missing, call the warehouse before replying to the customer. I have left the contact details in the shared file.',
      ),
      scene(
        'Ask for help',
        'I can spare ten minutes. What are you stuck on?',
        'What have you tried so far?',
        'The totals in these two reports differ. I checked the dates and found one extra row. Could you help me confirm which report should include it?',
      ),
      scene(
        'Disagree respectfully',
        'I think we should cancel our weekly check-in. What do you think?',
        'How could we test that idea without losing important updates?',
        'I agree that the meeting takes too long. I would keep ten minutes for blockers and move routine updates into a shared note. We could try it for two weeks.',
      ),
      scene(
        'Close a meeting',
        'We have heard a lot of ideas. Can you wrap this up?',
        'Who will own the next step, and when will we hear back?',
        'We agreed to test one change before spending more. I will send a draft this afternoon. Could you collect feedback from two users by Thursday?',
      ),
    ],
  },
  everyday: {
    label: 'Everyday',
    partner: 'Friend',
    scenes: [
      scene(
        'Listen before advising',
        'I worked so hard for that interview and still got rejected.',
        'I keep going over my answers. Can we talk for a minute?',
        'That sounds disappointing after so much preparation. Do you want to tell me what happened, or would you prefer a break from thinking about it?',
      ),
      scene(
        'Change plans kindly',
        'Can we meet tonight? I was looking forward to catching up.',
        'I am away this weekend. What else could work?',
        'I was looking forward to it too. I need to finish an assignment tonight. Could we have a short call now and meet on Monday instead?',
      ),
      scene(
        'Make a recommendation',
        'I want a new hobby that does not cost much. Any ideas?',
        'I only have fifteen minutes most evenings. How could I start?',
        'Try taking photos on your phone. You could pick one colour and find three examples on your evening walk. What do you enjoy noticing when you go out?',
      ),
      scene(
        'Set a boundary',
        'Could I borrow your laptop for the whole weekend?',
        'I really need to finish my assignment. Is there any way you could help?',
        'I need my laptop for work this weekend, so I cannot lend it out. You could use it here for an hour this afternoon if that helps.',
      ),
      scene(
        'Repair a misunderstanding',
        'I thought we agreed to meet at six. I have been waiting here.',
        'How can we avoid this mix-up next time?',
        'I am sorry I left you waiting. I had seven in my calendar and should have checked. I can be there in ten minutes. Does that still work for you?',
      ),
      scene(
        'Share a small story',
        'What happened this week that made you smile?',
        'Why did that moment stay with you?',
        'I was rushing to catch a bus when a stranger waved to the driver for me. It was a tiny gesture, but it changed the mood of my whole morning.',
      ),
      scene(
        'Welcome someone new',
        'I have just moved here and I do not know anyone yet.',
        'I feel awkward walking into a group alone. What could I do?',
        'I remember how strange my first week felt. A few of us go for tea after class. Would you like to walk over with me tomorrow?',
      ),
      scene(
        'Find a compromise',
        'I like playing music at night, but you need quiet. What would work for us?',
        'What if you have an exam the next morning?',
        'I enjoy the music too, but I study best in silence. Could we keep the speakers on until nine and use headphones after that?',
      ),
    ],
  },
  presentation: {
    label: 'Presenting',
    partner: 'Audience member',
    scenes: [
      scene(
        'Open with a problem',
        'Why should we care about the problem your project solves?',
        'Who would notice the difference first?',
        'Imagine waiting in a queue only to discover you brought the wrong document. Our checklist tells visitors what to bring before they leave home.',
      ),
      scene(
        'Explain without jargon',
        'Can you explain a tool you use to someone who has never seen it?',
        'Could you give a simple example from everyday life?',
        'A shared calendar works like a timetable everyone can update. If I move a meeting, the new time appears for everyone who was invited.',
      ),
      scene(
        'Make a case',
        'What is one change our college should try next term?',
        'How would you know whether it worked?',
        'I would keep one study room open an hour later. Students with evening jobs could use it after work. We could count visits for a month before extending the hours permanently.',
      ),
      scene(
        'Answer a sceptic',
        'Why try a new process when the old one still works?',
        'What could go wrong with your suggestion?',
        'The current process works for small groups, but names get missed when a class is full. I would test a shared list in one class and keep the paper copy for a week.',
      ),
      scene(
        'Tell a story with a point',
        'Can you share a moment that changed your opinion?',
        'How would you apply that lesson to our team?',
        'I once spent a week building a feature nobody used. A ten-minute conversation revealed the real problem. Now I ask someone to walk me through their day before I design a solution.',
      ),
      scene(
        'Describe a result',
        'Attendance rose from 20 to 30 after we changed the meeting time. What does that tell us?',
        'Could anything else have caused the change?',
        'Ten more people attended after the switch. The time may have helped, but we also sent reminders. I would check the next few meetings before drawing a conclusion.',
      ),
      scene(
        'Recover your thread',
        'We lost the audio for a moment. Could you recap your proposal?',
        'Could you sum up the most important point in one sentence?',
        'The main idea is to shorten the queue. A separate desk for quick questions would leave the main desk free for longer requests. We can test it on Monday.',
      ),
      scene(
        'Finish with an ask',
        'What would you like us to do after this talk?',
        'What can we do today if we have no extra budget?',
        'Try a two-minute check-in with a partner before the next meeting. Ask what is unclear and bring one question back to the group.',
      ),
    ],
  },
};
