// Deterministic original practice; editorial difficulty only, not authenticated PYQs.
const bank=[];
const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const letter=n=>alphabet[((n%26)+26)%26];
function add(topic,key,prompt,answer,distractors,explanation,seconds=50){
 const options=[String(answer),...distractors.map(String)];
 if(new Set(options).size!==5)throw Error('Duplicate options: '+key);
 const shift=bank.length%5,choices=options.slice(shift).concat(options.slice(0,shift));
 bank.push({id:'android-lr-'+key,topic,label:topic,difficulty:'standard',origin:'original',prompt,choices,correct:choices.indexOf(String(answer)),explanation,seconds});
}
for(let i=0;i<20;i++){
 const a=11+i*3,b=4+i%7,d=3+i%4,seq=[a];for(let j=0;j<5;j++)seq.push(seq[j]+b+j*d);
 const ans=seq[5];add('Number series','series-'+i,seq.slice(0,5).join(', ')+', ?',ans,[ans-d,ans+d,ans+b+5,ans-d-2], 'Differences form an arithmetic progression: '+Array.from({length:5},(_,j)=>b+j*d).join(', ')+'. Add '+(b+4*d)+' to '+seq[4]+'.',35);
 const start=i%12,k=2+i%3,letters=Array.from({length:5},(_,j)=>letter(start+j*k+j*(j-1)/2));const next=start+5*k+10;
 add('Alphabet series','alpha-'+i,letters.join(', ')+', ?',letter(next),[letter(next-2),letter(next-1),letter(next+1),letter(next+2)],'Forward gaps increase by one each time: '+[k,k+1,k+2,k+3,k+4].join(', ')+'. Wrap from Z to A.',35);
 const code=word=>[...word].map((c,j)=>letter(alphabet.indexOf(c)+(j%2===0?k:-k))).join('');
 const words=['PLANET','MARKET','BRIDGE','FOREST','CREDIT','SIGNAL','POLICY','STREAM','MOBILE','ORANGE','SILVER','GARDEN','RECORD','STABLE','PUBLIC','CIRCLE','PENCIL','FABRIC','TARGET','SUMMIT'];
 const w=words[i],sample=words[(i+7)%20],encoded=code(w),alt=n=>[...w].map((c,j)=>letter(alphabet.indexOf(c)+(j%2===0?n:-n))).join('');
 add('Coding & decoding','code-'+i,'If '+sample+' is coded as '+code(sample)+', using alternating equal forward and backward alphabet shifts, how is '+w+' coded?',encoded,[alt(k+1),alt(k+2),alt(-k),alt(k-1)],'Shift odd positions forward '+k+' and even positions backward '+k+' with wraparound.',40);
 const total=38+i*2,left=7+i%5,right=9+i%7,positionB=total-right+1,between=positionB-left-1;
 add('Order & ranking','rank-'+i,'In a row of '+total+' people, A is '+left+'th from the left and B is '+right+'th from the right. How many people are strictly between them?',between,[between-2,between-1,between+1,between+2],'B is '+positionB+'th from left. Between = '+positionB+' − '+left+' − 1 = '+between+'.',30);
 const p=6+i,q=8+i%5,r=3+i%3,s=2+i%4,x=p-r,y=q-s;
 add('Direction sense','dir-'+i,'A walks '+p+' m east, turns left and walks '+q+' m, turns left and walks '+r+' m, then turns left and walks '+s+' m. What is the squared straight-line distance from the start?',x*x+y*y,[x*x+y*y+1,x*x+y*y-1,(x+y)**2,x*x+y*y+2],'Net east = '+x+' m; net north = '+y+' m. Squared distance = '+x+'² + '+y+'².',40);
 const symbols=['P','Q','R','S','T','U','V'];const order=symbols.slice(i%7).concat(symbols.slice(0,i%7));const [A,B,C,D,E,F,G]=order;
 add('Seating arrangements','seat-'+i,'Seven people '+symbols.join(', ')+' sit in a row facing north. '+D+' is in the middle. '+B+' is immediately left of '+C+'. '+A+' is left of '+B+'. '+F+' is immediately right of '+E+'. '+G+' is right of '+F+'. '+C+' sits immediately left of '+D+'. Who is second to the right of '+C+'?',E,[A,B,D,F],'The unique left-to-right order is '+order.join('–')+'. Two places right of '+C+' is '+E+'.',60);
}
const conclusions=['Only I follows','Only II follows','Both follow','Neither follows','Either I or II follows'];
const syll=[
['All analysts are readers. No reader is careless. Some designers are analysts.','No analyst is careless.','Some designers are not careless.',2,'Analysts are inside readers, which excludes careless people. The existing designers who are analysts are therefore not careless.'],
['Some artists are writers. All writers are researchers. No researcher is idle.','Some artists are not idle.','All artists are researchers.',0,'The artist-writer overlap belongs to researchers and cannot be idle; other artists are unconstrained.'],
['No banker is a pilot. Some pilots are musicians. All musicians are travellers.','Some travellers are not bankers.','No traveller is a banker.',0,'The pilot-musician overlap is a traveller outside bankers; other travellers can be bankers.'],
['All poets are readers. Some readers are teachers. No teacher is a diver.','Some poets are teachers.','No poet is a diver.',3,'The reader-teacher overlap need not contain poets. Poets outside teachers may be divers.'],
['Some engineers are coaches. All coaches are mentors. Some mentors are authors.','Some engineers are mentors.','Some coaches are authors.',0,'The engineer-coach overlap lies in mentors. The mentor-author overlap need not contain coaches.'],
['No dancer is a swimmer. All swimmers are athletes. Some athletes are doctors.','Some doctors are swimmers.','No athlete is a dancer.',3,'The athlete-doctor overlap need not include swimmers; athletes outside swimmers may be dancers.']
];syll.forEach((v,i)=>add('Syllogisms','syll-'+i,v[0]+'\nI. '+v[1]+'\nII. '+v[2],conclusions[v[3]],conclusions.filter((_,j)=>j!==v[3]),v[4],45));
[
['A is the sister of B. B is the father of C. D is the son of C. How is A related to D?','Great-aunt',['Grandmother','Aunt','Sister','Mother'],'A is the sister of D’s grandfather B.'],
['P is the brother of Q. Q is the mother of R. S is the daughter of P. How is S related to R?','Cousin',['Sister','Aunt','Niece','Grandmother'],'P and Q are siblings, so their children are first cousins.'],
['K is the father of L. M is the daughter of L. N is the brother of M. What is K to N?','Grandfather',['Uncle','Father','Brother','Cousin'],'M and N share parent L; K is L’s father.']
].forEach((v,i)=>add('Blood relations','blood-'+i,v[0],v[1],v[2],v[3],35));
export default bank;
