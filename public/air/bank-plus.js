// Parameterised original practice. Each ID is stable across all clients.
function extraBank(){
 const units=[]
 function add(group,topic,qs,context,title,table){
  units.push({id:'extra-'+qs[0].id,group,topic,qs,context,title,table})
 }
 function item(id,prompt,answer,why,alts,difficulty='hard'){
  const choices=shuffle([...new Set([answer,...alts].map(String))].slice(0,5),seeded(id))
  if(choices.length!==5)throw Error('Options '+id)
  return {id,prompt,choices,correct:choices.indexOf(String(answer)),explanation:why,difficulty}
 }
 for(const q of CatosAbstract.bank)add('AR',q.topic,[q])
 const round=n=>Math.round(n*100)/100
 for(let j=0;j<16;j++){
  const t=5+j,s=t+3,rng=seeded('quant-set-'+j)
  let num=0
  function q(topic,p,a,ex,unit='',step=1){
   const id='math-'+j+'-'+num++
   const fmt=v=>round(v)+unit
   const alts=shuffle([1,2,3,4,5,6,7,8].flatMap(n=>[a+n*step,a-n*step]).filter(x=>(a<=0||x>0)&&(!unit.includes('%')||x<=100||a>=100)),rng)
   const row=item(id,p,fmt(a),ex,alts.map(fmt))
   if(!topic)return row
   add('QA',topic,[row])
  }
  const p=10+j,base=100*t,mp=base*1.5
  q('Profit and loss',`An item is marked 50% above cost and sold at a ${p}% discount for ₹${round(mp*(100-p)/100)}. What was its cost in rupees?`,base,`The selling price is 1.5 × (1 − ${p}/100) times cost. Divide the selling price by this factor to obtain ₹${base}.`,'',25)
  q('Percentages',`After a ${p}% rise, a store needs to restore its old price. What percentage discount on the raised price will do this? Round to two decimal places.`,100*p/(100+p),`Start from 100. The price drops by ${p} from ${100+p}, so the discount is ${p} ÷ ${100+p} × 100.`,'%',.5)
  q('Ratio and proportion',`The incomes of A and B are in the ratio 5 to 4 and their expenses in the ratio 4 to 3. Both save ₹${base} a month. Find A’s monthly income in rupees.`,5*base,`Write 5x − 4y = 4x − 3y. Then x = y and savings equal x. A earns five times the savings.`,'',base)
  q('Averages',`The mean of ${s} scores is ${p+30}. The mean rises by 2 after replacing one score of ${t+10}. Find its replacement.`,t+10+s*2,`Total marks rise by 2 × ${s}. Add this to the score removed.`,'',2)
  q('Time and work',`A takes ${3*t} days alone and B takes ${6*t} days. Both start together. B leaves after ${t} days. How many more days does A need?`,1.5*t,`Together they complete 1/${2*t} per day. Half the work remains after ${t} days. A takes half of ${3*t} days.`,'',.5)
  q('Speed and distance',`A train at 72 km/h passes a post in ${t} seconds and a bridge in ${t+s} seconds. How long is the bridge in metres?`,s*20,`The train covers an extra ${s} seconds at 20 m/s. Multiply these values.`,'',20)
  q('Interest',`On what principal in rupees does compound interest at 10% per year, compounded annually, exceed simple interest at the same rate by ₹${3*t} after two years?`,300*t,`The two-year excess is P × 0.1². Multiply ₹${3*t} by 100.`,'',100)
  q('Mixtures',`A vessel holds ${5*s} litres of pure milk. Twice, ${s} litres of well-mixed liquid are withdrawn and replaced with water. How many litres of milk remain?`,3.2*s,`Each operation retains four fifths of the milk. Multiply ${5*s} by (4/5)².`,' L',.8)
  q('Algebra',`If x + 1/x = ${s}, find x² + 1/x².`,s*s-2,`Squaring the left side adds a cross term of 2. Subtract it from ${s}².`)
  q('Algebra',`Two positive roots of a quadratic have sum ${2*t+7} and product ${t*(t+7)}. Find the sum of their squares.`,t*t+(t+7)**2,`Use (a + b)² − 2ab, giving ${2*t+7}² − 2 × ${t*(t+7)}.`,'',4)
  q('Geometry',`A rectangle has perimeter ${6*t+4} cm. Its length is 2 cm more than twice its width. Find its area.`,t*(2*t+2),`Half the perimeter equals 3w + 2, so w = ${t}. Multiply by ${2*t+2}.`,' cm²',t)
  q('Probability',`A bag contains ${t} red and ${s} blue counters. Two are drawn without replacement. Find the probability of different colours as a percentage, to two decimal places.`,200*t*s/((t+s)*(t+s-1)),`Count both orders. The probability is 2 × ${t} × ${s} ÷ (${t+s} × ${t+s-1}). Multiply by 100.`,'%',.3)
  q('Counting',`From ${t} women and 5 men, a team of three must include exactly two women. How many teams are possible?`,t*(t-1)*5/2,`Choose the pair in ${t} × ${t-1} ÷ 2 ways. Each pair can be joined by any one of five men.`,'',5)
  q('Number properties',`Find the smallest integer greater than ${60*t+7} leaving remainder 5 on division by 12, 15 and 20.`,60*(t+1)+5,`Their least common multiple is 60. The required number has form 60k + 5, with k at least ${t+1}.`,'',12)
  q('Partnership',`K invests ₹${base} for 9 months and L invests ₹${base*2} for 6 months. Their total profit is ₹${700*s}. How much does L receive in rupees?`,400*s,`Capital × time gives weights 9 and 12. L gets 4/7 of the total profit.`,'',100)
  const ago=1+Math.floor(j/4),gap=5+j%4
  q('Ages',`${ago} year(s) ago a father was four times as old as his child. In ${gap-ago} years he will be three times as old as the child. Find his current age.`,8*gap+ago,`Let the child’s age then be x. Then 4x + ${gap} = 3(x + ${gap}), so x = ${2*gap}. Add ${ago} to four times x.`,'',2)
  q('Speed and distance',`A car covers equal distances at ${4*s} km/h and ${6*s} km/h. What is its average speed?`,4.8*s,`Divide twice the product of the two speeds by their sum because the distances match.`,' km/h',.6)
  q('Geometry',`A solid cylinder of radius 6 cm and height ${2*s} cm is melted into spheres of radius 3 cm. How many whole spheres are formed without waste?`,2*s,`Each sphere occupies 36π cm³. The cylinder occupies 36π × ${2*s} cm³. Divide the two volumes.`,'',2)
  q('Percentages',`A candidate receives 56% of valid votes and wins by ${120*t} votes in a two-candidate election. If 20% of ballots were invalid, how many ballots were cast?`,1250*t,`The lead is 12% of valid ballots. Divide ${120*t} by 0.12 and then by 0.8.`,'',250)
  q('Progressions',`The 4th term of an arithmetic progression is ${t+9} and the 12th is ${t+33}. Find the sum of its first 20 terms.`,10*(2*t+57),`The common difference is 24 ÷ 8 = 3. The first term is ${t}. Use 10 × (2 × ${t} + 19 × 3).`,'',10)
  q('Mixtures',`How many litres of a 50% solution must be added to ${3*s} litres of a 20% solution to obtain a 32% solution?`,2*s,`For each litre added the excess is 18 percentage points. The original shortfall is 12 points per litre. The ratio is 12/18.`,' L',2)
  q('Time and work',`A pipe fills a tank in ${2*t} hours and a drain empties it in ${3*t} hours. Both run for ${t} hours from empty. The drain is then closed. How many further hours to fill the tank? Round to two decimals.`,5*t/3,`The net rate is 1/${6*t} per hour. Five sixths remain when the drain closes. Multiply this fraction by ${2*t}.`,' h',.5)
  q('Algebra',`For positive a and b with 2a + b = ${4*s}, find the largest possible value of ab.`,2*s*s,`For fixed sum, (2a)b is maximal when 2a = b = ${2*s}. Thus a = ${s}.`,'',s)
  q('Counting',`There are ${s} distinct points on a plane. Exactly four lie on one line, and no other three are collinear. How many triangles can be formed?`,s*(s-1)*(s-2)/6-4,`Subtract the four collinear triples from ${s} choose 3.`,'',2)
  q('Interest',`A sum grows to ₹${121*t} in two years at 10% compound interest annually. How much interest in rupees will it earn in the third year alone?`,12.1*t,`Use the amount after the second year. The third year earns 10% of ₹${121*t}.`,'',1.1)
  q('Ratio and proportion',`The price of rice rises by 25%. A family previously bought ${5*t} kg. By how many kg should consumption fall if spending may rise by 5%?`,.8*t,`The new quantity is 1.05/1.25 = 84% of the old. Reduce the old quantity by 16%.`,' kg',.4)
  q('Number properties',`Find the highest power of 5 that divides ${50+5*j}! Enter the exponent only.`,Math.floor((50+5*j)/5)+Math.floor((50+5*j)/25)+Math.floor((50+5*j)/125),`Count factors of five by adding the integer parts after division by 5, 25 and 125. Each further factor contributes once.`)
  q('Averages',`The mean salary in a group of ${s} trainees is ₹18,000. Adding two supervisors raises it to ₹19,000. Find the two supervisors’ average salary in rupees.`,19000+s*500,`Subtract ${s} × 18,000 from ${s+2} × 19,000 and divide the difference by 2.`,'',500)
  for(let d=0;d<3;d++){
   const names=['Pune','Nashik','Mumbai','Nagpur','Satara']
   const rows=names.map((n,i)=>[n,...Array.from({length:3},(_,k)=>10*(14+i*2+k*3+Math.floor(rng()*23)))])
   const [a,b,c,e,f]=rows,tot=i=>rows.reduce((sum,r)=>sum+r[i],0)
   const sum=r=>r[1]+r[2]+r[3],x=tot(3),y=tot(1),z=sum(a)+sum(b)
   const qs=d===1?[
    q(null,'By how much do the combined three-month totals for Nagpur and Pune exceed Mumbai’s total?',sum(e)+sum(a)-sum(c),`Add ${sum(e)} and ${sum(a)}, then deduct ${sum(c)}.`,'',10),
    q(null,'What is the June average across the five cities?',x/5,`The total is ${x}. Divide by five cities.`,'',4),
    q(null,'Express the June figure for Nashik as a percentage of April’s figure for Pune. Round to two decimal places.',100*b[3]/a[1],`Compute 100 × ${b[3]} ÷ ${a[1]}.`,'%',2),
    q(null,'How many bookings would Satara need in July for its four-month average to equal its highest monthly value in the table?',4*Math.max(...f.slice(1))-sum(f),`Multiply the maximum of ${Math.max(...f.slice(1))} by four, then subtract ${sum(f)}.`,'',10)
   ]:d===2?[
    q(null,'How many more units would be needed to double the combined April and May output of Pune, Nagpur and Satara, starting from their actual total?',a[1]+e[1]+f[1]+a[2]+e[2]+f[2],`Doubling requires adding one more copy of the total. April contributes ${a[1]+e[1]+f[1]} and May contributes ${a[2]+e[2]+f[2]}.`,'',20),
    q(null,'10% of Nashik’s June production and 20% of Mumbai’s May production are rejected. How many units from these two batches pass?',b[3]*.9+c[2]*.8,`Use 90% of ${b[3]} plus 80% of ${c[2]}.`,'',5),
    q(null,'What is the range of total quarterly output across cities?',Math.max(...rows.map(sum))-Math.min(...rows.map(sum)),`Quarter totals are ${rows.map(sum).join(', ')}. Subtract the smallest total from the largest.`,'',10),
    q(null,'What is the overall average output per city per month? Round to two decimal places.',(x+y+tot(2))/15,`The grand total is ${x+y+tot(2)} units spread across 5 × 3 observations.`,'',5)
   ]:[
    q(null,'By what percentage did the total change from April to June? Use a negative sign for a decrease. Round to two decimals.',100*(x-y)/y,`April totals ${y} and June totals ${x}. Divide their difference by ${y}, then multiply by 100.`,'%',.6),
    q(null,'What is the monthly average for Pune and Nashik combined over these three months? Round to two decimals.',z/3,`Add ${sum(a)} for Pune to ${sum(b)} for Nashik. Divide by three months.`,'',10),
    q(null,'What percentage of the May total came from Satara and Nagpur together? Round to two decimals.',(f[2]+e[2])/tot(2)*100,`The two cities contributed ${f[2]+e[2]} out of ${tot(2)}. Divide and multiply by 100.`,'%',2),
    q(null,'If Mumbai’s July figure is 20% above its April figure and Nagpur’s July figure is 10% below its June figure, find their combined July figure.',1.2*c[1]+.9*e[3],`Add 1.2 × ${c[1]} to 0.9 × ${e[3]}.`,'',7)
   ]
   add('QA','Data interpretation',qs,'Use the figures in the table for each question.', ['Store orders','Rail bookings','Factory output'][d], [['City','April','May','June'],...rows])
  }
 }
 for(let i=0;i<48;i++){
  const people=shuffle(['Riya','Leena','Tara','Nita','Asha','Maya','Anita','Zoya','Sara'],seeded('kin'+i)),[a,b,c,d,e]=people
  const option=['Mother','Sister','Maternal aunt','Maternal grandmother','Daughter']
  const starts=`${a} and ${b} are sisters. ${c} is their mother. ${d} is ${b}’s daughter. ${e} is ${a}’s daughter. `
  const [x,y,z]=[[a,d,2],[c,e,3],[b,e,2],[c,d,3]][i%4]
  add('LR','Blood Relations',[item('family-'+i,starts+`How is ${x} related to ${y}?`,option[z],z===2?`${x} is the sister of ${y}’s mother, hence the maternal aunt.`:`${x} is the mother of ${y}’s mother, hence the maternal grandmother.`,option)])
  const l=6+i,j=9+i%7,gap=4+i%11,n=l+j+gap
  add('LR','Ranking and Ordering',[item('ranks-'+i,`A is at position ${l} from the left. B is at position ${j} from the right. A is to the left of B with ${gap} people between them. After they swap, what is the sum of A’s position from the left and B’s from the right?`,n+gap+2,`The row has ${n} people. A moves to position ${l+gap+1} from the left and B to ${j+gap+1} from the right.`,[n+gap,n+gap+1,n+2,n-1])])
  const rng=seeded('pattern'+i),base=shuffle([...'ABCDEFGH'],rng).slice(0,4)
  const block=[base[0],base[1],base[2],base[0],base[3],base[2],base[1]]
  const arr=[...block,...block,...block],blanks=shuffle([...Array(7).keys()],rng).slice(0,5).map((p,k)=>p+7*(k%3)).sort((a,b)=>a-b)
  const ans=blanks.map(k=>arr[k]).join(''),alts=blanks.map((_,k)=>[...ans].map((ch,j)=>j===k?base[(base.indexOf(ch)+1)%4]:ch).join(''))
  add('LR','Continuous pattern series',[item('continuous-'+i,`One seven-letter block repeats. Fill the gaps from left to right.\\n${arr.map((c,k)=>blanks.includes(k)?'_':c).join(' ')}`,ans,`Compare positions seven places apart. The repeated block is ${block.join('')}, giving ${ans}.`,alts)])
 }
 const cloze=[
 ['The survey paradox','After replacing telephone interviews with a voluntary poll, the agency reported higher satisfaction. The change in method made direct comparison [1]. People with strong opinions were more likely to reply, creating [2]. An independent sample would help [3] that effect.',['problematic|obligatory|conclusive|effortless|superfluous','selection bias|unanimity|a census|equilibrium|randomisation','isolate|endorse|magnify|celebrate|obscure'],'A change in sampling weakens comparisons. Volunteering selects respondents, and an independent sample can separate that effect.'],
 ['When time is scarce','The editor had to [1] the article without losing its argument. She cut the anecdotes because they were [2] to the main claim, but retained a caveat to avoid [3] the evidence.',['condense|discredit|extend|authenticate|embellish','peripheral|indispensable|central|intrinsic|essential','overstating|citing|verifying|examining|collecting'],'Condensing reduces length. Peripheral material can go, while a qualification prevents an exaggerated claim.'],
 ['A new model','The model seemed accurate on the records used to build it. Its performance on fresh records was [1] poorer. This [2] suggested that the model had captured patterns [3] to the original sample.',['markedly|scarcely ever|invariably less|equally well|hardly more','discrepancy|convergence|agreement|symmetry|uniformity','peculiar|irrelevant|external|hostile|indifferent'],'The contrast requires a noticeable fall, a discrepancy between results and patterns specific to the training data.'],
 ['Access to books','Removing late fees was intended to [1] access to books. Fears that borrowers would hoard them proved [2], as returns rose. The library therefore decided to [3] the policy.',['broaden|curtail|ration|forestall|deny','unfounded|prescient|justified|accurate|inevitable','retain|revoke|overturn|suspend|reverse'],'Abolishing a cost widens access. More returns undermine the fear of hoarding and support keeping the policy.'],
 ['A contested forecast','The forecast was deliberately [1] because data were sparse. As new figures began to [2] the initial estimates, analysts became more confident. They still warned against treating the projection as [3].',['tentative|categorical|absolute|definitive|dogmatic','corroborate|contradict|undermine|invalidate|displace','infallible|conditional|provisional|revisable|tentative'],'Limited information calls for caution. Confirmation raises confidence, yet even a good projection can be wrong.'],
 ['A shared resource','Although the pasture appeared [1], grazing had begun to exceed the rate of regrowth. Villagers agreed to [2] access by season. The restriction would let the vegetation [3] before the next herd arrived.',['abundant|depleted|barren|exhausted|scarce','regulate|guarantee unlimited|abolish all|ignore|neglect','recover|dwindle|vanish|wither|deteriorate'],'Although signals a contrast with abundance. Seasonal controls give the grass time to grow back.']
 ]
 cloze.forEach(([title,context,sets,why],i)=>add('VARC','Cloze test',sets.map((s,k)=>{const opts=s.split('|');return item('cloze-'+i+'-'+k,'Choose the best fit for gap ['+(k+1)+'].',opts[0],why,opts)}),context,title))
 return units
}

