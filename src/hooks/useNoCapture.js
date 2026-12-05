const noop=()=>{};
const inactive=Object.freeze({phase:'idle',cameraBusy:false,saving:false,editing:false,seconds:0,videoBlob:null,release:noop,setMode:noop,setTopic:noop,setEditing:noop,applyVideoEdit:noop});
export function useNoCapture(){return inactive;}
