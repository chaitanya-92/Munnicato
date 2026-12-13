'use strict'
// Each cue has two worked examples. Slashes group spelling variants.
const RootDeck=(()=>{
const families=`aqu|L|🌊|water|aquarium|a tank for water plants or animals|aquifer|a layer of rock that holds water
biblio|G|📚|book|bibliography|a list of sources used in a work|bibliophile|someone who loves books
chron/chrono|G|🕒|time|chronology|events arranged in time order|anachronism|something placed in the wrong era
geo|G|🌍|earth|geology|the study of Earth and its structure|geothermal|relating to heat inside Earth
phot/photo|G|💡|light|photograph|an image recorded using light|photosensitive|easily affected by light
aud/audi|L|🎧|hear|audience|people listening to a performance|inaudible|too faint to hear
circ/circum|L|🔴|around|circle|a round plane figure|circumnavigate|travel all the way around something
jur/juris|L|⚖️|law or right|jurisdiction|the area or limits of legal authority|jurisprudence|the theory or study of law
manu|L|✋|hand|manual|done by hand|manuscript|a text originally written by hand
pac|L|🕊️|peace|pacify|restore calm|pacifist|a person who opposes war
hydr/hydro|G|💧|water|hydrate|supply with water|hydroelectric|using moving water to generate power
bio|G|🌱|life|biology|the study of living things|biodegradable|able to be broken down by organisms
anthrop/anthropo|G|👥|human beings|anthropology|the study of humans and their cultures|misanthrope|someone who dislikes humankind
psych/psycho|G|🧠|mind|psychology|the study of mind and behaviour|psychotherapy|treatment through psychological methods
archae/archaeo|G|🏺|ancient|archaeology|the study of the past through material remains|archaeologist|a researcher who studies ancient remains
phon/phono|G|📞|sound or voice|telephone|a device for speaking across a distance|cacophony|a harsh mixture of sounds
graph|G|✍️|write or record|autograph|a person’s own signature|cardiograph|an instrument recording heart activity
tele|G|📡|far away|telescope|an instrument for seeing distant objects|telecommute|work remotely using a network
micro|G|🔬|small|microscope|an instrument for viewing tiny objects|microcosm|a small version of a larger world
macro|G|🔭|large in scale|macroeconomics|the study of a whole economy|macrocosm|the wider world considered as a whole
therm/thermo|G|🌡️|heat|thermometer|an instrument measuring temperature|hypothermia|dangerously low body temperature
path/patho|G|💗|feeling or suffering|sympathy|concern for another person’s distress|apathy|a lack of interest or feeling
phil/philo|G|💛|love or liking|philosophy|the pursuit of wisdom|philanthropy|giving to promote human welfare
phob/phobia|G|😨|fear or aversion|claustrophobia|fear of enclosed spaces|acrophobia|fear of heights
dem/demo|G|🗳️|the people|democracy|government by the people|demography|the statistical study of populations
crat/cracy|G|👑|rule or power|autocrat|a ruler with absolute power|theocracy|government by religious authorities
metr/meter|G|📏|measure|speedometer|an instrument showing speed|geometry|the branch of maths dealing with shapes and space
scope/scop|G|👁️|look or examine|periscope|a device for seeing over an obstacle|endoscope|an instrument for looking inside the body
auto|G|🪞|self|autobiography|an account of one’s own life|autonomous|able to govern itself
mono|G|1️⃣|one or alone|monologue|an extended speech by one person|monopoly|exclusive control of a market
poly|G|🧩|many|polygon|a closed shape with several straight sides|polyglot|someone who speaks several languages
mis/miso|G|💔|hatred|misogyny|prejudice against women|misogamy|hatred of marriage
eu|G|😊|good or well|eulogy|a speech of high praise|euphemism|a mild expression for something harsh
dys|G|🌀|bad or difficult|dysfunction|a failure to work normally|dystopia|an imagined society marked by misery
logy|G|📖|field of study|zoology|the science of animals|etymology|the study of word origins
astr/astro|G|🌟|star|astronomy|the study of celestial objects|astronaut|a person trained for space travel
dict|L|🗣️|say or tell|predict|say what will happen in advance|contradict|state the opposite
scrib/script|L|📝|write|inscribe|write or carve onto a surface|transcript|a written record of speech
port|L|🧳|carry|portable|easy to carry|deport|send a person out of a country
spect|L|👓|look at|spectator|a person watching an event|retrospect|a look back at past events
vid/vis|L|👀|see|visible|able to be seen|evident|clear to see or understand
cred|L|🤝|believe or trust|credible|easy to believe|credulous|too ready to believe things
bene|L|🎁|well or kindly|benefactor|a person who gives help|benevolent|wishing others well
mal|L|🥀|bad or ill|malfunction|fail to work properly|malevolent|wishing others harm
mort|L|🪦|death|mortal|subject to death|immortality|the state of living forever
vit/viv|L|🌿|live|vital|essential for life or success|revive|bring back to life or strength
loc|L|📍|place|location|a particular position|dislocate|move a joint out of position
duc/duct|L|🧭|lead|conductor|a person directing an orchestra|induce|persuade someone to act
tract|L|🧲|pull|tractor|a vehicle that pulls equipment|retract|take back a statement
ject|L|🏀|throw|eject|force out|projectile|an object thrown into the air
rupt|L|💥|break|rupture|a sudden break or tear|interrupt|break the flow of an activity
ten/tain|L|✊|hold|tenacious|holding on firmly|retain|keep possession of something
loqu/locut|L|💬|speak|eloquent|fluent and persuasive in speech|circumlocution|an indirect way of saying something
omn/omni|L|♾️|all|omniscient|knowing everything|omnipresent|present everywhere
magn|L|🐘|great or large|magnify|make something appear bigger|magnanimous|generous towards a rival
corp|L|🧍|body|corporeal|having a physical form|corpus|a body of texts or data
fid|L|🔐|faith or trust|fidelity|loyalty or faithfulness|confide|share something in confidence
tempor|L|⌛|time|temporary|lasting for a limited period|contemporary|belonging to the same period
fac/fect|L|🛠️|make or do|factory|a place that makes goods|defective|faulty or imperfect
vers/vert|L|🔄|turn|reverse|turn in the opposite direction|divert|turn aside from a path`.split('\n').map((line,i)=>{
 const [forms,lang,pic,meaning,w,a,v,b]=line.split('|')
 const parts=forms.split('/'),id=parts[0]
 return {id,i,parts,forms,lang:lang==='L'?'Latin':'Greek',pic,meaning,words:[[w,a],[v,b]]}
})
const sources={
 R:['roots-and-prefixes','Roots & prefixes'],
 W:['word-meaning','Word meaning'],
 F:['fill-in-the-blanks','Fill in the blanks'],
 S:['synonyms-antonyms','Synonyms & antonyms']
}
// Only target terms and question references are drawn from CETKing.
// Sentences, choices, teaching cues and rationales are written for this game.
const exam=`R|2025|2|175|violaceous|At dusk, the clouds acquired a violaceous tint.|violet in colour|a pale yellow|deeply wrinkled|giving off a scent|faintly luminous|Think of a flower, not an act of force.|Viola is Latin for violet. Here -aceous signals resemblance. A tint is a colour, and the starting letters can mislead you into thinking of violence.
R|2025|2|176|olivaceous|The field guide describes the bird’s back as olivaceous.|olive green or brownish green|covered with oil|shaped like a leaf|bright orange|smooth and glossy|Pair the plant name with the ending in violaceous.|Oliv- points to an olive. With -aceous, the adjective describes the bird’s olive-like colouring.
R|2025|2|177|emetophobia|Which situation would someone with emetophobia most fear?|feeling about to vomit|riding a glass lift|walking in darkness|meeting strangers|entering a crowded room|An emetic can induce a physical reaction.|Emet- relates to vomiting and -phobia signals fear. The clue is in the first part, as all five options describe possible fears.
R|2025|2|178|alektorophobia|Which encounter could trigger alektorophobia on a farm?|a hen crossing the yard|a horse approaching|a swarm of bees|a barking dog|a snake in the grass|The Greek word alektōr names the bird that crows at dawn.|Alektor- refers to a rooster. The term covers fear of chickens, including hens. Compare acrophobia, fear of heights.
R|2025|2|179|hypsophobia|Which event would most directly test a person’s hypsophobia?|standing on a high balcony|giving a speech|swimming in a lake|touching a spider|travelling underground|A hypsometer estimates elevation.|Greek hypsos means height. The ending -phobia turns that clue into a fear of heights.
W|2025|1|198|homichlophobia|A commuter with homichlophobia dreads one particular forecast. Which one?|dense fog|strong winds|heavy rain|dry heat|a sharp frost|Think of a cloud at ground level.|Greek homichlē refers to mist or fog. In a fear word, identify what comes before -phobia.
W|2025|1|199|aichmophobia|Which object is most likely to trouble someone with aichmophobia?|a pointed needle|a locked door|a mirror|a deep pool|a tall ladder|The Greek word aichmē refers to a point.|Aichmo- signals a sharp point. A needle matches this fear even if it is lying safely in a box.
F|2026|3|156|biology|The lab studies living organisms, so it belongs to the department of _____.|biology|geology|astronomy|meteorology|chronology|Compare biography, the story of someone’s life.|Bio- means life. Combined with -logy, it gives the field that studies living things.
F|2026|3|157|anthropology|A study of human kinship across cultures belongs most directly to _____.|anthropology|ornithology|etymology|geology|entomology|A philanthropist wants to help humankind.|Anthropo- points to human beings. Kinship is a human social relationship, making anthropology the closest field.
F|2026|3|158|archaeology|A team reconstructs a settlement from pottery and buried foundations. It practises _____.|archaeology|meteorology|lexicography|astrology|zoology|Archaic describes something from a very early period.|Archaeo- signals ancient. The team uses physical remains to study people in the past.
F|2026|3|159|psychology|An experiment on the effect of attention on memory is a study in _____.|psychology|philology|physiology|cosmology|ecology|Consider the word psyche.|Psych- points to the mind. Attention and memory are mental processes. Physiology concerns bodily functions.
F|2026|3|160|geology|The university’s course on rock formation and the structure of Earth is called _____.|geology|geometry|genealogy|geography|gerontology|Two options share geo-. Look for the one concerned with rocks.|Geo- gives you Earth. The context narrows it to geology. Geography covers places and spatial relationships.
W|2023|2|106|tenacious|The tenacious reporter pursued the lead for months despite repeated refusals.|persistent|resentful|impulsive|meticulous|inquisitive|Connect ten- to retain, to hold on.|The reporter holds on to the task despite obstacles. Curiosity might explain starting, but persistence explains continuing.
W|2023|2|107|terse|The director’s terse response contained just three words.|brief and abrupt|unclear and vague|angry and loud|polite and formal|careful and detailed|Which fact about the reply is measurable here?|Terse describes a very short, sometimes abrupt reply. The word count supports brevity. The sentence gives no evidence of anger.
W|2024|3|182|despondently|After another rejection, she stared despondently at the unopened files.|with little hope|with quiet confidence|with growing suspicion|with sudden curiosity|with deliberate care|Repeated setbacks can erode hope.|Despondent describes someone who has lost hope. The ending -ly tells us how she looked at the files.
W|2026|1|192|pragmatic|With only a day left, the team chose a pragmatic fix it could test immediately.|practical|theoretical|careless|permanent|ambitious|Use the time constraint and the test as evidence.|A pragmatic choice focuses on what works under real constraints. Speed alone does not imply carelessness.
W|2026|6|177|abdicated|Under pressure, the monarch abdicated, and the heir took office that evening.|gave up the throne|appointed a deputy|delayed succession|defended the crown|inherited a title|Ab- can signal movement away.|To abdicate is to give up a position of power. The heir taking office confirms a transfer of authority.
S|2026|1|188|ephemeral|Choose the closest synonym of ephemeral in “The joy of the win was ephemeral.”|short-lived|unexpected|unearned|intense|recurring|Greek hēmera means day.|The older idea of lasting only a day points to something fleeting. Intensity and duration are separate.
S|2026|1|190|soporific|Choose the opposite of soporific in “The lecture had a soporific effect.”|stimulating|calming|tedious|hypnotic|monotonous|Sopor means deep sleep. Check the direction of the question.|A soporific talk makes listeners sleepy. Its opposite keeps them alert. Hypnotic is a tempting choice in the wrong direction.
S|2026|3|187|eloquent|Which word is closest to eloquent in “Her eloquent appeal changed the vote”?|articulate|talkative|hesitant|repetitive|evasive|The same family gives us elocution.|Loqu- relates to speaking. Eloquent suggests clear and persuasive expression. A talkative person may simply speak a lot.`.split('\n').map(line=>{
 const [src,year,slot,num,word,prompt,...rest]=line.split('|')
 const [slug,label]=sources[src]
 return {id:'cet'+year+'s'+slot+'q'+num,year,slot,num,word,prompt,choices:rest.slice(0,5),hint:rest[5],why:rest[6],src,label,url:'https://cetking.com/'+slug+'/'}
})
return {families,exam}
})()
