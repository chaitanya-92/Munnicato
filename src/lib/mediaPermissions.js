// Web capture remains unchanged outside the desktop host.
const native=()=>typeof window!=='undefined'&&window.__TAURI__?.core?.invoke;
export const hasNativeMediaPermissions=()=>Boolean(native());
export async function mediaPermissionStatus(kind){const invoke=native();return invoke?invoke('media_permission_status',{kind}):'unsupported';}
export async function openMediaPrivacySettings(kind){const invoke=native();if(!invoke)throw Error('Open your browser or operating system privacy settings.');await invoke('open_media_privacy_settings',{kind});}
export function requiredMediaKinds(constraints){return ['microphone','camera'].filter(kind=>Boolean(kind==='camera'?constraints.video:constraints.audio));}
export function mediaPermissionMessage(cause,kinds=['microphone'],desktop=hasNativeMediaPermissions()){
 const windows=/Windows/i.test(globalThis.navigator?.userAgent||'');
 const device=cause?.device||kinds.join(' and '),name=cause?.name;
 if(name==='NotAllowedError'||name==='PermissionDeniedError'||name==='SecurityError')return desktop&&windows?'Access to '+device+' was denied. In Windows Settings → Privacy & security → Camera or Microphone, enable device access and allow desktop apps to access it. Then reopen Munnicato.':desktop?'Access to '+device+' was denied. Open System Settings → Privacy & Security, allow Munnicato Offline under Camera or Microphone as appropriate, then quit and reopen the app.':'Permission denied for '+device+'. Allow access in your browser and try again.';
 if(name==='NotFoundError'||name==='DevicesNotFoundError')return 'No requested '+device+' device was found. Connect a device or choose System default.';
 if(name==='NotReadableError'||name==='TrackStartError'||name==='AbortError')return 'Could not open '+device+'. Close other apps using the device, reconnect it if necessary, then retry.';
 if(name==='OverconstrainedError')return 'The selected device or capture settings are unavailable. Choose System default and try again.';
 if(name==='MediaPermissionTimeout')return 'The macOS permission request did not complete. Check for an open permission dialog or open Privacy & Security, then retry.';
 return cause?.message||'Unable to open '+device+'.';
}
export async function requestMedia(constraints,{isCurrent=()=>true}={}){
 if(!globalThis.navigator?.mediaDevices?.getUserMedia)throw Error('Media capture is unavailable in this webview. Open the installed Munnicato app or use a supported browser.');
 const invoke=native();
 if(invoke){for(const kind of requiredMediaKinds(constraints)){
   if(!isCurrent())throw new DOMException('Media request cancelled','AbortError');
   const status=await invoke('request_media_permission',{kind});
   if(status==='denied'||status==='restricted'){const error=new Error('macOS denied '+kind+' permission');error.name='NotAllowedError';error.device=kind;throw error;}
   if(status==='unknown'||status==='not-determined'){const error=new Error('Permission request incomplete');error.name='MediaPermissionTimeout';error.device=kind;throw error;}
 }}
 if(!isCurrent())throw new DOMException('Media request cancelled','AbortError');
 const stream=await navigator.mediaDevices.getUserMedia(constraints);
 if(!isCurrent()){stream.getTracks().forEach(t=>t.stop());throw new DOMException('Media request cancelled','AbortError');}
 return stream;
}
