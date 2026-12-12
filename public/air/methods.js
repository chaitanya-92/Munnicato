'use strict'
// Each exercise has a repeatable seed. The worked solution and the two attempts use different examples.
const Tutor=(()=>{
 const units=[],alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ'
 const pick=(a,n)=>a[n%a.length], letterAt=i=>alphabet[(i%26+26)%26]
 function add(group,id,name,method,cue,create){units.push({group,id,name,method,cue,create})}
 function quiz(prompt,answer,others,why,extra={}){
   const choices=[...new Set([answer,...others].map(String))]
   return {prompt,answer:String(answer),options:choices.slice(0,4),why,...extra}
 }
 function num(prompt,answer,why,unit='',d=1){
  const f=x=>String(Math.round(x*10000)/10000)+unit
  return quiz(prompt,f(answer),[answer+d,answer>=d?answer-d:answer+d*3,answer+d*2,answer+d*4].map(f),why,{numeric:true,unit})
 }
 function cards(group,id,name,method,cue,rows){
  add(group,id,name,method,cue,n=>{const [p,a,b,c,d,w]=pick(rows,n);return quiz(p,a,[b,c,d],w)})
 }
 const Q=(...args)=>add('Quant',...args), L=(...args)=>add('LR',...args)
 const gcd=(a,b)=>b?gcd(b,a%b):a
 Q('frac','Fractions and percentages','Find a nearby fraction you know. Halve or double its value to get one part, then count up or down. To reverse, put the percent over 100 and reduce.','½ = 50%, ¼ = 25%, ⅛ = 12.5%, 1/16 = 6.25%.',n=>{
  const [a,b]=n<3?[[7,16],[9,16],[7,16]][n]:pick([[3,8],[5,8],[3,16],[11,16],[7,20],[13,20],[17,25],[9,40],[21,25],[13,16],[7,8],[3,5],[9,25],[19,20],[1,8],[1,16]],n-3)
  const p=100*a/b,x=100/b,rev=n%3===2
  const why=b===16&&Math.abs(a-8)===1?'8/16 = 50%. One sixteenth is half of 12.5%, or 6.25%. So 50% '+(a===7?'−':'+')+' 6.25% = '+p+'%.':'One part is 100 ÷ '+b+' = '+x+'%. Multiply by '+a+' to get '+p+'%.'
  return rev?quiz('Write '+p+'% as a fraction.',a+'/'+b,[(a+1)+'/'+b,(a+2)+'/'+b,a+'/'+(b*2)],p+' ÷ 100 = '+(p*100)+'/10000. Reduce to '+a+'/'+b+'. '+why):num('Convert '+a+'/'+b+' to a percentage.',p,why,'%',x)
 })
 Q('tables','Tables 1–30','Split the second factor at 5, 10 or 20. Multiply the easy part first, then adjust.','For ×9, multiply by 10 and subtract the original number.',n=>{
   const a=(16+n*7)%30+1,b=2+(7+n*3)%11,k=b>=8?10:b>=4?5:2
   return num(a+' × '+b,a*b,a+' × '+k+' = '+a*k+'. '+(b===k?'That is the product.':(b>k?'Add ':'Subtract ')+Math.abs(b-k)+' × '+a+' = '+Math.abs(b-k)*a+' to get '+a*b+'.'),'',a)
 })
 Q('square','Squares and square roots','Start at a multiple of 10. Square the base, add twice the base times the gap, then add the square of the gap.','(a + b)² = a² + 2ab + b². The middle term matters.',n=>{
  const x=(22+n*13)%50+1,a=Math.floor(x/10)*10,b=x-a
  return num(n%3===2?'√'+x*x:x+'²',n%3===2?x:x*x,x+' = '+a+' + '+b+'. Square it to get '+(a*a)+' + '+2*a*b+' + '+b*b+' = '+x*x+'.')
 })
 Q('cube','Cubes and cube roots','Square first. Multiply by the same number again. For a perfect cube, narrow the root using nearby cubes, then check.','10³ = 1,000. Doubling a number multiplies its cube by 8.',n=>{
  const x=(11+7*n)%20+1
  return num(n%2?'∛'+x**3:x+'³',n%2?x:x**3,x+'² = '+x*x+'. Multiply '+x*x+' by '+x+' to get '+x**3+'.')
 })
 Q('percent','Percentage shortcuts','Split the rate into easy pieces such as 10%, 5% and 2.5%. Halve the amount each time the rate halves.','10% is one tenth. 5% is half of that.',n=>{
  const a=(21+7*n%19)*40,b=pick([17.5,12.5,22.5,15,25,35,27.5],n),p=Math.floor(b/10)*10
  return num(b+'% of '+a,a*b/100,p+'% gives '+a*p/100+'. '+(b-p)+'% gives '+a*(b-p)/100+'. Add them for '+a*b/100+'.','',a/40)
 })
 Q('multiply','Mental multiplication','Replace awkward factors with a nearby power of 10 divided by a small number. Divide first when the other factor is divisible.','25 = 100 ÷ 4. 125 = 1,000 ÷ 8.',n=>{
  const a=(6+n*5%21)*8,[b,c,d]=pick([[25,100,4],[125,1000,8],[50,100,2],[75,300,4]],n)
  return num(a+' × '+b,a*b,b+' = '+c+' ÷ '+d+'. '+a+' ÷ '+d+' = '+a/d+'. Now multiply by '+c+' to get '+a*b+'.','',b)
 })
 Q('divide','Mental division','Break the divisor into two small factors. Divide by each in turn and multiply back to check.','÷12 is ÷3 followed by ÷4.',n=>{
  const [a,b]=pick([[3,4],[4,6],[5,7],[3,8],[7,9],[6,8]],n),k=18+(13*n)%80
  return num((k*a*b)+' ÷ '+(a*b),k,'Divide by '+a+' first to get '+b*k+'. Divide by '+b+' to get '+k+'. Check '+k+' × '+a*b+' = '+k*a*b+'.')
 })
 Q('add','Fast addition and subtraction','Round one term, calculate, then undo the change. Adding too much means subtracting the excess.','Subtract 199 by subtracting 200 and adding 1 back.',n=>{
  const a=657+n*73%241,b=(2+n%4)*100,c=n%9+1,s=n%2===0
  return num(a+(s?' − ':' + ')+(b-c),s?a-b+c:a+b-c,(s?'Subtract ':'Add ')+b+' to get '+(s?a-b:a+b)+'. '+(s?'Add back ':'Take away ')+c+' to reach '+(s?a-b+c:a+b-c)+'.')
 })
 Q('approx','Approximation','Look at the spacing of the options. Round to friendly numbers. Check how far the exact product could have moved before picking.','Compare distances when two options are close.',n=>{
  const a=(5+n*3%7)*100,b=(4+n*3%6)*10,x=a-2,y=b+1
  return num('Which option is closest to '+x+' × '+y+'?',a*b,'Round to '+a+' × '+b+' = '+a*b+'. The exact product is '+x*y+', only '+Math.abs(x*y-a*b)+' away.','',5000)
 })
 Q('simplify','Order of operations','Resolve brackets and powers first. Evaluate multiplication and division from left to right, then addition and subtraction from left to right.','Multiplication and division have equal priority.',n=>{
  const a=3+n%8,b=3+n%4,k=7+2*n%13
  return num(a*k+' ÷ '+a+' × '+b+' + (18 − 9)',k*b+9,'The bracket gives 9. Divide first to get '+k+', multiply to get '+k*b+', then add 9.')
 })
 Q('ratio','Compare and reduce ratios','Divide both numbers by their greatest common factor. To compare two positive fractions, cross-multiply.','Apply the same operation on both sides of a ratio.',n=>{
  const a=3+n%9,b=a+2+(a%2===0?1:0),d=gcd(a,b),k=4+n%13
  if(n%3===1)return quiz('Which is greater, '+a+'/'+b+' or '+(a+1)+'/'+(b+1)+'?',(a+1)+'/'+(b+1),[a+'/'+b,'Equal','Cannot tell'],'Compare '+a+' × '+(b+1)+' = '+a*(b+1)+' with '+(a+1)+' × '+b+' = '+(a+1)*b+'. The second wins.')
  return quiz('Reduce '+a*k+' ∶ '+b*k+' to lowest terms.',a/d+' ∶ '+b/d,[b/d+' ∶ '+a/d,(a+1)+' ∶ '+b,a+' ∶ '+(b+1)],'Divide both by '+k*d+'. That leaves '+a/d+' ∶ '+b/d+'.')
 })
 Q('di','Data changes and averages','For growth, subtract the original and divide by the original. For an average, distribute the total equally.','Growth uses the starting value as the denominator.',n=>{
  let a=(10+n%12)*20,p=pick([15,20,25,30,35,40],n),b=a*(100+p)/100
  return n%2?num('Orders were '+a+', '+(a+25)+' and '+(a-10)+'. What was the daily average?',a+5,'Use '+a+' as a base. The deviations sum to 15. Spread this over three days and add 5.'):num('Orders rose from '+a+' to '+b+'. What was the percentage growth?',p,'Increase = '+(b-a)+'. Divide by '+a+' and multiply by 100 to get '+p+'%.','%',5)
 })
 Q('factors','Factors and multiples','Separate the shared factor from the two remaining coprime parts. For the LCM include each part once.','HCF × LCM = product of the two positive integers.',n=>{
  const a=3+n%7,b=a+1,k=4+n%11
  return num('Find the '+(n%2?'LCM':'HCF')+' of '+a*k+' and '+b*k+'.',n%2?a*b*k:k,'Write them as '+k+' × '+a+' and '+k+' × '+b+'. Consecutive integers share no factor above 1. HCF = '+k+', so LCM = '+k*a*b+'.')
 })
 Q('formula','Formula recall','Name the quantities first. Choose the equation by its units and substitute only after aligning the units.','Distance = speed × time. Simple interest = P × R × T ÷ 100.',n=>{
  const a=45+n%23,b=2+n%6
  return n%2?num('Simple interest on ₹'+a*100+' at 5% a year for '+b+' years, in rupees?',a*5*b,'Each year earns ₹'+a*5+'. For '+b+' years that is ₹'+a*5*b+'.','',50):num('At '+a+' km/h, how far in '+b*30+' minutes?',a*b/2,'Divide minutes by 60 for '+b/2+' hours. Multiply by '+a+' to get '+a*b/2+' km.',' km',5)
 })
 L('alpha','Alphabet positions','Break the alphabet into five-letter groups. Jump from a known endpoint and count only the gap.','A is 1. E, J, O, T and Y are 5, 10, 15, 20 and 25.',n=>{
   let x=1+(17+7*n)%26,k=Math.max(1,5*Math.floor(x/5))
   return num('What is the position of '+letterAt(x-1)+'?',x,letterAt(k-1)+' is '+k+'. Advance '+(x-k)+' places to '+letterAt(x-1)+', position '+x+'.')
 })
 L('reverse','Opposite letters','Pair A with Z, B with Y and so on. Subtract the forward position from 27 to get the opposite position.','Opposite positions always add to 27.',n=>{
   let x=(7+9*n)%26
   return quiz('Which letter is opposite '+alphabet[x]+'?',letterAt(25-x),[24,26,23].map(k=>letterAt(k-x)),alphabet[x]+' is '+(x+1)+'. 27 − '+(x+1)+' = '+(26-x)+', which is '+letterAt(25-x)+'.')
 })
 L('jump','Alphabet jumps','Count moves after the starting letter. For circular jumps, wrap Z to A and A to Z.','A one-step jump from P lands on Q.',n=>{
   const x=(15+7*n)%26,d=(n%2?-1:1)*(2+(5+n)%10)
   return quiz('Move '+Math.abs(d)+' letters '+(d<0?'back':'forward')+' from '+alphabet[x]+', wrapping if needed.',letterAt(x+d),[1,-1,2].map(i=>letterAt(x+d+i)),'Start at '+(x+1)+', move '+d+' positions and wrap within 1–26. Land at '+(letterAt(x+d).charCodeAt(0)-64)+', '+letterAt(x+d)+'.')
 })
 L('ejoty','EJOTY anchors','Recite E–J–O–T–Y as the five anchors. Work backwards from the next anchor to retrieve a letter by number.','E 5 · J 10 · O 15 · T 20 · Y 25.',n=>{
   const x=2+(11+n*7)%24,k=Math.ceil(x/5)*5
   return quiz('Which letter is at position '+x+'?',letterAt(x-1),[x,x-2,x+1].map(letterAt),letterAt(k-1)+' is '+k+'. Go back '+(k-x)+' to '+letterAt(x-1)+'.')
 })
 L('series','Number series','Write consecutive differences. If they change regularly, continue that pattern and add the next gap to the last term.','Try differences first, then ratios and alternating positions.',n=>{
   const x=3+n%18,d=5+n%6,h=2+n%4,a=[x]
   for(let i=0;i<5;i++)a.push(a.at(-1)+d+i*h)
   return num(a.slice(0,5).join(', ')+', ?',a[5],'Gaps are '+[0,1,2,3].map(i=>d+i*h).join(', ')+'. They grow by '+h+'. Add '+(d+4*h)+' to '+a[4]+'.')
 })
 L('parallel','Interleaved series','When a sequence keeps jumping up and down, separate positions 1, 3, 5 from 2, 4, 6. Extend the lane containing the blank.','Label the positions before calculating.',n=>{
   const x=2+n%8,y=41+n%17,d=2+n%5
   return num([x,y,x+d,y-3,x+2*d,y-6].join(', ')+', ?',x+3*d,'The blank is at position 7. Odd terms climb by '+d+', so add '+d+' to '+(x+2*d)+'.')
 })
 L('continuous','Continuous patterns','Test the shortest repeating block that explains every visible letter. Align each blank with the same place in a complete block.','A blank occupies one position.',n=>{
   const s=pick(['ABAC','BCDA','ABCD','CABD','ADCB','DABC'],n),i=4+n%4
   return quiz('The four-letter block repeats. Fill the gap in '+[...(s+s+s)].map((c,j)=>j===i?'_':c).join(' ')+'.',s[i-4],['A','B','C','D'],'The first block is '+s+'. Position '+(i+1)+' copies position '+(i-3)+', so use '+s[i-4]+'.')
 })
 L('code','Coding and decoding','Compare a known word with its code letter by letter. Check that the same shift works in every position. Apply it to the new word.','Write the shifts above the letters. Wrap after Z.',n=>{
   const w=pick(['SUN','RED','SKY','AIR','PEN','LOG','OWL'],n),d=1+n%6,shift=(s,t)=>[...s].map(c=>letterAt(alphabet.indexOf(c)+t)).join('')
   return quiz('CAT becomes '+shift('CAT',d)+'. Encode '+w+' by the same fixed shift.',shift(w,d),[d-1,d+1,-d].map(k=>shift(w,k)),'Advance each letter by '+d+'. '+[...w].map(c=>c+' becomes '+shift(c,d)).join(', ')+'.')
 })
 L('direction','Direction compass','Mark eight compass points clockwise, 45° apart. Convert the turn to steps. Add clockwise and subtract anticlockwise.','A quarter turn is two steps on an eight-point compass.',n=>{
   const a=['N','NE','E','SE','S','SW','W','NW'],x=(5+n*3)%8,d=(n%2?-1:1)*(1+(n+2)%7),k=x+d+8
   return quiz('Face '+a[x]+'. Turn '+Math.abs(d)*45+'° '+(d<0?'anticlockwise':'clockwise')+'. Where do you face?',pick(a,k),[1,2,7].map(t=>pick(a,k+t)),'Move '+Math.abs(d)+' steps of 45°. Trace '+[a[x],...Array.from({length:Math.abs(d)},(_,i)=>pick(a,x+8+Math.sign(d)*(i+1)))].join(' · ')+'.')
 })
 L('rank','Ranking and positions','Add the ranks from opposite ends for the same person, then subtract one because that person was counted twice.','Left + right = total + 1.',n=>{
   const l=6+n%11,r=12+3*n%19
   return num('Asha is '+l+' from the left and '+r+' from the right, counting from 1. How many people?',l+r-1,'There are '+(l-1)+' before Asha and '+(r-1)+' after her. Include Asha once to get '+(l+r-1)+'.')
 })
 L('memory','Working memory','Chunk the list into pairs, mentally rehearse each pair and then reverse the pair order and the digits within each pair.','For 12 | 34, reverse the pairs and reverse inside each to get 43 | 21.',n=>{
   const a=shuffle([...'123456789'],seeded('memory'+n)).slice(0,6),rev=a.slice().reverse().join('')
   return quiz('Select the digits in reverse order.',rev,[a.join(''),[...a.slice(3),...a.slice(0,3)].join(''),rev.slice(1)+rev[0]],'Start with '+a.join('')+'. Read from right to left to get '+rev+'.',{memory:a.join(' ')})
 })
 L('machine','Machine input and output','Identify what becomes fixed at each step. Apply the rule to the remaining items while preserving their relative order.','Track the sorted prefix separately from the unsorted tail.',n=>{
   const a=shuffle([1,2,3,4,5,6,7,8,9],seeded('input'+n)).slice(0,5),s=a.slice().sort((a,b)=>a-b),b=[s[0],s[1],...a.filter(x=>x>s[1])].join(' ')
   return quiz('Input '+a.join(' ')+'. Each step moves the smallest remaining number to the end of the sorted prefix. Output after two steps?',b,[s.slice().reverse().join(' '),[s[1],s[0],...s.slice(2)].join(' '),[s[2],s[1],s[0],s[3],s[4]].join(' ')],'Fix '+s[0]+' and then '+s[1]+'. Keep the other numbers in input order. Result '+b+'.')
 })
 return {units,quiz,num,add,pick,cards}
})()

