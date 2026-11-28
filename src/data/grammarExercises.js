// Original practice examples for standard/international spoken English. Stable IDs: append new lessons without reusing IDs.
import {EXTRA_GRAMMAR_EXERCISES} from './extraGrammarExercises.js';
export const ORIGINAL_GRAMMAR_EXERCISES = [
  {
    "id": "agreement-01",
    "category": "Subject–verb agreement",
    "incorrect": "She go to the office every day.",
    "correct": "She goes to the office every day.",
    "explanation": "Use -s or -es with he, she or it in the present simple.",
    "correctIndex": 0
  },
  {
    "id": "tense-01",
    "category": "Tenses & verb forms",
    "incorrect": "I have met him yesterday.",
    "correct": "I met him yesterday.",
    "explanation": "Use the simple past with a finished past time such as yesterday.",
    "correctIndex": 1
  },
  {
    "id": "articles-01",
    "category": "Articles & countability",
    "incorrect": "I am engineer.",
    "correct": "I am an engineer.",
    "explanation": "A singular countable profession needs a determiner; an comes before a vowel sound.",
    "correctIndex": 0
  },
  {
    "id": "prepositions-01",
    "category": "Prepositions & word partnerships",
    "incorrect": "I am interested on this topic.",
    "correct": "I am interested in this topic.",
    "explanation": "Interested is normally followed by in.",
    "correctIndex": 1
  },
  {
    "id": "questions-01",
    "category": "Questions & word order",
    "incorrect": "Where you are going?",
    "correct": "Where are you going?",
    "explanation": "In a direct question, put the auxiliary before the subject.",
    "correctIndex": 0
  },
  {
    "id": "modals-01",
    "category": "Modals & conditionals",
    "incorrect": "She can speaks clearly.",
    "correct": "She can speak clearly.",
    "explanation": "A modal is followed by the base verb.",
    "correctIndex": 1
  },
  {
    "id": "pronouns-01",
    "category": "Pronouns & comparisons",
    "incorrect": "Me and my friend went there.",
    "correct": "My friend and I went there.",
    "explanation": "In standard English, use the subject pronoun I as part of a compound subject.",
    "correctIndex": 0
  },
  {
    "id": "clarity-01",
    "category": "Sentence structure & natural phrasing",
    "incorrect": "Although it was difficult, but I finished it.",
    "correct": "Although it was difficult, I finished it.",
    "explanation": "Although already marks the contrast; omit but in this structure.",
    "correctIndex": 1
  },
  {
    "id": "agreement-02",
    "category": "Subject–verb agreement",
    "incorrect": "My friends likes music.",
    "correct": "My friends like music.",
    "explanation": "A plural subject takes the base form of the verb.",
    "correctIndex": 1
  },
  {
    "id": "tense-02",
    "category": "Tenses & verb forms",
    "incorrect": "I am working here since May.",
    "correct": "I have been working here since May.",
    "explanation": "Use the present perfect continuous for an ongoing activity beginning in the past.",
    "correctIndex": 0
  },
  {
    "id": "articles-02",
    "category": "Articles & countability",
    "incorrect": "She is an university student.",
    "correct": "She is a university student.",
    "explanation": "University starts with a /y/ consonant sound, so use a.",
    "correctIndex": 1
  },
  {
    "id": "prepositions-02",
    "category": "Prepositions & word partnerships",
    "incorrect": "We discussed about the issue.",
    "correct": "We discussed the issue.",
    "explanation": "Discuss takes a direct object, without about.",
    "correctIndex": 0
  },
  {
    "id": "questions-02",
    "category": "Questions & word order",
    "incorrect": "What you do for work?",
    "correct": "What do you do for work?",
    "explanation": "Use do to form a present-simple question with you.",
    "correctIndex": 1
  },
  {
    "id": "modals-02",
    "category": "Modals & conditionals",
    "incorrect": "You should to practice daily.",
    "correct": "You should practice daily.",
    "explanation": "Should is followed by the base verb without to.",
    "correctIndex": 0
  },
  {
    "id": "pronouns-02",
    "category": "Pronouns & comparisons",
    "incorrect": "Please send it to my colleague and I.",
    "correct": "Please send it to my colleague and me.",
    "explanation": "Use the object pronoun me after to.",
    "correctIndex": 1
  },
  {
    "id": "clarity-02",
    "category": "Sentence structure & natural phrasing",
    "incorrect": "Because I was tired, so I rested.",
    "correct": "Because I was tired, I rested.",
    "explanation": "Because already introduces the reason; omit so in this structure.",
    "correctIndex": 0
  },
  {
    "id": "agreement-03",
    "category": "Subject–verb agreement",
    "incorrect": "He don't know the answer.",
    "correct": "He doesn't know the answer.",
    "explanation": "Use doesn't with he, she or it, followed by the base verb.",
    "correctIndex": 0
  },
  {
    "id": "tense-03",
    "category": "Tenses & verb forms",
    "incorrect": "I didn't went to the meeting.",
    "correct": "I didn't go to the meeting.",
    "explanation": "After did or didn't, use the base verb.",
    "correctIndex": 1
  },
  {
    "id": "articles-03",
    "category": "Articles & countability",
    "incorrect": "It took a hour.",
    "correct": "It took an hour.",
    "explanation": "The h in hour is silent, so use an.",
    "correctIndex": 0
  },
  {
    "id": "prepositions-03",
    "category": "Prepositions & word partnerships",
    "incorrect": "I am waiting you.",
    "correct": "I am waiting for you.",
    "explanation": "Wait normally takes for before the person or thing awaited.",
    "correctIndex": 1
  },
  {
    "id": "questions-03",
    "category": "Questions & word order",
    "incorrect": "Why he left early?",
    "correct": "Why did he leave early?",
    "explanation": "Use did followed by the base verb in a past-simple question.",
    "correctIndex": 0
  },
  {
    "id": "modals-03",
    "category": "Modals & conditionals",
    "incorrect": "He musts leave now.",
    "correct": "He must leave now.",
    "explanation": "Modal verbs do not take a third-person -s.",
    "correctIndex": 1
  },
  {
    "id": "pronouns-03",
    "category": "Pronouns & comparisons",
    "incorrect": "Each student brought they own laptop.",
    "correct": "Each student brought their own laptop.",
    "explanation": "Use the possessive determiner their before a noun. Singular they is acceptable.",
    "correctIndex": 0
  },
  {
    "id": "clarity-03",
    "category": "Sentence structure & natural phrasing",
    "incorrect": "I want that you join us.",
    "correct": "I want you to join us.",
    "explanation": "Use want + person + to-infinitive.",
    "correctIndex": 1
  },
  {
    "id": "agreement-04",
    "category": "Subject–verb agreement",
    "incorrect": "Everyone have a different opinion.",
    "correct": "Everyone has a different opinion.",
    "explanation": "Everyone is grammatically singular.",
    "correctIndex": 1
  },
  {
    "id": "tense-04",
    "category": "Tenses & verb forms",
    "incorrect": "She has wrote the report.",
    "correct": "She has written the report.",
    "explanation": "The present perfect uses have or has plus the past participle.",
    "correctIndex": 0
  },
  {
    "id": "articles-04",
    "category": "Articles & countability",
    "incorrect": "Can you give me an advice?",
    "correct": "Can you give me some advice?",
    "explanation": "Advice is uncountable; use some advice or a piece of advice.",
    "correctIndex": 1
  },
  {
    "id": "prepositions-04",
    "category": "Prepositions & word partnerships",
    "incorrect": "It depends of the situation.",
    "correct": "It depends on the situation.",
    "explanation": "The standard combination is depend on.",
    "correctIndex": 0
  },
  {
    "id": "questions-04",
    "category": "Questions & word order",
    "incorrect": "Can you tell me where is the station?",
    "correct": "Can you tell me where the station is?",
    "explanation": "An embedded question uses statement word order.",
    "correctIndex": 1
  },
  {
    "id": "modals-04",
    "category": "Modals & conditionals",
    "incorrect": "I might to join later.",
    "correct": "I might join later.",
    "explanation": "Use might plus the base verb.",
    "correctIndex": 0
  },
  {
    "id": "pronouns-04",
    "category": "Pronouns & comparisons",
    "incorrect": "This is more easier than before.",
    "correct": "This is easier than before.",
    "explanation": "Do not combine more with an existing comparative ending in -er.",
    "correctIndex": 1
  },
  {
    "id": "clarity-04",
    "category": "Sentence structure & natural phrasing",
    "incorrect": "She suggested me to try again.",
    "correct": "She suggested that I try again.",
    "explanation": "Use suggest + that clause or suggest + -ing.",
    "correctIndex": 0
  },
  {
    "id": "agreement-05",
    "category": "Subject–verb agreement",
    "incorrect": "There is many reasons to practice.",
    "correct": "There are many reasons to practice.",
    "explanation": "Use there are with a plural noun in standard English.",
    "correctIndex": 0
  },
  {
    "id": "tense-05",
    "category": "Tenses & verb forms",
    "incorrect": "I am knowing the answer.",
    "correct": "I know the answer.",
    "explanation": "Know normally describes a state and takes the simple form.",
    "correctIndex": 1
  },
  {
    "id": "articles-05",
    "category": "Articles & countability",
    "incorrect": "I need more informations.",
    "correct": "I need more information.",
    "explanation": "Information does not normally have a plural form.",
    "correctIndex": 0
  },
  {
    "id": "prepositions-05",
    "category": "Prepositions & word partnerships",
    "incorrect": "I apologized him for the delay.",
    "correct": "I apologized to him for the delay.",
    "explanation": "Apologize to a person and for a reason.",
    "correctIndex": 1
  },
  {
    "id": "questions-05",
    "category": "Questions & word order",
    "incorrect": "Do you know what does this mean?",
    "correct": "Do you know what this means?",
    "explanation": "Do not invert the subject and verb inside an embedded question.",
    "correctIndex": 0
  },
  {
    "id": "modals-05",
    "category": "Modals & conditionals",
    "incorrect": "If it will rain, we will stay inside.",
    "correct": "If it rains, we will stay inside.",
    "explanation": "In an ordinary first conditional, use the present simple in the if clause.",
    "correctIndex": 1
  },
  {
    "id": "pronouns-05",
    "category": "Pronouns & comparisons",
    "incorrect": "She is the most smartest person here.",
    "correct": "She is the smartest person here.",
    "explanation": "Use one superlative marker, not most plus -est.",
    "correctIndex": 0
  },
  {
    "id": "clarity-05",
    "category": "Sentence structure & natural phrasing",
    "incorrect": "I enjoy to learn new things.",
    "correct": "I enjoy learning new things.",
    "explanation": "Enjoy is followed by an -ing form.",
    "correctIndex": 1
  },
  {
    "id": "agreement-06",
    "category": "Subject–verb agreement",
    "incorrect": "The information are useful.",
    "correct": "The information is useful.",
    "explanation": "Information is an uncountable singular noun.",
    "correctIndex": 1
  },
  {
    "id": "tense-06",
    "category": "Tenses & verb forms",
    "incorrect": "When I arrived, the train had already leave.",
    "correct": "When I arrived, the train had already left.",
    "explanation": "Use had plus the past participle for an earlier past event.",
    "correctIndex": 0
  },
  {
    "id": "articles-06",
    "category": "Articles & countability",
    "incorrect": "We bought new furnitures.",
    "correct": "We bought new furniture.",
    "explanation": "Furniture is uncountable.",
    "correctIndex": 1
  },
  {
    "id": "prepositions-06",
    "category": "Prepositions & word partnerships",
    "incorrect": "She is good in solving problems.",
    "correct": "She is good at solving problems.",
    "explanation": "Use good at to describe a skill.",
    "correctIndex": 0
  },
  {
    "id": "questions-06",
    "category": "Questions & word order",
    "incorrect": "How much this costs?",
    "correct": "How much does this cost?",
    "explanation": "Use does plus the base verb for a present-simple question with it or this.",
    "correctIndex": 1
  },
  {
    "id": "modals-06",
    "category": "Modals & conditionals",
    "incorrect": "If I had more time, I will practice more.",
    "correct": "If I had more time, I would practice more.",
    "explanation": "A hypothetical present condition pairs if + past simple with would.",
    "correctIndex": 0
  },
  {
    "id": "pronouns-06",
    "category": "Pronouns & comparisons",
    "incorrect": "I am taller from my brother.",
    "correct": "I am taller than my brother.",
    "explanation": "Use than after a comparative adjective.",
    "correctIndex": 1
  },
  {
    "id": "clarity-06",
    "category": "Sentence structure & natural phrasing",
    "incorrect": "He made me to laugh.",
    "correct": "He made me laugh.",
    "explanation": "In an active sentence, make + object takes the base verb.",
    "correctIndex": 0
  },
  {
    "id": "agreement-07",
    "category": "Subject–verb agreement",
    "incorrect": "One of my friends work here.",
    "correct": "One of my friends works here.",
    "explanation": "The subject is one, not friends.",
    "correctIndex": 0
  },
  {
    "id": "tense-07",
    "category": "Tenses & verb forms",
    "incorrect": "I will call you when I will arrive.",
    "correct": "I will call you when I arrive.",
    "explanation": "Use the present simple in a future time clause beginning with when.",
    "correctIndex": 1
  },
  {
    "id": "articles-07",
    "category": "Articles & countability",
    "incorrect": "I have many work to do.",
    "correct": "I have a lot of work to do.",
    "explanation": "Work meaning tasks in general is uncountable.",
    "correctIndex": 0
  },
  {
    "id": "prepositions-07",
    "category": "Prepositions & word partnerships",
    "incorrect": "We arrived to the airport.",
    "correct": "We arrived at the airport.",
    "explanation": "Use arrive at for a specific place, or arrive in for a city or country.",
    "correctIndex": 1
  },
  {
    "id": "questions-07",
    "category": "Questions & word order",
    "incorrect": "You are ready, isn't it?",
    "correct": "You are ready, aren't you?",
    "explanation": "Match the question tag to the subject and auxiliary.",
    "correctIndex": 0
  },
  {
    "id": "modals-07",
    "category": "Modals & conditionals",
    "incorrect": "You must not to enter this room.",
    "correct": "You must not enter this room.",
    "explanation": "For a prohibition, use must not followed by the base verb.",
    "correctIndex": 1
  },
  {
    "id": "pronouns-07",
    "category": "Pronouns & comparisons",
    "incorrect": "This book is mine's.",
    "correct": "This book is mine.",
    "explanation": "The possessive pronoun mine does not take an apostrophe or -s.",
    "correctIndex": 0
  },
  {
    "id": "clarity-07",
    "category": "Sentence structure & natural phrasing",
    "incorrect": "I have a doubt about this sentence meaning.",
    "correct": "I have a question about the meaning of this sentence.",
    "explanation": "For a request for clarification, question is often more natural in international English than doubt.",
    "correctIndex": 1
  },
  {
    "id": "agreement-08",
    "category": "Subject–verb agreement",
    "incorrect": "The news are surprising.",
    "correct": "The news is surprising.",
    "explanation": "News ends in -s but takes a singular verb.",
    "correctIndex": 1
  },
  {
    "id": "tense-08",
    "category": "Tenses & verb forms",
    "incorrect": "We have finished it last night.",
    "correct": "We finished it last night.",
    "explanation": "A completed past time calls for the simple past.",
    "correctIndex": 0
  },
  {
    "id": "articles-08",
    "category": "Articles & countability",
    "incorrect": "There are less people today.",
    "correct": "There are fewer people today.",
    "explanation": "In standard edited English, use fewer for countable plural nouns.",
    "correctIndex": 1
  },
  {
    "id": "prepositions-08",
    "category": "Prepositions & word partnerships",
    "incorrect": "I prefer tea than coffee.",
    "correct": "I prefer tea to coffee.",
    "explanation": "Use prefer X to Y for comparing two things.",
    "correctIndex": 0
  },
  {
    "id": "questions-08",
    "category": "Questions & word order",
    "incorrect": "What means this word?",
    "correct": "What does this word mean?",
    "explanation": "Use does with the singular subject and the base verb mean.",
    "correctIndex": 1
  },
  {
    "id": "modals-08",
    "category": "Modals & conditionals",
    "incorrect": "She should have went earlier.",
    "correct": "She should have gone earlier.",
    "explanation": "Use should have plus the past participle.",
    "correctIndex": 0
  },
  {
    "id": "pronouns-08",
    "category": "Pronouns & comparisons",
    "incorrect": "These kind of problems are difficult.",
    "correct": "These kinds of problems are difficult.",
    "explanation": "Match plural these with plural kinds.",
    "correctIndex": 1
  },
  {
    "id": "clarity-08",
    "category": "Sentence structure & natural phrasing",
    "incorrect": "We need to revert back to the client.",
    "correct": "We need to reply to the client.",
    "explanation": "For responding to a person, reply is widely understood; revert back can be redundant.",
    "correctIndex": 0
  },
  {
    "id": "agreement-09",
    "category": "Subject–verb agreement",
    "incorrect": "My brother and I am ready.",
    "correct": "My brother and I are ready.",
    "explanation": "Two subjects joined by and normally take a plural verb.",
    "correctIndex": 0
  },
  {
    "id": "tense-09",
    "category": "Tenses & verb forms",
    "incorrect": "I am here for three years now.",
    "correct": "I have been here for three years now.",
    "explanation": "Use the present perfect for a state continuing until now.",
    "correctIndex": 1
  },
  {
    "id": "articles-09",
    "category": "Articles & countability",
    "incorrect": "I have new idea for the project.",
    "correct": "I have a new idea for the project.",
    "explanation": "A singular countable noun such as idea needs a determiner in this context.",
    "correctIndex": 0
  },
  {
    "id": "prepositions-09",
    "category": "Prepositions & word partnerships",
    "incorrect": "He explained me the process.",
    "correct": "He explained the process to me.",
    "explanation": "Explain something to someone.",
    "correctIndex": 1
  },
  {
    "id": "questions-09",
    "category": "Questions & word order",
    "incorrect": "Who called you yesterday evening, and what did they said?",
    "correct": "Who called you yesterday evening, and what did they say?",
    "explanation": "After did, use the base form say, not the past form said.",
    "correctIndex": 0
  },
  {
    "id": "modals-09",
    "category": "Modals & conditionals",
    "incorrect": "I used to played football.",
    "correct": "I used to play football.",
    "explanation": "Used to is followed by the base verb.",
    "correctIndex": 1
  },
  {
    "id": "pronouns-09",
    "category": "Pronouns & comparisons",
    "incorrect": "I have two brother.",
    "correct": "I have two brothers.",
    "explanation": "A countable noun normally takes the plural after two.",
    "correctIndex": 0
  },
  {
    "id": "clarity-09",
    "category": "Sentence structure & natural phrasing",
    "incorrect": "I am very much tired.",
    "correct": "I am very tired.",
    "explanation": "Very naturally modifies the adjective tired directly.",
    "correctIndex": 1
  },
  {
    "id": "agreement-10",
    "category": "Subject–verb agreement",
    "incorrect": "Does she speaks English?",
    "correct": "Does she speak English?",
    "explanation": "After does, use the base verb.",
    "correctIndex": 1
  },
  {
    "id": "tense-10",
    "category": "Tenses & verb forms",
    "incorrect": "He was speak to the client.",
    "correct": "He was speaking to the client.",
    "explanation": "The past continuous uses was or were plus the -ing form.",
    "correctIndex": 0
  },
  {
    "id": "articles-10",
    "category": "Articles & countability",
    "incorrect": "She gave me a useful feedback.",
    "correct": "She gave me some useful feedback.",
    "explanation": "Feedback is normally uncountable.",
    "correctIndex": 1
  },
  {
    "id": "prepositions-10",
    "category": "Prepositions & word partnerships",
    "incorrect": "I look forward to meet you.",
    "correct": "I look forward to meeting you.",
    "explanation": "Here to is a preposition, so it is followed by a noun or -ing form.",
    "correctIndex": 0
  },
  {
    "id": "questions-10",
    "category": "Questions & word order",
    "incorrect": "I don't know where should I start.",
    "correct": "I don't know where I should start.",
    "explanation": "Indirect questions retain statement word order.",
    "correctIndex": 1
  },
  {
    "id": "modals-10",
    "category": "Modals & conditionals",
    "incorrect": "He is used to speak in public every day now.",
    "correct": "He is used to speaking in public every day now.",
    "explanation": "Be used to means be accustomed to and takes a noun or -ing form.",
    "correctIndex": 0
  },
  {
    "id": "pronouns-10",
    "category": "Pronouns & comparisons",
    "incorrect": "She is as more confident as her colleague.",
    "correct": "She is as confident as her colleague.",
    "explanation": "Use the base adjective between as and as.",
    "correctIndex": 1
  },
  {
    "id": "clarity-10",
    "category": "Sentence structure & natural phrasing",
    "incorrect": "I gave the exam last week.",
    "correct": "I took the exam last week.",
    "explanation": "In international English, a candidate takes or sits an exam; give an exam is common in Indian English but may be understood differently elsewhere.",
    "correctIndex": 0
  }
];

export const GRAMMAR_EXERCISES=[...ORIGINAL_GRAMMAR_EXERCISES,...EXTRA_GRAMMAR_EXERCISES];
