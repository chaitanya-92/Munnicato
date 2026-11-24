// Server-only authorization; neither a browser role nor a request email is trusted.
export function adminEmails(raw=process.env.ADMIN_EMAILS||''){
  return new Set(raw.split(',').map(v=>v.trim().toLowerCase()).filter(v=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)));
}
export function adminSubjects(raw=process.env.ADMIN_GOOGLE_SUBJECTS||''){
  return new Set(raw.split(',').map(v=>v.trim()).filter(validAccountId));
}
export function isAdmin(user,allow=adminEmails(),subjects=adminSubjects()){
  // A nonempty but malformed subject configuration must fail closed.
  const subjectRequired=Boolean((process.env.ADMIN_GOOGLE_SUBJECTS||'').trim())||subjects.size>0;
  return Boolean(validAccountId(user?.id)&&user?.verifiedEmail===true&&typeof user.email==='string'&&allow.has(user.email.trim().toLowerCase())&&(!subjectRequired||subjects.has(user.id)));
}
export function recentAdminAuth(session,now=Date.now()){
  const at=session?.authenticatedAt;
  return Number.isFinite(at)&&at<=now&&now-at<=30*60*1000;
}
export function accountAccess(profile,authenticatedAt){
  if(profile?.suspended===true)return 'ACCOUNT_SUSPENDED';
  if(Number(profile?.revokedBefore)>0&&(!Number.isFinite(authenticatedAt)||authenticatedAt<=profile.revokedBefore))return 'SESSION_REVOKED';
  return null;
}
export function canManageAccount(actor,target,allow=adminEmails()){
  return Boolean(actor?.id&&target?.id&&actor.id!==target.id&&!allow.has(String(target.email||'').trim().toLowerCase()));
}
export const validAccountId=id=>typeof id==='string'&&/^[0-9]{1,64}$/.test(id);
export function serializeAccount(id,data){
  return {id,name:String(data.name||'').slice(0,120),email:String(data.email||'').slice(0,254),firstSeenAt:data.firstSeenAt||null,registeredAt:data.registeredAt||null,lastSeenAt:data.lastSeenAt||null,lastLoginAt:data.lastLoginAt||null,suspended:data.suspended===true};
}
