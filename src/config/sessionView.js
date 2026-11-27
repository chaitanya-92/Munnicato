// An unresolved or failed session probe is not a signed-out response.
export function sessionView({view,status,checking,error,production,hasHash}){
 if(view==='welcome')return 'landing';
 if(checking||(!status&&!error))return 'checking';
 if(error)return 'unavailable';
 if(production&&!status?.connected)return hasHash?'signin':'landing';
 return 'workspace';
}
