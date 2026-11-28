// Digital level and approximate voiced fundamental frequency, not SPL or clinical measurements.
export function voiceMeasurements(samples,sampleRate){
 if(!samples?.length||!Number.isFinite(sampleRate)||sampleRate<=0)return {db:null,pitch:null};
 let mean=0;for(const x of samples)mean+=x;mean/=samples.length;
 let sum=0;for(const x of samples)sum+=(x-mean)**2;
 const rms=Math.sqrt(sum/samples.length),db=Math.max(-100,20*Math.log10(Math.max(rms,0.00001)));
 if(db<-50)return {db,pitch:null};
 const min=Math.max(2,Math.floor(sampleRate/450)),max=Math.min(Math.floor(sampleRate/65),Math.floor(samples.length/2)-1);
 let previous=0,before=0,best=0,bestLag=0;
 for(let lag=min;lag<=max;lag++){
  let cross=0,aa=0,bb=0;
  for(let i=0;i<samples.length-max;i+=2){const a=samples[i]-mean,b=samples[i+lag]-mean;cross+=a*b;aa+=a*a;bb+=b*b;}
  const score=cross/Math.sqrt(Math.max(aa*bb,1e-12));
  if(lag>min+1&&previous>before&&previous>=score&&previous>.8){bestLag=lag-1;best=previous;break;}
  before=previous;previous=score;
 }
 return {db,pitch:best>.8?Math.round(sampleRate/bestLag):null};
}
