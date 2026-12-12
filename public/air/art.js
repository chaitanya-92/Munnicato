// Original sprites drawn on a low-resolution canvas for crisp scaling.
function paint(canvas,kind) {
 const hero=kind==='sky', W=hero?254:112,H=hero?90:52
 canvas.width=W;canvas.height=H
 const ctx=canvas.getContext('2d')
 ctx.imageSmoothingEnabled=false
 const ink='#241f36',milk='#fffdf2',gold='#ffcc3b',orange='#f98a3e',lilac='#b395ff',purple='#7854d4',pink='#ff7469',green='#62cf92',darkGreen='#279475',blue='#6299fa'
 function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
 function pixel(x,y,c){rect(x,y,1,1,c)}
 function box(x,y,w,h,c,r=1,edge=ink){
   rect(x+r,y,w-2*r,h,edge);rect(x,y+r,w,h-2*r,edge)
   rect(x+r,y+1,w-2*r,h-2,c);rect(x+1,y+r,w-2,h-2*r,c)
 }
 function line(x,y,u,v,c,k=1){
  const n=Math.max(1,Math.abs(x-u),Math.abs(y-v))
  for(let i=0;i<=n;i++)rect(x+(u-x)*i/n,y+(v-y)*i/n,k,k,c)
 }
 function disc(x,y,r,c){for(let i=-r;i<=r;i++){let l=Math.round(Math.sqrt(r*r-i*i));rect(x-l,y+i,l*2+1,1,c)}}
 function sparkle(x,y,c=milk,s=2){rect(x-s,y,s*2+1,1,c);rect(x,y-s,1,s*2+1,c);if(s>=3)rect(x-1,y-1,3,3,c)}
 function draw(x,y,rows,palette,k=1){rows.forEach((row,j)=>[...row].forEach((v,i)=>{if(palette[v])rect(x+i*k,y+j*k,k,k,palette[v])}))}
 function cloud(x,y,c,shade,z=1){
 const rows=['        ####','      ########','     ##########','    ############ ##','  ##################',' #####################','#######################','  +++++++++++++++++++']
 draw(x,y,rows,{'#':c,'+':shade},z)
 }
 function coin(x,y){box(x,y,10,13,'#fc903a',2);rect(x+1,y+3,8,6,gold);rect(x+2,y+1,6,10,gold);rect(x+2,y+2,2,6,milk);rect(x+4,y+1,3,1,milk);rect(x+5,y+3,2,7,'#d6762c');rect(x+4,y+4,1,5,'#efa42d');pixel(x+7,y+9,milk)}
 function bush(x,y,c,c2){
  for(let [a,b,r] of [[0,0,5],[6,-4,7],[14,-1,5],[20,1,4]]){disc(x+a,y+b,r,c);disc(x+a-1,y+b-1,r-1,c2)}
  rect(x+1,y-6,2,1,'#c8ec86');rect(x+4,y-8,3,1,'#c8ec86')
 }
 function platform(x,y,w){
   rect(x,y,w,30,ink);rect(x+1,y+1,w-2,28,'#a06063');rect(x+2,y+7,w-4,24,'#d08566')
   for(let i=x+2;i<x+w-3;i+=5)for(let j=y+8;j<90;j+=4){let n=(i*11+j*7)%15; if(n%3!==0)rect(i+n%3,j,2,2,n%2===0?'#ae6062':'#edac70')}
   rect(x,y,w,6,ink);rect(x+1,y+1,w-2,4,'#52bd79');rect(x+1,y+1,w-2,2,'#a6ed6b')
   for(let i=x+2;i<x+w-4;i+=6){let h=i%3;rect(i-1,y+5,5,h+2,ink);rect(i,y+4,3,h+2,'#52bd79');rect(i+1,y+2,2,2,'#a6ed6b')}
 }
 function flower(x,y,c){rect(x,y,1,6,'#356776');rect(x-2,y+3,2,1,darkGreen);rect(x+1,y+2,2,1,darkGreen);rect(x-1,y-2,3,5,c);rect(x-2,y-1,5,3,c);pixel(x,y,orange)}
 if(hero){
  cloud(10,25,'#e4ddff','#d8cdff')
  cloud(62,49,'#f4efff','#e0d9ff',2)
  cloud(109,3,'#e3ddff','#d7caff')
  cloud(228,9,'#f1edff','#e1d6ff',2)
  cloud(184,45,'#e9e2ff','#dbceff')
  cloud(35,65,'#e3ddff','#d8cbff')
  for(const [x,y,s] of [[51,15,2],[94,35,3],[72,24,1],[138,19,2],[199,8,1],[219,28,3],[232,46,2],[113,53,1],[38,50,1],[18,60,2],[170,13,3],[250,31,2],[58,42,1]])sparkle(x,y,milk,s)
  for(let i=34;i<254;i+=2){
    let t=84-Math.max(0,22-Math.abs(i-87)*.75,17-Math.abs(i-122)*.8,28-Math.abs(i-218)*.9,35-Math.abs(i-263)*.75,12-Math.abs(i-174))
    let h=Math.round(t/2)*2;rect(i,h,2,90-h,'#9d8de4');rect(i,h,2,2,'#b1a5f1')
    let b=Math.round((83-5*Math.cos(i*.13)-3*Math.sin(i*.08))/2)*2
    rect(i,b,2,90-b,'#8474d0')
  }
  // Distant towers
  for(let [x,y,w] of [[77,59,9],[87,52,10],[98,63,7],[225,53,9],[234,44,11],[246,55,10]]){
     rect(x,y,w,29,'#a293df');rect(x+1,y+1,2,26,'#b2a6ef')
     for(let i=0;i<w;i+=4)rect(x+i,y-2,2,3,'#a293df')
     rect(x+4,y+4,2,4,'#9280cc')
  }
  for(let [x,y] of [[48,88],[71,87],[85,85],[105,84],[126,89],[185,87],[202,84],[215,72],[232,71],[248,68]])bush(x,y,'#4596a0','#7cc2ac')
  for(let [x,y] of [[63,86],[99,82],[114,82],[222,69],[246,69]])bush(x,y,'#328866','#78d378')
  platform(51,84,88);platform(206,71,55)
  flower(106,77,'#fff6fc');flower(115,78,'#ffd83d');flower(229,64,'#fffcca');flower(239,64,'#ffaca7')
  // Leaping tuxedo cat with a gold scarf
  const cats=[
  '                      XX           XX   ',
  '                      XbX         XbX   ',
  '                      XbbXX     XXbbX   ',
  '                     XXbppbXXXXXbppbX   ',
  '                     XbbpbbbbbbbbbpbbX  ',
  '                     XbbbbbbbbbbbbbbbX  ',
  '                     XbbbbbbbbbbbbbbbbX ',
  '           XXXX     XbbbbbbbbbbbbbbbbbX ',
  '          XyyyyXXXXX XbbbbbbwwbbbbbwwbX ',
  '           XoyyyyyyyXXbbbbbbwwbbbbbwwbX ',
  '            XXooyyyyyXbbbbbbwWbbbbbWwbX ',
  '              XXXoooyXbbbbbbbbbbppbbbbX ',
  '           XXXXyyyyoyoXbbpppbbwbbbbwbX  ',
  '          XyyyyyoooooXXbbbbbbbwwwwwwbX  ',
  '    XXX    XoooXXXXXXyyXXbbbbbbbbbbXX   ',
  '   XwwX     XXX   XXbyyyyXXXXXXXXXX  XX ',
  '   XwwX        XXXbbbooyyyyyyyyyyoXXXwwX',
  '   XbbX      XXbbbbbbbXoooyyyyooXbbbbwwX',
  '   XbbXX  XXXbbbbbbbbbbXXXoooXXXbbbXXXX ',
  '    XbbbXXbbbbbbbbbbbbbbbbXXwwbbXXX     ',
  '     XXbbbbbbbbbbbbbbbbwwwwwwwXX        ',
  '       XXXXbbbbbbbbbbwwwwwwwXX          ',
  '          XbbbbbbXXbbbwwwXXX            ',
  '         XbbbbXXX  XbbbXX               ',
  '        XwwXXX     XbbwX                ',
  '        XwwX        XwwX                ',
  '         XX          XX                 ']
  draw(108,15,cats,{X:'#1f1c31',b:'#383149',p:'#ff9386',w:milk,W:'#cec9f4',y:'#ffdb3e',o:'#ff942f'},2)
  coin(191,21);coin(206,31);coin(220,45)
  sparkle(190,16,'#fff8cb',2);sparkle(216,31,'#fff8cb',1);sparkle(217,55,'#fff8cb',1)
  for(let [x,y,n] of [[118,38,8],[99,49,15],[108,58,10],[112,35,4],[94,49,3]])rect(x,y,n,1,milk)
  return
 }
 const shade={words:'#e6ab54',seats:'#51b799',stack:'#ec8c7d',cipher:'#829ff0',read:'#ab8ae0',route:'#8fc15e'}[kind]
 function deco(){
   const s=kind==='seats'||kind==='read'?4:0
   for(let [x,y,r] of [[24-s,26,2],[78+s,10,2],[93,32,1],[30-s,39,1],[87+s,22,1],[17,34,1],[35,14,1]])sparkle(x,y,milk,r)
   for(let [x,y] of [[30-s,19],[85+s,35],[75+s,43],[20,41]])sparkle(x,y,shade,1)
   rect(38,43,36,2,shade);rect(42,42,28,4,shade)
 }
 deco()
 function letter(x,y,rows,c,k){draw(x,y,rows,{'1':c},k)}
 if(kind==='words'){
  function tile(x,y,c,t,b,rows){box(x,y,21,24,b,2);box(x,y,21,21,c,2);rect(x+2,y+1,16,1,t);rect(x+1,y+2,1,15,t);letter(x+5,y+4,rows,ink,2)}
  tile(36,11,'#ff9384','#ffd5b4','#c75557',['01110','11011','10001','11111','10001','10001','10001'])
  tile(55,18,'#95c3ff','#e3f5ff','#5d74c5',['11110','10001','10001','11110','10001','10001','11110'])
  sparkle(67,10,milk,3)
 } else if(kind==='seats'){
  function kitty(x,y,c,d){
    box(x+2,y+11,16,13,c,3);rect(x+7,y+15,6,7,milk)
    draw(x,y,[
     ' XX             XX ',' XcXX         XXcX ',' XcpcXXXXXXXXXcpcX ',' XcccccccccccccccX ',' XcccccccdcdcccccX ','XccccccccdcdccccccX','XcccccccccccccccccX','XccccXcccccccXccccX','XccccXcccccccXccccX','XcppcccccpcccccppcX','XccccccXcXcXccccccX',' XccccccXcXccccccX ','  XXcccccccccccXX  ','    XXXXXXXXXXX    '],{X:ink,c,d,p:'#ff9288'})
   box(x+1,y+20,8,5,milk);box(x+11,y+20,8,5,milk)
  }
  box(30,32,53,6,'#bb7453');rect(31,33,51,2,'#f9bf79');box(34,37,5,7,'#965859');box(74,37,5,7,'#965859')
  kitty(35,12,'#ffb356','#e47a47');kitty(58,12,'#73649a','#474164')
  draw(53,3,[' XX XX ','XrrXrrX','XrrrrrX',' XrrrX ','  XrX  ','   X   '],{X:ink,r:pink})
 } else if(kind==='stack'){
   for(let [x,y,c,d,r] of [[38,32,blue,'#5262b0',0],[34,22,gold,orange,1],[41,12,green,darkGreen,0]]){
    box(x,y,35,12,d,2);rect(x+2,y+1,31,3,c);rect(x+2,y+4,31,1,ink);rect(x+(r?1:5),y+5,29,5,milk);rect(x+(r?1:5),y+8,26,1,'#dec4bd');rect(x+(r?30:4),y+4,1,7,ink);rect(x+5,y+1,20,1,milk)
   }
   rect(62,17,6,9,ink);rect(63,17,4,8,pink);rect(64,24,2,2,ink)
   sparkle(68,7,milk,2)
 } else if(kind==='cipher'){
    disc(56,19,12,ink);disc(56,19,10,'#b8bfd4');disc(56,19,8,milk);disc(56,19,6,ink);disc(56,19,5,'#bbd6ff')
    rect(44,19,25,6,ink);rect(46,19,4,6,milk);rect(63,19,4,6,'#b8bfd4');rect(51,19,11,4,'#bbd6ff')
    box(40,20,33,24,orange,2);rect(41,22,31,17,gold);rect(43,21,27,2,'#fff198');rect(42,24,2,11,'#fff198')
    disc(56,29,4,ink);rect(54,30,5,7,ink);pixel(55,27,milk);sparkle(74,18,milk,3)
 } else if(kind==='read'){
   box(35,9,28,33,'#e8d6cc',2);rect(36,10,25,29,milk);rect(39,14,14,3,pink)
   for(let j=20;j<36;j+=4)rect(39,j,j===32?10:17,1,'#847391')
   line(64,30,75,41,ink,6);line(66,31,76,41,ink,5);line(66,32,75,41,orange,3)
   disc(60,24,13,ink);disc(60,24,12,blue);disc(60,24,10,ink);disc(60,24,9,'#bbebfa')
   line(53,23,58,18,milk,2);line(61,30,65,26,milk,2);sparkle(74,13,milk,2)
 } else {
   draw(34,20,['      XXXX          XXXX','   XXXggggXXX    XXXggggXX','XXXggggggggggXXXXggggggggX','XgggggggggggggXggggggggggX','XgggggggXgggggXggggggggggX','XgggggggXgggggXggggggggggX','XgggggggXgggggXggggggggggX','XgggggggXgggggXggggggggggX','XgggggggXgggggXggggggggggX','XggggXXXgXXXggXgggggXXXggX','XgXXX       XXXXXX     XXX','XX'],{X:ink,g:'#ffdf91'},2)
   for(let [x,y] of [[40,35],[43,32],[47,31],[51,33],[55,34],[60,33],[63,31],[65,28]])rect(x,y,2,2,'#aa6051')
   disc(64,17,10,ink);disc(64,17,9,pink)
   for(let j=0;j<8;j++){rect(57+j,23+j,15-j*2,1,ink);if(j<7)rect(58+j,23+j,13-j*2,1,pink)}
   disc(64,17,5,ink);disc(64,17,4,milk);sparkle(49,16,milk,2)
 }
}
