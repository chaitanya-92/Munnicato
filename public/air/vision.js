;(function({add,cards,quiz,pick,num}){
cards('VARC','context','Context clues','Hide the unfamiliar word. Look for a contrast, a definition or an example nearby. Insert your prediction and check the whole sentence.','Words like “unlike” often point to an opposite.',[
['“Unlike her impulsive colleague, Mira was circumspect.” What does circumspect mean?','Cautious','Reckless','Talkative','Famous','Unlike signals a contrast with impulsive behaviour.'],
['“The soil was arid. Even after light rain it remained dry and cracked.” What is arid?','Dry','Rich','Wet','Soft','The next sentence supplies the clues dry and cracked.'],
['“The route was circuitous, taking us through three villages to reach the adjoining field.” Meaning?','Indirect','Short','Unsafe','Steep','The destination is close, yet the journey makes several detours.']])
const grid=(bits,blank=false)=>{
 const cells=Array.from({length:9},(_,i)=>'<rect x="'+(4+i%3*20)+'" y="'+(4+Math.floor(i/3)*20)+'" width="18" height="18" rx="3" fill="'+(bits.includes(i)?'#534097':'#ecebf4')+'"/>').join('')
 return '<svg role="img" aria-label="'+(blank?'Missing tile':'Filled cells '+bits.map(x=>x+1).join(', '))+'" viewBox="0 0 66 66">'+(blank?'<text x="33" y="43" font-size="30" text-anchor="middle">?</text>':cells)+'</svg>'
}
const spin=(s,d=1)=>s.map(i=>{for(let j=0;j<d;j++)i=i%3*3+2-Math.floor(i/3);return i})
const mirror=(s,vertical)=>s.map(i=>vertical?i+2-2*(i%3):i+6-6*Math.floor(i/3))
const form=n=>spin(pick([[0,1,3,6],[0,1,2,3,7],[0,3,4,5,6,7]],n),n%4)
const row=(...items)=>'<div class="lm-tiles">'+items.map(x=>Array.isArray(x)?grid(x):x).join('')+'</div>'
const missing=grid([],true)
function visual(prompt,right,others,why,art,n){
 const seen=new Set(),set=[]
 for(const a of [right,...others,...[0,1,2,3,4,5,6,7,8].map(i=>[i,4,5])]){
  const key=a.slice().sort().join()
  if(!seen.has(key)){seen.add(key);set.push(a)}
  if(set.length===4)break
 }
 const v=shuffle(set,seeded('view'+n+prompt)),ans='ABCD'[v.indexOf(right)]
 return quiz(prompt,ans,[...'ABCD'],why,{art,tiles:Object.fromEntries(v.map((a,i)=>['ABCD'[i],grid(a)])),visual:true})
}
const A=(...args)=>add('Abstract',...args)
A('turn','Rotation','Pick one corner and one neighbouring edge as landmarks. Move both through the same angle around the centre.','A clockwise quarter turn sends top left to top right.',n=>{
 const s=form(n),d=1+n%3
 return visual('Rotate this tile '+90*d+'° clockwise.',spin(s,d),[0,1,2,3].map(k=>spin(s,k)),'Turn the entire tile '+d+' quarter turn(s) clockwise. Follow the arm and the corner together.',row(s),n)
})
for(const vertical of [true,false])A(vertical?'mirror':'water',vertical?'Mirror images':'Water images',vertical?'Imagine a vertical mirror on the right. Keep each row and swap the left and right columns.':'Imagine a horizontal mirror below. Keep the columns and swap the top and bottom rows.',vertical?'Middle-column cells stay fixed.':'Middle-row cells stay fixed.',n=>{
 const s=form(n)
 return visual('Find the '+(vertical?'left–right reflection.':'top–bottom reflection.'),mirror(s,vertical),[s,mirror(s,!vertical),spin(s,2)],vertical?'Read each row backwards. The top row stays on top.':'Exchange the first and third rows. Left remains left.',row(s),n)
})
A('shapemem','Shape memory','Encode the figure as three short rows. Say which row is full, then which corner is empty. Cover it and rebuild.','Read left to right, top to bottom.',n=>{
 const s=form(n)
 return {...visual('Which tile did you see?',s,[spin(s),mirror(s,true),spin(s,2)],'The filled positions, numbered 1 to 9 by rows, are '+s.map(k=>k+1).sort().join(', ')+'.','',n),memoryArt:row(s)}
})
A('count','Count hidden squares','Count all possible sizes, starting with the smallest. A 2 × 2 square can begin at every intersection that leaves two cells to the right and below.','In an n × n grid add 1² through n².',n=>{
 const k=2+n%5,a=Array.from({length:k},(_,j)=>(j+1)**2),ans=a.reduce((x,y)=>x+y)
 const art='<div class="lm-gridpic"><svg viewBox="0 0 100 100" aria-label="'+k+' by '+k+' grid">'+Array.from({length:k+1},(_,i)=>'<path d="M2 '+(2+96*i/k)+'H98 M'+(2+96*i/k)+' 2V98" stroke="#51418a" fill="none" stroke-width="1.5"/>').join('')+'</svg></div>'
 return {...num('How many squares of all sizes are in this grid?',ans,'Count by side length, starting with one cell. '+a.reverse().join(' + ')+' = '+ans+'.'),art}
})
A('pattern','Pattern recognition','Look for the smallest repeated block. Separate shape from position, then count how far into the block you are.','Repeat the cycle, including empty cells.',n=>{
 const s=form(n),a=spin(s),b=spin(s,2)
 return visual('A three-tile cycle repeats. Complete it.',b,[a,s,spin(s,3)],'Positions 4 and 5 repeat 1 and 2. Position 6 repeats tile 3.',row(s,a,b,s,a,missing),n)
})
A('vseries','Figure series','Compare the same landmark across consecutive tiles. Check that the turn is identical in both gaps.','Track movement before details such as fill.',n=>{
 const s=form(n),d=n%2?3:1
 return visual('Continue the sequence of equal turns.',spin(s,d*3),[s,spin(s,d),spin(s,d*2)],'Each frame moves a quarter turn '+(d===1?'clockwise':'anticlockwise')+'. Repeat it once more.',row(s,spin(s,d),spin(s,2*d),missing),n)
})
A('analogy','Figure analogy','Name the change in the first pair. Apply that exact operation to the new starting figure.','Carry over the operation, not the final appearance.',n=>{
 const a=form(n),s=form(n+1),d=1+n%3
 return visual('Match the rotation in the first pair.',spin(s,d),[0,1,2,3].map(k=>spin(s,k)),'The first pair rotates '+90*d+'° clockwise. Rotate the second starting figure by the same angle.',row(a,spin(a,d)) + row(s,missing),n)
})
A('oddfig','Odd figure out','Find what is preserved by a turn. Test each candidate against one reference shape without flipping the page.','A reflection reverses handedness. Rotation preserves it.',n=>{
 const s=form(n)
 return visual('Three choices are rotations of one shape. Find the reflected one.',mirror(s,true),[s,spin(s),spin(s,2)],'Turning three choices makes them coincide. The odd tile needs a flip.','',n)
})
A('shade','Shading patterns','Count filled cells first. Check the order in which empty positions change.','Separate the count rule from the position rule.',n=>{
 const cells=spin([0,1,2,3,4,5,6,7,8],n%4),m=1+n%4,s=k=>cells.slice(0,k)
 return visual('One cell fills at each step. Continue in the same order.',s(m+3),[s(m+2),s(m+4),s(m+1)],'The filled counts are '+[m,m+1,m+2].join(', ')+'. The next count is '+(m+3)+'.',row(s(m),s(m+1),s(m+2),missing),n)
})
A('track','Track two elements','Trace each moving cell separately. One travels between corners, the other between edge centres. Combine their destinations.','Check the two paths independently.',n=>{
 const r=[0,2,8,6],b=[1,5,7,3],f=i=>[pick(r,n+i),pick(b,n+8-i)]
 return visual('The two cells move along opposite paths. Choose the next frame.',f(3),[f(2),[f(3)[0],f(2)[1]],[f(2)[0],f(3)[1]]],'The corner cell moves clockwise one corner. The edge cell travels anticlockwise one edge.',row(f(0),f(1),f(2),missing),n)
})
A('matrix','Matrix completion','Read each row as an equation. Test how the first two cells produce the third, then repeat on the next row.','Try combining filled cells before trying rotations.',n=>{
 const a=spin([0,4],n%4),b=spin([2,5],n%4),c=spin([6,8],n%4),d=spin([1,7],n%4)
 return visual('Use the same overlay rule in both rows.',c.concat(d),[a.concat(d),a.concat(b),c.concat(b)],'The third tile keeps all marks in either of the first two. Combine both marks from each bottom tile.',row(a,b,a.concat(b))+row(c,d,missing),n)
})
A('overlay','Superimposition','Imagine stacking two transparent sheets. Check whether shared cells stay or cancel under the given rule.','For union, keep a mark if either sheet contains it.',n=>{
 const a=spin([0,1,4],n%4),b=spin([4,6,8],n%4)
 return visual('Combine the two tiles. Keep an overlap filled once.',[...new Set([...a,...b])],[a,b,[...a,...b].filter(i=>i!==4)],'The two centre marks overlap. 3 + 3 − 1 leaves five filled cells.',row(a,b),n)
})
A('transform','Multiple transformations','Perform operations one at a time in the specified order. Sketch the intermediate position before applying the next change.','Rotating then reflecting can differ from reflecting then rotating.',n=>{
 const s=form(n),d=n%2?3:1,t=spin(s,d)
 return visual('Rotate '+90*d+'° clockwise, then swap left and right.',mirror(t,true),[t,spin(mirror(s,true),d),mirror(s,true)],'Rotate first. Then reverse the columns of the rotated tile. Keep its rows in place.',row(s),n)
})
})(Tutor)

