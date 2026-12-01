// Original, fictional examples of natural everyday usage, not quotations from real people.
const parse=text=>text.trim().split('\n').map(row=>row.split('|'));
const phrases=(band,text)=>parse(text).map(([text,meaning,situation,context,example,register],i)=>({id:'life-'+band+'-'+i,band,text,meaning,situation,context,example,register}));
export const LIFE_EXPRESSIONS=[
...phrases(0,`
Sounds good.|Agree to a suggestion.|Making plans|When a friend suggests a time or place.|Sounds good! I'll meet you outside the cinema at six.|Casual
No worries.|Reassure someone that a problem is minor.|Friendship|When someone apologizes for a small inconvenience.|No worries, I can wait another ten minutes.|Casual
Could you help me?|Politely request assistance.|Shopping|When you cannot find something in a shop.|Could you help me find a jacket in my size?|Neutral
Let me check.|Ask for time to verify information.|Travel|Before confirming a departure time.|Let me check whether the last bus has left.|Neutral
I'm not sure.|Express uncertainty honestly.|Everyday chat|When you do not know an answer.|I'm not sure whether the restaurant is open on Sundays.|Neutral
That's great news!|Show happiness about someone's success.|Family|When a relative shares good news.|That's great news! I'm so glad you passed your exam.|Casual
Take your time.|Tell someone they do not need to hurry.|Friendship|When a person needs time to get ready or answer.|Take your time; I'll wait downstairs.|Neutral
What do you mean?|Ask someone to explain an unclear statement.|Everyday chat|When you genuinely do not understand what someone said.|What do you mean when you say the tickets are sold out?|Neutral
I'd love to.|Accept an invitation enthusiastically.|Social plans|When someone invites you to an activity you want to join.|I'd love to come to your birthday dinner.|Casual
I'm afraid I can't.|Politely decline a request or invitation.|Social plans|When you are unavailable and want to refuse gently.|I'm afraid I can't join you tonight; I have an exam tomorrow.|Neutral
That makes sense.|Show that you understand the reason.|Family|When someone explains a decision.|That makes sense; the earlier train will avoid the traffic.|Neutral
How about...?|Suggest an option.|Leisure|When planning something together.|How about going for a walk after dinner?|Casual
It's up to you.|Let another person make a choice.|Eating out|When you are happy with either option.|It's up to you whether we order pizza or noodles.|Casual
I'll get back to you.|Promise to reply after checking.|College|When you need to confirm your availability.|I'll get back to you after I check my class schedule.|Neutral
By the way...|Introduce a related or new topic.|Friendship|When remembering something else during a conversation.|By the way, did you receive the photos from our trip?|Casual
I appreciate it.|Express gratitude.|Everyday help|When someone does something helpful.|Thanks for dropping me home. I appreciate it.|Neutral
Give me a moment.|Ask someone to wait briefly.|Travel|When finding a ticket or information.|Give me a moment; my ticket is on my phone.|Neutral
Let's keep in touch.|Suggest staying connected.|Meeting people|When saying goodbye to someone you enjoyed meeting.|It was lovely meeting you at the workshop. Let's keep in touch.|Neutral
I see what you mean.|Show that you understand another viewpoint.|Friendship|When someone explains how they feel.|I see what you mean about the noise in your new flat.|Neutral
Never mind.|Withdraw a small request or concern.|Home|When a request is no longer necessary.|Never mind, I found the keys in my bag.|Casual
I'm on my way.|Tell someone you have started travelling to them.|Travel|When someone is waiting for you.|I'm on my way; I should reach the station in fifteen minutes.|Casual
That works for me.|Accept a proposed arrangement.|College|When a classmate suggests a suitable study time.|That works for me; let's revise at the library at four.|Neutral
Could you say that again?|Ask for repetition politely.|Public places|When you did not hear an announcement or instruction.|Could you say that again? I couldn't hear the platform number.|Neutral
It was nice meeting you.|End a first meeting warmly.|Social events|When leaving after meeting someone new.|It was nice meeting you; I hope you enjoy the rest of the festival.|Neutral`),
...phrases(1,`
The main point is...|Identify the most important idea.|Family discussion|When a discussion has become distracted by details.|The main point is that we want everyone to enjoy the holiday.|Neutral
What I mean is...|Clarify the intended meaning of a previous statement.|Friendship|When someone interprets your words differently from what you intended.|What I mean is that I'd prefer a quiet evening, not that I dislike your friends.|Neutral
In simple terms...|Explain a complex idea in accessible language.|College|When helping someone understand an unfamiliar concept.|In simple terms, interest is the extra money you pay for borrowing.|Neutral
I can relate to that.|Show that you share a similar experience.|Friendship|When someone describes a difficulty you have also experienced.|I can relate to that; I felt nervous on my first day at college too.|Neutral
I'd rather...|State a preference without attacking another choice.|Leisure|When choosing between two activities.|I'd rather watch a film at home than go out in this rain.|Neutral
As far as I know...|Give information while acknowledging uncertainty.|Travel|When you believe something is true but have not confirmed it.|As far as I know, the museum closes at five.|Neutral
That reminds me...|Connect what someone says to a related memory.|Everyday chat|When a topic brings another experience to mind.|That reminds me of the time we missed our train in Mumbai.|Casual
I didn't mean it that way.|Correct an unintended impression.|Relationships|When a remark has hurt or confused someone.|I didn't mean it that way; I was worried about your journey home.|Neutral
On the other hand...|Introduce a contrasting consideration.|Shopping|When weighing two benefits or drawbacks.|The cheaper phone has a good camera. On the other hand, its battery is smaller.|Neutral
For instance...|Provide a concrete example.|College|When explaining an idea that needs illustration.|Some habits save money. For instance, cooking lunch at home costs less than ordering in.|Neutral
I'm leaning towards...|Express a tentative preference.|Travel|When comparing options before a final decision.|I'm leaning towards taking the train because we can avoid the traffic.|Neutral
I see your point, but...|Acknowledge another view before disagreeing.|Family|When you have a different opinion and want to remain respectful.|I see your point, but I think we should ask Grandma what she prefers.|Neutral
To be fair...|Add a consideration that balances criticism.|Friendship|When a person is being judged without the full context.|To be fair, he arrived late because his bus broke down.|Neutral
It turns out that...|Introduce an unexpected discovery.|Storytelling|When an event reveals something you did not expect.|It turns out that the book I was looking for was already at home.|Neutral
I'm glad you brought that up.|Welcome a useful topic or concern.|Relationships|When someone raises something worth discussing.|I'm glad you brought that up; we haven't talked about how to split the rent.|Neutral
Let me put it another way.|Rephrase an explanation for clarity.|Teaching|When your first explanation was confusing.|Let me put it another way: a password is like a key to your account.|Neutral
Would you mind if...?|Ask permission politely.|Public places|When your action may affect another person.|Would you mind if I opened the window?|Polite
I could use some help.|Admit that assistance would be useful.|Home|When a task feels difficult to manage alone.|I could use some help carrying these groceries upstairs.|Neutral
Let's figure it out.|Suggest solving a problem together.|Everyday problems|When something unexpected needs a shared solution.|We've missed the bus. Let's figure it out and find another route.|Casual
I hadn't thought of that.|Recognize a new idea.|College|When another person offers an overlooked suggestion.|I hadn't thought of that; studying in the morning might work better.|Neutral
That's not quite what I expected.|Express surprise without immediate judgment.|Shopping|When the result differs from your expectation.|That's not quite what I expected; the shirt looks darker in person.|Neutral
In the meantime...|Describe what can happen while waiting.|Home|When another activity must finish first.|The rice needs another ten minutes. In the meantime, I'll set the table.|Neutral
I owe you an apology.|Acknowledge that you should apologize.|Relationships|When you realize your behavior caused hurt.|I owe you an apology for interrupting you yesterday.|Neutral
Let's agree on a time.|Suggest deciding a clear arrangement.|Social plans|When a plan is still vague.|Let's agree on a time for our Sunday cricket match.|Neutral`),
...phrases(2,`
I wouldn't rule it out.|Keep an option open without committing.|Travel|When an alternative might still be worthwhile.|I wouldn't rule it out; a night bus could save us a hotel stay.|Neutral
There's more to it than that.|Indicate that a situation is more complex.|Family|When a problem is being oversimplified.|There's more to it than that; my sister has been caring for our grandparents as well as studying.|Neutral
I can see where you're coming from.|Recognize the reasoning or feelings behind a view.|Relationships|When disagreeing while acknowledging someone's perspective.|I can see where you're coming from, but I need some time to think about moving out.|Neutral
It boils down to...|Identify the essential factor.|Shopping|When simplifying a decision with many details.|It boils down to whether we want a cheaper phone or a longer-lasting one.|Neutral
I wouldn't read too much into it.|Advise against drawing an excessive conclusion.|Friendship|When someone overinterprets a small signal.|She hasn't replied yet, but I wouldn't read too much into it; she may be travelling.|Neutral
All things considered...|State a conclusion after weighing circumstances.|Travel|When several competing factors matter.|All things considered, staying near the station is worth the extra cost.|Neutral
That was a blessing in disguise.|Describe an apparent setback that produced a benefit.|Personal growth|When reflecting on an unexpected positive outcome.|Missing the flight was a blessing in disguise; I got to spend another day with my family.|Informal
I'm trying to strike a balance.|Explain an attempt to manage competing needs.|Daily routine|When discussing responsibilities and personal interests.|I'm trying to strike a balance between preparing for exams and making time for music.|Neutral
Let's not jump to conclusions.|Discourage premature judgment.|Relationships|When facts are incomplete.|Let's not jump to conclusions until we've heard both sides of the argument.|Neutral
I take your point.|Accept the validity of part of an argument.|Discussion|When someone makes a reasonable objection.|I take your point about the cost, although I still prefer the direct flight.|Neutral
It's a matter of perspective.|Explain that interpretations can differ.|Everyday debate|When people view an experience differently.|Some people find living alone lonely; others find it peaceful. It's a matter of perspective.|Neutral
I stand corrected.|Admit that a previous statement was wrong.|Everyday chat|When someone gives reliable information correcting you.|I stand corrected; the pharmacy actually closes at nine, not eight.|Neutral
It's not set in stone.|Indicate that a decision can still change.|Social plans|When an arrangement remains flexible.|The picnic date isn't set in stone; we can change it if the weather is bad.|Informal
I don't want to overstep.|Signal respect for someone's personal boundaries.|Friendship|Before offering unsolicited advice on a sensitive matter.|I don't want to overstep, but would you like to talk about what's bothering you?|Neutral
The last thing I want is...|Emphasize an outcome you want to avoid.|Relationships|When explaining a concern about a possible misunderstanding.|The last thing I want is for you to feel excluded from the family gathering.|Neutral
A silver lining.|A positive aspect of a difficult situation.|Personal growth|When noticing a benefit without denying a setback.|The silver lining of my cancelled trip was having extra time with my parents.|Neutral
For what it's worth...|Offer an opinion modestly, without insisting.|Friendship|When someone is deciding and your view might help.|For what it's worth, I think you handled that disagreement calmly.|Neutral
I wouldn't put it past him.|Say that someone's behavior would not surprise you.|Casual chat|When discussing a plausible action, often playfully or critically.|I wouldn't put it past him to organize a surprise party without telling us.|Informal
It goes without saying...|Introduce something considered obvious or agreed.|Family|When reinforcing an important shared expectation.|It goes without saying that we'll help if you need a lift to the hospital.|Neutral
I have mixed feelings about it.|Express simultaneous positive and negative feelings.|Personal decisions|When a choice brings both excitement and concern.|I have mixed feelings about moving away for college; I'm excited, but I'll miss home.|Neutral
Let's give it some thought.|Suggest reflection before deciding.|Family finances|When a decision has significant consequences.|Let's give it some thought before we spend our savings on a new car.|Neutral
That's a fair assessment.|Recognize a reasonable evaluation.|Feedback|When someone gives balanced criticism.|That's a fair assessment; I spoke too quickly during my introduction.|Neutral
In retrospect...|Reflect on an event with hindsight.|Storytelling|When explaining what you learned from a past choice.|In retrospect, I should have booked the tickets before the holiday rush.|Neutral
I'd like to play devil's advocate.|Explore an opposing argument for discussion.|Debate|When testing an idea rather than necessarily disagreeing with it.|I'd like to play devil's advocate: would banning phones in class make students less distracted?|Neutral`)
];
const q=(id,title,when,pattern,situation,example,reply)=>({id,title,when,pattern,situation,example,reply});
export const LIFE_QUESTIONS=[
q('life-clarify','Clarification','When directions or instructions are unclear.','Do you mean [specific detail]?','Travel','Do you mean I should get off at the next stop?','Yes, get off after the bridge.'),
q('life-open','Open-ended','When you want a fuller answer rather than yes or no.','What was [experience] like?','Friendship','What was your first day at college like?','I was nervous at first, but I met a friendly group.'),
q('life-follow','Follow-up','When a person mentions something you want to understand better.','You mentioned [detail]. What happened next?','Storytelling','You mentioned losing your luggage. How did you find it?','The station staff found it on another train.'),
q('life-preference','Preference','When choosing an activity or understanding tastes.','Would you prefer [option A] or [option B]?','Eating out','Would you prefer eating at home or trying the new café?','Let’s try the café.'),
q('life-empathy','Empathetic check-in','When someone appears upset or shares a difficulty; let them decline.','How are you feeling about [situation]?','Relationships','How are you feeling about moving away from home?','Excited, but a little anxious.'),
q('life-info','Information-seeking','When you need a specific fact.','Where / when / how much is [thing]?','Shopping','How much does it cost to repair this watch?','It depends on whether it needs a new battery.'),
q('life-permission','Permission','Before doing something that affects another person.','Would you mind if I [action]?','Public places','Would you mind if I sat here?','Not at all; the seat is free.'),
q('life-invite','Invitation','When you want someone to join an activity.','Would you like to [activity]?','Social plans','Would you like to join us for cricket this Sunday?','Sure, what time are you playing?'),
q('life-reason','Reasoning','When you want to understand a choice without judging.','What made you decide to [action]?','Personal interests','What made you decide to learn guitar?','I wanted to play my favorite songs.'),
q('life-opinion','Opinion','When inviting someone to share their own view.','What do you think about [topic]?','Everyday debate','What do you think about taking a gap year after college?','It could be useful if you have a clear plan.'),
q('life-confirm','Confirmation','After hearing information, to verify a detail.','Just to check, [summary], right?','Appointments','Just to check, my appointment is on Thursday at ten, right?','Yes, please arrive ten minutes early.'),
q('life-advice','Advice-seeking','When you value another person’s experience.','What would you suggest if [situation]?','Personal growth','What would you suggest if I get nervous before a performance?','Try rehearsing in front of a friend first.'),
q('life-hypothetical','Hypothetical','When exploring possibilities or having a playful conversation.','If you could [possibility], what would you [action]?','Leisure','If you could visit any country, where would you go?','Japan, because I love the food and scenery.'),
q('life-reflect','Reflective','When someone wants to look back on an experience.','What did you learn from [event]?','College','What did you learn from living in a hostel?','I learned how to manage my time and money.'),
q('life-support','Offer of help','When someone seems to need assistance; avoid assuming.','Would it help if I [action]?','Family','Would it help if I picked up the groceries today?','Yes, that would save me a trip.'),
q('life-alternatives','Alternatives','When the original plan cannot work.','What else could we [action]?','Travel','What else could we do if the train is cancelled?','We could check the bus timetable.'),
q('life-boundaries','Boundary-checking','Before discussing a sensitive or private subject.','Are you comfortable talking about [topic]?','Friendship','Are you comfortable talking about what happened yesterday?','Not right now, but thanks for asking.'),
q('life-smalltalk','Conversation starter','When meeting someone new in a relaxed setting.','How do you know [person / place]?','Social events','How do you know the birthday host?','We were classmates in school.'),
q('life-feedback','Actionable feedback','After sharing work, performing or practising a skill.','What is one thing I could improve about [activity]?','Creative interests','What is one thing I could improve about my singing performance?','Try making the quieter lines easier to hear.'),
q('life-priority','Priorities','When you must choose between competing needs.','Which matters more to you, [A] or [B]?','Shopping','Which matters more to you, comfort or price?','Comfort, because I walk to college every day.'),
q('life-evidence','Evidence-seeking','When you need to check whether information is reliable.','How did you find out that [claim]?','Everyday media','How did you find out that the concert has been cancelled?','The organizer posted an update on their official page.'),
q('life-constructive','Collaborative problem-solving','When two people need a mutually acceptable solution.','How could we make [situation] work for both of us?','Shared living','How could we make our study and sleep schedules work for both of us?','We could agree on quiet hours after ten.'),
q('life-expectations','Expectation-setting','Before beginning a shared task or arrangement.','What would you like me to [action]?','Work','What would you like me to cover in tomorrow’s update?','Focus on the customer feedback and the next steps.'),
q('life-next','Next steps','When ending a discussion with a clear arrangement.','What should we do next, and when?','Social plans','What should we book first for our weekend trip?','Let’s book the train tickets tonight.')
];
const usage=parse(`
notice|Travel|I noticed my wallet was missing as I stepped off the bus.
share|Friendship|Can you share the photos from our picnic?
invite|Social plans|I'll invite my neighbors to our Diwali dinner.
answer|College|I couldn't answer the last question in my exam.
decide|Family|We need to decide where to celebrate Mum's birthday.
describe|Travel|Can you describe the hotel entrance so I can find it?
suggest|Eating out|I suggest we try the dosa place near the station.
repeat|Phone calls|Could you repeat your address? The connection is poor.
polite|Shopping|The customer was polite even though the order was wrong.
honest|Friendship|Be honest with me: does this jacket suit me?
patient|Family|Please be patient while Grandpa gets ready.
compare|Shopping|Let's compare the prices of these two washing machines.
clear|Travel|Your directions were clear, so I found the house easily.
support|Relationships|My parents support my decision to study music.
offer|Everyday help|A stranger offered to help me carry my suitcase.
arrange|Social plans|We arranged a picnic for Sunday morning.
confirm|Appointments|Could you confirm my dentist appointment for tomorrow?
available|Friendship|Are you available for a call after dinner?
habit|Daily routine|I have a habit of checking my phone before breakfast.
example|College|Our teacher gave an example using a bus ticket.
opinion|Leisure|What's your opinion of the film we watched yesterday?
follow|Cooking|I couldn't follow the recipe because the instructions were unclear.
change|Travel|Let's change our travel plans because of the heavy rain.
purpose|Family|The purpose of our visit is to surprise Grandma.
effort|Personal growth|It took a lot of effort to learn that song on guitar.
focus|College|I need to focus on my exam instead of scrolling through reels.
trust|Friendship|I trust her because she always keeps her promises.
respect|Relationships|I respect your choice even though I would decide differently.
help|Travel|Can you help me lift this suitcase onto the train?
need|Shopping|I need a new charger before my trip.
choose|Eating out|Let's choose a restaurant everyone can afford.
reason|Family|The reason I'm late is that the bus broke down.
improve|Personal growth|I want to improve my English before travelling abroad.
explain|Home|Could you explain how to use the washing machine?
listen|Friendship|Listen to what she is saying before giving advice.
practice|Leisure|I practice guitar every evening after dinner.
remember|Family|I remember visiting this beach with my parents.
comfortable|Travel|These shoes are comfortable enough for a long walk.
agree|Social plans|I agree that we should leave early to avoid traffic.
prepare|Home|I'll prepare dinner before our guests arrive.
adapt|Travel|We had to adapt our plans when the train was cancelled.
reflect|Personal growth|I reflect on my mistakes after every singing rehearsal.
relevant|Shopping|Please send only the details relevant to the flat rental.
specific|Friendship|Can you give me a specific time to meet outside the cinema?
assertive|Public places|I tried to be assertive but polite when someone cut the queue.
credible|Everyday media|I looked for a credible source before sharing the news with my family.
acknowledge|Relationships|I should acknowledge that my joke upset my friend.
interpret|Everyday chat|My friend interpreted my short text as a sign that I was angry.
evaluate|Shopping|We need to evaluate both apartments before signing the lease.
consistent|Fitness|She has been consistent with her morning walks since January.
compromise|Family|We reached a compromise: we'll visit both families over the holidays.
collaborate|Creative interests|My friend and I collaborate on songs during weekends.
initiative|College|She took the initiative to organize a farewell party for our class.
objective|Fitness|My main objective is to run five kilometres without stopping.
resourceful|Travel|My sister was resourceful when she found us a place to stay after our hotel cancelled.
considerate|Shared living|It was considerate of my roommate to turn off the music while I studied.
distinguish|Everyday media|It's important to distinguish an advertisement from an independent review.
anticipate|Travel|We anticipate heavy traffic during the festival, so we'll leave early.
summarize|Friendship|Could you summarize the film without spoiling the ending?
negotiate|Shopping|I tried to negotiate the price of a second-hand bicycle.
facilitate|Community|The library provides a quiet space to facilitate group study.
emphasize|Family|Mum emphasized that we should call when we reached home.
convincing|Everyday debate|My brother gave a convincing reason for adopting a dog.
approach|Personal growth|I tried a different approach to learning difficult guitar chords.
feedback|Creative interests|I asked my friend for feedback on the song I recorded.
awareness|Daily routine|The trip increased my awareness of how much plastic we use.
precise|Cooking|The recipe gives precise measurements for each ingredient.
engaging|Leisure|The guide told such engaging stories that we forgot how far we'd walked.
clarify|Travel|Could you clarify whether breakfast is included in the hotel price?
concise|Messaging|I sent a concise message explaining why I would be late.
perspective|Relationships|Try to see the disagreement from your sister's perspective.
constructive|Creative interests|My friend gave constructive feedback on my singing without being harsh.
coherent|College|Even though I was nervous, I managed to give a coherent explanation in class.
empathy|Friendship|She showed empathy when I told her about my failed exam.
resilient|Personal growth|My cousin remained resilient after missing out on the college she wanted.
prioritise|Daily routine|I need to prioritise sleep instead of watching another episode.
transparent|Shared living|Let's be transparent about how much each of us can pay toward rent.
context|Storytelling|Without knowing the context, I misunderstood my friend's joke.
insight|Travel|Living in a village gave me insight into a different way of life.
accountable|Family|I agreed to be accountable for booking the family's train tickets.
discern|Everyday media|It's hard to discern whether a viral video has been edited.
concede|Family|I concede that driving overnight would be too tiring.
reconcile|Relationships|We tried to reconcile our different plans for the holiday.
cogent|Everyday debate|My sister made a cogent case for choosing public transport.
succinct|Messaging|Give me a succinct explanation of what happened at the station.
corroborate|Everyday media|Two independent reports corroborate the story about the cancelled concert.
delineate|Shared living|We agreed to delineate our responsibilities for cleaning the flat.
extrapolate|Personal growth|Don't extrapolate from one bad test result and assume you'll always fail.
qualify|Everyday debate|I'd qualify that recommendation: the trail is safe in dry weather.
ambiguous|Messaging|His ambiguous text left me wondering whether the dinner was still on.
implicit|Relationships|There was an implicit understanding that we wouldn't discuss the surprise party.
explicit|Shared living|We made the quiet-hours rule explicit when our new roommate moved in.
reciprocal|Friendship|Our friendship is reciprocal; we both make an effort to stay in touch.
tenable|Personal decisions|Living alone isn't a tenable option for me until I can afford the rent.
salient|Shopping|The most salient difference between the two bikes is their weight.
judicious|Family finances|Judicious spending helped us save enough for a family holiday.
discourse|Community|The library hosted a public discourse on improving local parks.
rationale|Personal decisions|My rationale for taking a gap year is to gain practical experience.
inference|Everyday chat|I made the wrong inference from her silence; she was simply tired.
contingency|Travel|We set aside extra money as a contingency in case our flight was delayed.
equivocal|Social plans|His equivocal answer left us unsure whether he would attend the wedding.
pertinent|Appointments|I asked a pertinent question about the appointment cancellation policy.
discrepancy|Shopping|I noticed a discrepancy between the menu price and the final bill.
compelling|Leisure|The documentary told a compelling story about life in the mountains.
meticulous|Cooking|Grandma is meticulous about measuring ingredients when baking.
contextualize|Everyday media|The article helped contextualize the photograph of the crowded railway station.
artful|Storytelling|Her artful storytelling made an ordinary bus ride sound hilarious.
discernible|Personal growth|There was a discernible improvement in my voice after a month of practice.
substantiate|Everyday media|Can you substantiate that rumor with a reliable source before we share it?
nuance|Relationships|I missed the nuance in her joke because I didn't know the backstory.
pragmatic|Travel|Taking a bus instead of waiting for the delayed train was a pragmatic decision.
synthesize|College|For my assignment, I had to synthesize ideas from three different books.
trade-off|Shopping|The trade-off with a cheaper flat is a longer commute.
articulate|Relationships|I struggled to articulate why I felt hurt during our conversation.
consensus|Family|We finally reached a consensus on where to spend the holidays.
persuasive|Community|Her persuasive speech convinced the neighbors to start a recycling drive.
elaborate|Friendship|Could you elaborate on what you enjoyed most about the concert?
proactive|Travel|We were proactive and checked the weather before leaving for the trek.
intentional|Daily routine|I'm making an intentional effort to put my phone away during dinner.
mitigate|Travel|We carried umbrellas to mitigate the inconvenience of the rain.
`);
export const WORD_USAGE=Object.fromEntries(usage.map(([word,situation,example])=>[word,{situation,example}]));
const grammar=parse(`
did|Weekend plans|Do you want to come with us?~Does your sister like cricket?~Did you watch the match yesterday?
have|Home and travel|I have a spare key.~She has already packed her suitcase.~We had dinner before leaving.
could|Everyday requests|Can you open this jar?~Could you tell me where the bus stop is?~I could swim when I was ten.
would|Personal choices|I'll call you when I get home.~I would travel more if I had the money.~Would you like some tea?
perfect|Daily activities|I've been learning guitar for two months.~She has been waiting for the bus since eight.
past-perfect|Storytelling|The train had left before we reached the station.~I had been studying for hours when my friend called.
should|Advice and possibilities|You should carry a jacket.~We must leave by six.~It might rain this evening.
modal-perfect|Reflecting on decisions|I could have taken the earlier bus.~I would have joined you if I'd known.~I should have checked the ticket first.
articles|Shopping and home|I bought a book yesterday.~She ate an orange.~The book is on my desk.
prepositions|Friends and routines|I've known him for five years.~I've lived here since 2021.
agreement|Daily routine|My brother walks to college.~My friends walk to college.
conditional|Social plans|If it rains, we'll watch a movie at home.~If you're free, I'll meet you after class.
questions|Travel and conversation|Where did you stay on holiday?~What do you like to do on weekends?~When does the last bus leave?
negative|Everyday explanations|I did not hear the announcement.~She does not eat meat.
`);
export const GRAMMAR_USAGE=Object.fromEntries(grammar.map(([id,situation,sentences])=>[id,{situation,examples:sentences.split('~')}]));

export const SOUND_USAGE={
 'th-voiceless':{situation:'Shopping',sentence:'I think three of these shirts will be enough.'},
 'th-voiced':{situation:'Travel',sentence:'Those are the tickets we need for this train.'},
 v:{situation:'Social plans',sentence:'We visited a very lovely village last weekend.'},
 w:{situation:'Travel',sentence:'We will wait for the bus near the water fountain.'},
 f:{situation:'Shopping',sentence:'Five friends bought fresh fruit for the picnic.'},
 r:{situation:'Directions',sentence:'Turn right at the roundabout and cross the road.'},
 l:{situation:'Leisure',sentence:'Let’s take a long walk around the lake.'},
 sh:{situation:'Family',sentence:'She should check the shopping list before leaving.'},
 s:{situation:'Appointments',sentence:'See you at six outside the cinema.'},
 ch:{situation:'Eating out',sentence:'Which chicken dish would you choose for lunch?'},
 ee:{situation:'Travel',sentence:'Please keep these three seats free for my friends.'},
 ih:{situation:'Social plans',sentence:'Sit with me while we finish this drink.'},
 ae:{situation:'Travel',sentence:'I packed a black bag and a map for the trip.'},
 eh:{situation:'Friendship',sentence:'Let’s meet at ten near the entrance.'},
 oo:{situation:'Shopping',sentence:'Could you choose two blue mugs for the kitchen?'},
 uh:{situation:'College',sentence:'I took a good book from the library.'}
};
