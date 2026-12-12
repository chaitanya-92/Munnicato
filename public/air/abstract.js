;(function(g){
 const bank=[],mod=(v,n)=>(v%n+n)%n;
 const colors=['#202932','#465967','#536673'];
 // A chiral marker, four dot locations and fill state; all choices are distinguishable.
 function tile(angle,dot,fill,shape=0,mirror=false){
  return {angle:mod(angle,8),dot:mod(dot,4),fill:mod(fill,2),shape:mod(shape,3),mirror:!!mirror};
 }
 const key=t=>[t.angle,t.dot,t.fill,t.shape,Number(t.mirror)].join(':');
 function svg(t){
  if(!t)return '<svg viewBox="0 0 76 76" aria-label="Missing figure"><rect x="2" y="2" width="72" height="72" rx="9" fill="#f5f7f6" stroke="#b7b6b0" stroke-dasharray="4 3"/><text x="38" y="47" text-anchor="middle" font-size="28" fill="#555">?</text></svg>';
  const shapes=['M-13 -14H10V-6H-3V14H-13Z','M-13 -14H13V-6H2V4H9V14H-13Z','M-14 -12H14V-2H4V13H-7V-2H-14Z'];
  const pts=[[17,17],[59,17],[59,59],[17,59]],p=pts[t.dot];
  return '<svg viewBox="0 0 76 76" role="img" aria-label="Figure"><rect x="2" y="2" width="72" height="72" rx="8" fill="#ffffff" stroke="#b8b9c1"/><g transform="translate(38 38) rotate('+(t.angle*45)+') scale('+(t.mirror?-1:1)+' 1)"><path d="'+shapes[t.shape]+'" fill="'+(t.fill?colors[t.shape]:'none')+'" stroke="'+colors[t.shape]+'" stroke-width="2.6" stroke-linejoin="round"/></g><circle cx="'+p[0]+'" cy="'+p[1]+'" r="3.5" fill="#252c39"/></svg>';
 }
 function add(id,topic,prompt,figures,answer,alts,explanation,columns){
  const opts=[answer,...alts],unique=new Set(opts.map(key));
  if(unique.size!==5)throw Error('Duplicate figure '+id);
  const shift=bank.length%5,choices=opts.slice(shift).concat(opts.slice(0,shift));
  bank.push({id:'ar-v1-'+id,topic,label:topic,prompt,figures,visualChoices:choices,columns,choices:choices.map((_,i)=>'Figure '+String.fromCharCode(65+i)),correct:choices.findIndex(x=>key(x)===key(answer)),explanation,difficulty:'standard',seconds:35,source:'original-generated'});
 }
 for(let i=0;i<72;i++){
  const a=i%8,d=Math.floor(i/8)%4,f=Math.floor(i/32)%2,s=i%3,step=1+(i%3),ds=1+(Math.floor(i/3)%3);
  const at=n=>tile(a+n*step,d+n*ds,f+n,s),v=at(4);
  add('series-'+i,'Pattern evolution','Choose the figure that continues the series.',[at(0),at(1),at(2),at(3),null],v,[tile(v.angle+1,v.dot,v.fill,s),tile(v.angle,v.dot+1,v.fill,s),tile(v.angle,v.dot,1-v.fill,s),tile(v.angle-step,v.dot-ds,v.fill,s)],'At each step the shape rotates '+(step*45)+'° clockwise, the corner dot advances '+ds+' clockwise position(s), and the fill alternates. Apply all three changes.',5);
  const start=tile(a,d,f,s),end=tile(a+step,d+ds,1-f,s),other=tile(a+3,d+2,f,s),w=tile(other.angle+step,other.dot+ds,1-other.fill,s);
  add('analogy-'+i,'Figure analogy','A changes into B. Apply the same changes to C.',[start,end,other,null],w,[tile(w.angle+1,w.dot,w.fill,s),tile(w.angle,w.dot+1,w.fill,s),tile(w.angle,w.dot,1-w.fill,s),tile(w.angle-step,w.dot,w.fill,s)],'A → B rotates '+(step*45)+'°, moves the dot '+ds+' clockwise position(s), and reverses the fill. Repeat those changes on C.',4);
  const m=(r,c)=>tile(a+r*step+c*2,d+r+c*ds,f+r+c,s),z=m(2,2);
  add('matrix-'+i,'Matrix master','Complete the missing cell in the 3 × 3 matrix.',Array.from({length:9},(_,n)=>n===8?null:m(Math.floor(n/3),n%3)),z,[tile(z.angle+1,z.dot,z.fill,s),tile(z.angle,z.dot+1,z.fill,s),tile(z.angle,z.dot,1-z.fill,s),tile(z.angle-2,z.dot-1,z.fill,s)],'Across each row, rotate 90°, move the dot '+ds+' position(s), and toggle fill. Down each column, rotate '+(step*45)+'°, advance the dot one corner and toggle fill. Both rules give the same last cell.',3);
 }
 for(let i=0;i<48;i++){
 const a=i%8,d=Math.floor(i/8)%4,f=i%2,s=Math.floor(i/4)%3,v=tile(a,d,f,s);
 for(const axis of ['vertical','horizontal']){
  const vert=axis==='vertical',target=tile(vert?-a:4-a,(vert?[1,0,3,2]:[3,2,1,0])[d],f,s,true);
  add(axis+'-'+i,vert?'Mirror maze':'Water reflection','Choose the '+(vert?'mirror image (vertical mirror to the right)':'water image (horizontal mirror below)')+' of the figure.',[v,null],target,[tile(target.angle,target.dot,f,s,false),tile(target.angle+1,target.dot,f,s,true),tile(target.angle,target.dot+1,f,s,true),tile(target.angle,target.dot,1-f,s,true)],'Reflect the entire figure across the '+axis+' axis. The asymmetric shape is reversed, the corner dot changes to the opposite '+(vert?'horizontal':'vertical')+' position, and the fill stays unchanged.',2);
 }
 }
 g.CatosAbstract={bank,svg,key};
})(globalThis);

