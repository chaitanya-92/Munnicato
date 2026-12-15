// Render-thread microphone conversion to mono 16 kHz, 16-bit little-endian PCM.
// 100 ms packets keep the WebSocket overhead low and avoid blocking the UI.
class GeminiPcmProcessor extends AudioWorkletProcessor {
  constructor(){
    super();this.phase=0;this.sum=0;this.count=0;this.packet=new Int16Array(1600);this.offset=0;this.enabled=true;
    this.port.onmessage=e=>{this.enabled=e.data===true;this.phase=0;this.sum=0;this.count=0;this.offset=0;};
  }
  process(inputs){
    const input=inputs[0]?.[0];if(!input||!this.enabled)return true;
    for(const sample of input){
      this.sum+=sample;this.count++;this.phase+=16000;
      if(this.phase>=sampleRate){
        this.phase-=sampleRate;const v=Math.max(-1,Math.min(1,this.sum/this.count));this.sum=0;this.count=0;
        this.packet[this.offset++]=v<0?v*32768:v*32767;
        if(this.offset===this.packet.length){
          const data=this.packet.buffer;this.port.postMessage(data,[data]);this.packet=new Int16Array(1600);this.offset=0;
        }
      }
    }
    return true;
  }
}
registerProcessor('gemini-pcm',GeminiPcmProcessor);
