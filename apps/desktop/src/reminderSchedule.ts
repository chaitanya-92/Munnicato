export function localDateKey(date:Date=new Date()):string{
 return String(date.getFullYear()).padStart(4,'0')+'-'+String(date.getMonth()+1).padStart(2,'0')+'-'+String(date.getDate()).padStart(2,'0');
}
export function validDateKey(value:unknown):value is string{
 if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;
 const [year,month,day]=value.split('-').map(Number);
 if(year<1900||year>9999)return false;
 const date=new Date(year,month-1,day,12);
 return localDateKey(date)===value;
}
export function parseLocalDate(value:string):Date{
 const [year,month,day]=value.split('-').map(Number);
 return new Date(year,month-1,day,12);
}
export function practiceReminderDue(prefs:{reminders:boolean;startDate:string;hour:number;minute:number},now:Date,lastDay:unknown):boolean{
 const day=localDateKey(now);
 return prefs.reminders&&(!prefs.startDate||day>=prefs.startDate)&&lastDay!==day&&now.getHours()*60+now.getMinutes()>=prefs.hour*60+prefs.minute;
}
