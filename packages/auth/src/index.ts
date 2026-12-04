import {readJson} from '@munnicato/api';
export interface Session {connected:boolean;admin?:boolean;user?:{id:string;name?:string;email?:string};oauthConfigured?:boolean}
export function decodeSession(value:unknown):Session {
 if(typeof value!=='object'||value===null||!('connected' in value)||typeof value.connected!=='boolean')throw new Error('Invalid session response');
 const session:Session={connected:value.connected};
 if('admin' in value&&typeof value.admin==='boolean')session.admin=value.admin;
 if('oauthConfigured' in value&&typeof value.oauthConfigured==='boolean')session.oauthConfigured=value.oauthConfigured;
 if('user' in value&&typeof value.user==='object'&&value.user!==null&&'id' in value.user&&typeof value.user.id==='string'){
 const user:NonNullable<Session['user']>={id:value.user.id};
 if('name' in value.user&&typeof value.user.name==='string')user.name=value.user.name;
 if('email' in value.user&&typeof value.user.email==='string')user.email=value.user.email;
 session.user=user;
 }
 if(session.connected&&!session.user)throw new Error('Invalid connected session');
 return session;
}
export const readSession=(signal?:AbortSignal)=>readJson('/api/status',decodeSession,signal);

