export type ReminderKind="move"|"stand"|"water"|"bp"|"medicine"|"sleep";
export type ReminderRule={enabled:boolean;time:string};
export type ReminderSchedule=Record<ReminderKind,ReminderRule>;
export type AssistantAction={type:"save_reminder_schedule";label:string;rules:ReminderSchedule};
const STORAGE_KEY="th-personal-care-v1";
const definitions:[ReminderKind,string,number][]=[["move","Movement break",5200],["stand","Stand or change position",5201],["water","Hydration check",5202],["bp","Blood pressure check",5203],["medicine","Medication reminder",5204],["sleep","Wind-down routine",5205]];
export function timeAfter(time:string,minutes:number){const [h,m]=time.split(":").map(Number);const total=((h*60+m+minutes)%1440+1440)%1440;return String(Math.floor(total/60)).padStart(2,"0")+":"+String(total%60).padStart(2,"0")}
export function buildRoutineAction(wakeTime:string,bedTime:string):AssistantAction{
 const rules:ReminderSchedule={
  move:{enabled:true,time:timeAfter(wakeTime,45)},
  stand:{enabled:false,time:timeAfter(wakeTime,180)},
  water:{enabled:true,time:timeAfter(wakeTime,90)},
  bp:{enabled:false,time:"08:00"},
  medicine:{enabled:false,time:"09:00"},
  sleep:{enabled:true,time:timeAfter(bedTime,-30)}
 };
 return {type:"save_reminder_schedule",label:"Save 3 daily routine reminders",rules};
}
export async function executeAssistantAction(action:AssistantAction):Promise<string>{
 if(action.type!=="save_reminder_schedule")throw new Error("Unsupported assistant action.");
 for(const [id] of definitions){const rule=action.rules[id];if(!rule||typeof rule.enabled!=="boolean"||!/^([01]\d|2[0-3]):[0-5]\d$/.test(rule.time))throw new Error("The proposed reminder schedule is invalid.");}
 localStorage.setItem(STORAGE_KEY,JSON.stringify(action.rules));
 window.dispatchEvent(new Event("th-personal-care-updated"));
 const cap=(window as Window&{Capacitor?:{isNativePlatform?:()=>boolean;Plugins?:{LocalNotifications?:{cancel:(v:{notifications:{id:number}[]})=>Promise<unknown>;requestPermissions:()=>Promise<{display:string}>;schedule:(v:{notifications:{id:number;title:string;body:string;schedule:{on:{hour:number;minute:number};repeats:boolean}}[]})=>Promise<unknown>}}}}).Capacitor;
 const plugin=cap?.isNativePlatform?.()?cap.Plugins?.LocalNotifications:undefined;
 if(!plugin)return "Your three reminders were saved on this device. On the website, export them to your calendar to receive alerts when the site is closed.";
 await plugin.cancel({notifications:definitions.map(([, ,id])=>({id}))});
 const enabled=definitions.filter(([kind])=>action.rules[kind].enabled);
 if(!enabled.length)return "Your reminder preferences were saved; all native alerts are turned off.";
 const permission=await plugin.requestPermissions();
 if(permission.display!=="granted")return "Your reminder preferences were saved, but notification permission was not granted. Enable notifications or export the schedule to your calendar.";
 await plugin.schedule({notifications:enabled.map(([kind,label,id])=>{const [hour,minute]=action.rules[kind].time.split(":").map(Number);return {id,title:"Times Health+",body:label,schedule:{on:{hour,minute},repeats:true}}})});
 return "Your three daily reminders were saved and scheduled on this device.";
}
