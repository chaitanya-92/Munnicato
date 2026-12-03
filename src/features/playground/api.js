import {request} from '../../lib/api.js';
export const gameRequest=(path,method='GET',body)=>request('/api/playground'+path,{method,...(body!==undefined?{headers:{'Content-Type':'application/json','X-Munnicato-Journey':'1'},body:JSON.stringify(body)}:{signal:AbortSignal.timeout(20000)})});
