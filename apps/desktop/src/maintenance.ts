import {useEffect,useState} from 'react';
import {createBackup,isNative,listBackups,listRecordings,notifyPractice,readState,writeState} from './storage.js';
import {localDateKey,validDateKey,practiceReminderDue} from './reminderSchedule.ts';
export type Preferences={backup:boolean;reminders:boolean;hour:number;minute:number;startDate:string};
export const defaults:Preferences={backup:false,reminders:false,hour:19,minute:0,startDate:''};
export const preferencesKey='maintenance-preferences';
export function normalizePreferences(value:Partial<Preferences>|null|undefined):Preferences{
 const hour=value?.hour,minute=value?.minute;
 return {backup:value?.backup===true,reminders:value?.reminders===true,hour:typeof hour==='number'&&Number.isInteger(hour)&&hour>=0&&hour<=23?hour:19,startDate:validDateKey(value?.startDate)?value.startDate:'',minute:typeof minute==='number'&&Number.isInteger(minute)&&minute>=0&&minute<=59?minute:0};
}
let running=false;
export function useMaintenance(busy:boolean):string{
 const [error,setError]=useState('');
 useEffect(()=>{
 if(busy||!isNative())return;
 let live=true;
 async function tick(){
 if(!live||running||document.visibilityState!=='visible')return;
 running=true;
 try{
 const prefs=normalizePreferences(await readState<Partial<Preferences>>(preferencesKey));
 const now=new Date(),day=localDateKey(now);
 if(prefs.backup){const backups:string[]=await listBackups();const latest=Number(backups[0]?.slice(7)||0);
 if(backups.length<7&&now.getTime()-latest>=86400000)await createBackup();}
 if(prefs.reminders&&practiceReminderDue(prefs,now,await readState('reminder-day'))){
 if(await notifyPractice('practice'))await writeState('reminder-day',day);}
 if(prefs.reminders&&await readState('review-reminder-day')!==day){
 const records:{kind:string;createdAt:string;review?:{full?:unknown};recovered?:boolean}[]=await listRecordings();
 if(records.some(r=>r.kind==='video'&&!r.recovered&&!r.review?.full&&now.getTime()-Date.parse(r.createdAt)>=86400000)&&await notifyPractice('review'))await writeState('review-reminder-day',day);}
 if(live)setError('');
 }catch(e){if(live)setError(String(e));}finally{running=false;}
 }
 const timer=window.setInterval(()=>void tick(),60000);const focus=()=>void tick();window.addEventListener('focus',focus);window.addEventListener('munnicato-maintenance-changed',focus);void tick();
 return()=>{live=false;window.clearInterval(timer);window.removeEventListener('focus',focus);window.removeEventListener('munnicato-maintenance-changed',focus);};
 },[busy]);return error;
}
