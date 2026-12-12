;(function({add,cards,quiz,pick}){
const logic=(...args)=>cards('LR',...args)
logic('family','Family trees','Read the chain from the named person. Draw one row per generation and follow each relationship. Use only stated genders.','A sibling stays on the same row. A parent moves up one row.',[
['My mother’s only brother is my…','Uncle','Father','Cousin','Nephew','The brother is in the generation above you, on your mother’s side.'],
['Asha is Ravi’s sister. Ravi is Neel’s father. Asha is Neel’s…','Aunt','Mother','Grandmother','Sister','Move up to Neel’s father, then sideways to his sister.'],
['Mira’s daughter has a son named Raj. Raj is Mira’s…','Grandson','Son','Nephew','Brother','The chain goes down two generations. Raj is male.'],
['My sister’s daughter is my…','Niece','Aunt','Cousin','Granddaughter','Your sister is on your row. Her daughter is one generation below.']])
logic('syllogism','Syllogisms','Draw a small circle inside a larger one for “all”. Use a dot for “some” and separate circles for “no”. Test what must hold in every drawing.','An overlap is possible unless ruled out. Possible does not mean certain.',[
['All poets are readers. Some poets are teachers. What follows?','Some readers are teachers','All readers teach','No teachers read','Every teacher is a poet','The teacher who is a poet must also be a reader.'],
['No oak is a fern. All silver trees are oaks. What must hold?','No silver tree is a fern','Every oak is silver','Some ferns are oaks','All ferns are silver','The whole silver-tree circle lies inside oaks, away from ferns.'],
['Some writers run. Some runners sing. Must any writer sing?','It is possible but uncertain','Yes, always','No, impossible','Only if all writers run','The two statements can involve different runners. The two dots need not coincide.'],
['All maps are prints. All prints are objects. Which is certain?','All maps are objects','All prints are maps','Some maps exist','No objects are prints','Containment is transitive. Neither premise requires maps to exist.']])
logic('inequality','Inequality chains','Read the chain in one direction. A strict sign makes the combined inequality strict. A reversal can leave the endpoints unordered.','A ≥ B ≥ C allows equality. A > B ≥ C does not.',[
['A > B ≥ C > D. Compare A and D.','A > D','A = D','A < D','Uncertain','All signs point the same way and at least one is strict.'],
['P ≤ Q = R ≤ S. What is guaranteed?','P ≤ S','P < S','P = S','P > S','All values could tie. A strict conclusion would go too far.'],
['M < N > P. Compare M and P.','Uncertain','M > P','M = P','M < P','Both can be smaller than N in either order. Try 1, 5, 2 and 3, 5, 2.']])
logic('arrange','Arrangement clues','Place definite positions first. Join immediate neighbours into a block and slide it into the free spaces. Check every clue again.','Use a single row from the observer’s left to right.',[
['Four face north. D is first from the left. A is immediately left of B. C is last. Who is third?','B','D','A','C','D and C occupy the ends. The A–B block fills the middle in that order.'],
['P, Q, R, S and T face north. R is in the middle. Q is just left of R. T is last and S is next to T. Who is first?','P','Q','R','S','Positions 2–5 are Q, R, S, T. The remaining person P is first. The five people are P, Q, R, S, T.'],
['P, Q, R and S face north. Q is second and P is just right of Q. S is left of Q. Who is last?','R','S','P','Q','The first three are S, Q and P. R takes the remaining spot.']])
logic('odd','Odd one out','Check the same property for every candidate. Prefer a rule shared by all but one and verify the exception.','Test category, function, letter gap or number property.',[
['Which number breaks the perfect-square rule?','48','16','25','49','16, 25 and 49 are 4², 5² and 7². 48 lies between 6² and 7².'],
['Which pair has a different forward letter gap?','G–K','B–E','F–I','M–P','The other gaps are three positions. G to K is four.'],
['Which figure has no straight sides?','Circle','Triangle','Rectangle','Hexagon','Only the circle has a continuously curved boundary.']])
logic('eliminate','Eliminate possibilities','Apply the most restrictive clue first. Cross off every option that violates it. Test the survivors against the next clue.','One contradiction is enough to remove an option.',[
['A two-digit even number has digit sum 9. Which fits?','36','45','64','81','Remove odd 45 and 81. The digits of 64 sum to 10. Only 36 fits.'],
['Which order has A before C and B immediately after C?','ACB','CAB','ABC','BCA','The required block is CB. A must precede it.'],
['A meeting is after Monday, before Friday and not next to Wednesday. Which listed day fits?','Wednesday','Tuesday','Thursday','Friday','Friday fails the boundary. Tuesday and Thursday are both next to Wednesday.']])
const V=(...args)=>cards('VARC',...args)
add('VARC','vocab','Words in context','Identify the tone and grammatical role, predict the missing meaning, then test it against the sentence. Use the word in your own sentence.','Recall a word from its definition as well as a definition from the word.',n=>{
 const [w,d,s]=pick(vocabulary,n),other=[7,17,31].map(k=>pick(vocabulary,n+k))
 return n%2?quiz('Which word means “'+d+'”?',w,other.map(x=>x[0]),s+' Here, '+w+' means '+d+'.'):quiz(s+' What does “'+w+'” mean?',d,other.map(x=>x[1]),w+' means '+d+'. Read the sentence again with that meaning.')
})
V('synonym','Synonyms','Replace the word in its sentence. Keep the part of speech, emotional tone and degree of intensity.','A related word may change the meaning.',[
['“A terse reply.” Which replacement is closest?','Brief','Friendly','Detailed','Delayed','Terse describes brevity, often with a blunt tone.'],
['“The figures are tentative.” Choose the closest word.','Provisional','Tiny','Certain','Misleading','Tentative means subject to confirmation or change.'],
['“A lucid explanation.” Pick a synonym for lucid.','Clear','Lengthy','Original','Formal','Lucid writing is easy to understand.'],
['“An arduous ascent.” Choose the closest word.','Demanding','Rapid','Unusual','Dangerous','Arduous stresses effort. Danger is not implied.']])
V('antonym','Antonyms','Define the word in your own words. Reverse its central property, keeping the same grammatical role.','Aim for the opposite on the same scale.',[
['Opposite of scarce in “scarce supplies”?','Abundant','Pricy','Useful','Hidden','Scarce means in short supply. Abundant means plentiful.'],
['Opposite of reluctant?','Willing','Uncertain','Cautious','Unready','Reluctance is hesitation to act. Willingness reverses it.'],
['Opposite of amplify in “amplify a signal”?','Weaken','Transmit','Record','Repeat','Amplify increases strength, so weaken reverses the change.']])
V('roots','Roots and affixes','Separate prefix, root and suffix. Make a provisional meaning, then verify it with context.','Re- can mean again, pre- means before and -able signals possibility.',[
['Which best explains “reconstruct”?','Build again','Destroy completely','Build first','Inspect quietly','Re- means again here. Construct means build.'],
['A prediction is made…','Before an event','Only after testing','At random','Against the rules','Pre- means before. The root dict relates to saying.'],
['A portable device is easy to…','Carry','Replace','Charge','Break','Port relates to carrying and -able indicates possibility.']])
V('confuse','Confusing word pairs','Determine what the blank does in the sentence. Recall a contrasting pair and substitute each word.','Affect is usually a verb. Effect is usually a noun.',[
['The heat may ___ concentration.','affect','effected','affects','effects','After may, use the base verb affect, meaning influence.'],
['The speaker hints. The listener can ___ the meaning.','infer','imply','impose','inhibit','Speakers imply. Listeners infer from evidence.'],
['The sauces ___ each other by balancing sweet and sour.','complement','compliment','implement','comment','Complement means complete or enhance. Compliment means praise.'],
['The principal explained the underlying ___.','principle','principal','principally','principals','The leader is a principal. A guiding rule is a principle.']])
V('idiom','Idioms and phrases','Read the situation, predict the intended action and then paraphrase the whole expression.','Learn a phrase with a situation where you would use it.',[
['“We need to cut corners to finish.” What is the risk?','Skipping necessary steps','Adding extra checks','Redesigning a room','Missing a train','Cutting corners saves time or money by reducing care.'],
['“Take the rumour with a pinch of salt.” What should you do?','Be sceptical','Spread it','Treat it as proof','Ignore all news','The speaker advises caution about believing the claim.'],
['“The launch is still up in the air.” It is…','Undecided','Airborne','Cancelled','Early','An outcome up in the air is unresolved.'],
['“Her comment broke the ice.” It…','Reduced initial tension','Ended the meeting','Insulted everyone','Changed the date','Breaking the ice helps people feel at ease.']])
V('phrasal','Phrasal verbs','Treat a verb plus its particle as a unit. Test the combined meaning in context.','With a separable verb, a pronoun goes in the middle, as in “put it off”.',[
['They put off the meeting. What happened?','It was postponed','It ended','It was recorded','It began','Put off means delay.'],
['She turned down the offer. She…','Declined it','Improved it','Explained it','Accepted it','Turn down an offer means reject it.'],
['We ran out of ink. We…','Used it all','Bought more','Spilled some','Changed brands','Run out of a supply means have none left.']])
V('collocate','Natural word combinations','Read the noun first. Recall the verb or adjective you normally encounter beside it. Memorise the whole pair.','Learn “reach a verdict” as one unit.',[
['The panel will ___ a decision.','make','do','build','perform','Make a decision is the standard pairing here.'],
['The report raises ___ concerns.','serious','heavy','tall','loud','Serious concerns expresses significant worry.'],
['Please ___ attention to the wording.','pay','make','do','earn','Pay attention to is a fixed expression.']])
V('grammar','Find the error','Locate the main subject, temporarily remove interrupting phrases, and match the finite verb to that subject.','The noun nearest the verb can be a distraction.',[
['The box of old keys ___ missing.','is','are','were','have','Box is singular. Remove “of old keys” to see the core sentence.'],
['Each of the applicants ___ a receipt.','has','have','having','are','Each takes a singular verb. The plural applicants is inside a prepositional phrase.'],
['The results of the test ___ surprising.','were','was','is','has','Results is the plural head noun. Test does not control the verb.'],
['Neither of these routes ___ safe in winter. Choose formal singular agreement.','is','are','have','being','Neither of two options takes singular agreement in this formal construction.']])
V('tense','Tense and timeline','Mark the reference time. Identify which event happened earlier, whether an action continues and whether a date is finished.','Past perfect looks back from a past reference point.',[
['By the time I arrived, the train ___ already left.','had','has','will have','is','Both events are past. The departure happened before my arrival.'],
['She ___ here since 2021 and still works here.','has worked','worked','had worked','will work','Since links a past start to a continuing present situation.'],
['We ___ the audit yesterday.','completed','have completed','complete','will complete','Yesterday is a finished past period. Use the simple past.']])
V('preposition','Preposition patterns','Look to the governing adjective or verb, then recall its usual preposition as part of a phrase.','Memorise “depend on”, “interested in” and “responsible for”.',[
['The outcome depends ___ timing.','on','of','by','at','Depend on introduces the deciding factor.'],
['She is proficient ___ Spanish.','in','by','to','from','Use proficient in with a language.'],
['The guide is responsible ___ safety.','for','of','from','with','Responsible for introduces a duty.']])
V('repair','Sentence repair','Identify the subject and intended meaning. Cut duplication, correct the grammar and read the whole sentence once more.','Keep the original meaning with the fewest necessary words.',[
['Improve “They returned back home.”','They returned home.','They left home.','They return back.','They were home.','Return already includes the idea of coming back.'],
['Repair “She enjoys reading, painting and to swim.”','She enjoys reading, painting and swimming.','She enjoys read, painting and swim.','She enjoyed swimming.','She enjoys reading and to paint.','Use parallel -ing forms after enjoys.'],
['Choose the clearest repair of “The reason is because costs rose.”','The reason is that costs rose.','The reason due to costs rose.','The reason is why costs rise.','The reasons is cost.','A clause introduced by that supplies the reason without repeating the causal link.']])
V('connect','Logical connectors','Decide whether the second claim supports, contrasts with or follows from the first. Pick a connector that names the link.','However signals contrast. Therefore signals a result.',[
['Demand rose. ___, sales fell because stock was unavailable.','However','Therefore','For example','Likewise','The sales trend conflicts with the expectation created by higher demand.'],
['No bus ran that day. ___, we walked to school.','Consequently','Conversely','Likewise','For instance','Walking was a result of the missing bus service.'],
['Many plants close their leaves at night. ___, this common bean does so.','For example','Instead','Nevertheless','In contrast','The bean illustrates the broader statement.']])
V('pairs','Mandatory sentence pairs','Look for a noun introduced once and referred to by a pronoun, a question followed by its answer, or a cause followed by its effect.','A phrase like “this change” needs a specific earlier change.',[
['“The city doubled parking charges.” Which sentence immediately explains its effect?','This change reduced car trips.','The city is old.','Some drivers love music.','The mayor once studied law.','This change points directly to the increase in charges.'],
['“Two solutions emerged.” What most naturally comes next?','The first was to share equipment.','That was its final year.','The road was empty.','Her decision was unpopular.','The first begins the promised list.'],
['“The soil lost its top layer.” Pick the direct consequence.','As a result, fewer seeds took root.','The crops had many names.','A shop opened nearby.','The tractor was red.','The consequence links a physical change to growth.']])
V('opening','Opening sentences','Find the independent statement that introduces the subject. Remove options that require an unexplained pronoun, contrast or example.','Ask what the reader already needs to know.',[
['Open a paragraph about a library pilot.','A village library tried evening hours.','This surprised its volunteers.','However, the cost rose.','These hours suited workers.','The library and the change must be introduced before their effects.'],
['Which sentence can introduce a study?','Researchers tracked 200 commuters.','Their results were unexpected.','These journeys took longer.','That finding mattered.','The researchers supply a referent for their.'],
['Start a paragraph about urban shade.','Trees can cool busy streets.','This cooling saves energy.','For instance, it changed our lane.','That benefit was measured.','The first general claim sets up the examples and effects.']])
V('closing','Closing sentences','Identify the central claim and its evidence. Select a sentence that resolves them without adding a new unsupported topic.','The last line should complete the argument.',[
['“Longer hours helped workers visit the library. Attendance rose.” Choose a conclusion.','Access depended partly on opening times.','Books should be free everywhere.','The roof needed paint.','What is a library?','The conclusion links timing to attendance and avoids a universal claim.'],
['“Two routes cost the same. Only one reached the hospital.” Close a recommendation for patients.','The direct hospital route is preferable for patients.','All roads need rebuilding.','Hospitals are expensive.','The fare will double.','For this audience, access distinguishes the two routes.'],
['“The first trial was small. Its estimates varied widely.” Close cautiously.','A larger trial could clarify the estimate.','The result is certain.','Trials always fail.','The sample was perfect.','The need for more evidence follows from both limitations.']])
V('read','Read in meaning groups','Read one clause at a time. After each, name the actor, the change and the reason. Cover the passage and recall those three details.','Keep accuracy first. Increase pace only when you can retell the idea.',[
['A school moved sports indoors during heavy rain so the tournament could finish. Why move indoors?','To finish despite rain','To reduce attendance','To improve scores','To start a new league','The phrase after “so” states the purpose.'],
['A shop brought delivery forward by two hours because the afternoon road was closing. What changed?','Delivery became earlier','The shop closed','Prices fell','The road stayed open','Brought forward means earlier. Road closure explains the timing.'],
['A village added a second bus on market days after passengers reported long waits. When was service expanded?','On market days','Every evening','Every day','Only on holidays','Separate the timing phrase from the reason about long waits.']])
V('main','Main idea','Name the topic in two words, then ask what the author is saying about it. Test the answer against every sentence.','A topic is a label. A main idea is a claim.',[
['“A faster app saved seconds per transaction. But repeated login failures cost users minutes.” Central point?','Reliability can outweigh raw speed.','Every app is slow.','Passwords are obsolete.','Transactions take seconds.','The second sentence qualifies the benefit in the first.'],
['“A park has no admission fee. Reaching it still costs two bus fares.” What is the point?','Free entry does not remove all costs.','Bus fares fell.','Parks are unpopular.','All transport should be free.','Both sentences concern the actual cost of a visit.'],
['“The team shortened meetings. People then spent longer resolving unclear tasks by email.” Central point?','Time saved can shift to another task.','Email is useless.','Meetings must be long.','Tasks became easy.','The two time changes need to be considered together.']])
V('tone','Author’s tone','Underline judgment words and qualifiers. Decide the direction of feeling first, then the strength.','“May” and “promising” together often signal guarded optimism.',[
['“An encouraging beginning, though larger trials are needed.” Tone?','Cautiously optimistic','Hostile','Certain','Indifferent','Encouraging is positive. Though adds restraint.'],
['“The proposal ignores costs and rests on flimsy assumptions.” Tone?','Critical','Admiring','Nostalgic','Playful','Ignores and flimsy express a negative judgment.'],
['“The study enrolled 120 people and ran for a year.” Tone?','Factual','Mocking','Anxious','Enthusiastic','The sentence reports details without an evaluation.']])
V('infer','Evidence and inference','List the facts literally. Ask whether each option could be false while the passage stays true. Eliminate claims that need outside assumptions.','A plausible explanation can still be unsupported.',[
['“Every student who submitted early received feedback. Mira submitted early.” What follows?','Mira received feedback.','Mira earned full marks.','Mira submitted first.','Nobody else got feedback.','Apply the rule to Mira. It says nothing about scores or others.'],
['“Five of the eight stores closed before noon.” What follows?','A majority closed before noon.','All closed before noon.','Customers stayed home.','Weather caused closures.','Five exceeds half of eight. No cause is supplied.'],
['“No applicant without a ticket entered. Ali entered.” What follows?','Ali had a ticket.','Ali bought his ticket.','Ali arrived first.','All ticket holders entered.','A ticket was necessary. The passage never explains how Ali obtained it.']])
V('fact','Facts and opinions','Check whether a claim could be verified against a record. Mark preferences, value judgments and recommendations separately.','A measurable statement can be checked even if it turns out false.',[
['Which claim could a register verify?','42 people attended.','It was a wonderful session.','The room was ugly.','The session deserved praise.','An attendance register can establish the count.'],
['Which phrase expresses a judgment?','A disappointing score','A score of 72','A 30-minute test','Four sections','Disappointing depends on expectations.'],
['Pick the opinion about a journey.','It was the best route.','The fare was ₹20.','The trip took 30 minutes.','There were five stops.','Best needs a criterion or preference. The other statements are measurable.']])
V('summary','Summary compression','Write a short sentence preserving the subject, main claim and any condition. Remove examples and avoid adding a recommendation.','Keep “some”, “may” and “only if” when they limit the claim.',[
['“A trial found that reminders raised returns among first-time borrowers, but repeat borrowers barely changed.” Best summary?','Reminders mainly helped new borrowers.','Reminders helped everyone.','No one returned books.','Send more reminders daily.','The contrast between groups is essential.'],
['“Solar panels cut daytime purchases of power. Night demand still required the grid.” Best summary?','Solar reduced but did not end grid use.','The grid disappeared.','Solar was useless.','Grid prices rose.','Retain both the benefit and its limit.'],
['“The orchard planted more trees. A drought kept output flat.” Best summary?','Despite more trees, drought held output steady.','Planting always fails.','Output fell.','The orchard made a profit.','The correct sentence keeps the contrast and the flat result.']])
V('options','Eliminate reading traps','Match the scope of each option to the passage. Reject a stronger quantifier, a reversed relationship or an invented cause.','Check every word in the surviving choice.',[
['“Some districts may benefit.” Which restatement preserves scope?','A benefit is possible in some districts.','All districts will benefit.','No district can benefit.','Only cities benefit.','Both some and may must survive the paraphrase.'],
['“Sales rose after the campaign.” Which statement is safe?','The rise followed the campaign.','The campaign caused the rise.','Sales rose beforehand.','Sales doubled.','After tells us sequence. It cannot by itself prove causation.'],
['“Only members may vote.” Which follows?','A voter must be a member.','Every member must vote.','Visitors vote too.','All members have voted.','Membership is necessary for voting. Attendance and participation are unspecified.']])
})(Tutor)

