import { database } from './firestore.js';
import { accountAccess,validAccountId } from './admin-policy.js';
export const accounts=()=>database().collection('accountDirectory');
export async function getAccount(id){
  if(!validAccountId(id))throw Error('Invalid Google account identifier');
  const snap=await accounts().doc(id).get();
  return snap.exists?snap.data():null;
}
export async function observeAccount(user,{login=false,authenticatedAt=0,now=Date.now()}={}){
  if(!validAccountId(user?.id))throw Error('Invalid Google account identifier');
  const ref=accounts().doc(user.id);
  return database().runTransaction(async tx=>{
    const snap=await tx.get(ref),old=snap.data();
    const denied=accountAccess(old,authenticatedAt);
    if(denied)return {denied};
    const timestamp=new Date(now).toISOString();
    if(!login&&old&&now-Date.parse(old.lastSeenAt)<4*60*1000)return {profile:old};
    const update={name:String(user.name||'Speaker').slice(0,120),email:String(user.email||'').trim().toLowerCase().slice(0,254),lastSeenAt:timestamp};
    if(!old){update.firstSeenAt=timestamp;update.suspended=false;update.registeredAt=login?timestamp:null;}
    if(login)update.lastLoginAt=timestamp;
    tx.set(ref,update,{merge:true});
    return {profile:{...old,...update}};
  });
}
