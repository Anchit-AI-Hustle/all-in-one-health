"use client";
import {createContext,useContext,useEffect,useState} from "react";
import {SlidersHorizontal,Sun,Sunrise,Moon,Sunset} from "lucide-react";
import s from "./experiencePreferences.module.css";
type Phase="morning"|"afternoon"|"evening"|"night";
type Mode="cinematic"|"balanced"|"essential";
type PhasePref=Phase|"auto";type ModePref=Mode|"auto";
const phases=["morning","afternoon","evening","night"] as const;
const modes=["cinematic","balanced","essential"] as const;
const defaults={phase:"morning" as Phase,mode:"balanced" as Mode,phasePref:"auto" as PhasePref,modePref:"auto" as ModePref,setPhase:(_:PhasePref)=>{},setMode:(_:ModePref)=>{}};
const Context=createContext(defaults);
const key="times-health-visual-preferences-v1";
function timePhase():Phase{const hour=new Date().getHours();return hour>=5&&hour<12?"morning":hour>=12&&hour<17?"afternoon":hour>=17&&hour<21?"evening":"night"}
export function ExperienceProvider({children}:{children:React.ReactNode}){
 const [clock,setClock]=useState<Phase>("morning");const [phasePref,setPhasePref]=useState<PhasePref>("auto");const [modePref,setModePref]=useState<ModePref>("auto");const [capability,setCapability]=useState<Mode>("balanced");const [reduced,setReduced]=useState(false);const [ready,setReady]=useState(false);
 useEffect(()=>{try{const p=JSON.parse(localStorage.getItem(key)||"{}");if(p.phase==="auto"||phases.includes(p.phase))setPhasePref(p.phase);if(p.mode==="auto"||modes.includes(p.mode))setModePref(p.mode)}catch{}const m=matchMedia("(prefers-reduced-motion: reduce)");const sync=()=>{setClock(timePhase());setReduced(m.matches);const n=navigator as Navigator&{deviceMemory?:number;connection?:{saveData?:boolean;effectiveType?:string}};const low=n.connection?.saveData||/^(slow-2g|2g)$/.test(n.connection?.effectiveType||"")||(n.deviceMemory!==undefined&&n.deviceMemory<3);setCapability(low?"essential":(n.deviceMemory??4)>=6&&n.hardwareConcurrency>=6?"cinematic":"balanced")};sync();setReady(true);m.addEventListener("change",sync);const id=setInterval(sync,60000);return()=>{m.removeEventListener("change",sync);clearInterval(id)}},[]);
 useEffect(()=>{if(ready)try{localStorage.setItem(key,JSON.stringify({phase:phasePref,mode:modePref}))}catch{}},[ready,phasePref,modePref]);
 const phase=phasePref==="auto"?clock:phasePref;const requested=modePref==="auto"?capability:modePref;const mode=reduced||capability==="essential"?"essential":requested==="cinematic"&&capability==="balanced"?"balanced":requested;
 return <Context.Provider value={{phase,mode,phasePref,modePref,setPhase:setPhasePref,setMode:setModePref}}><div data-visual-mode={mode} data-day-phase={phase} className={s.environment}>{children}</div></Context.Provider>
}
export const useExperience=()=>useContext(Context);
export function LivingIntro(){const {phase,mode,phasePref,modePref,setPhase,setMode}=useExperience();const copy={morning:["Good morning","Find your energy.",Sunrise],afternoon:["Good afternoon","Make time for movement.",Sun],evening:["Good evening","Ease into your evening.",Sunset],night:["Good night","Make space for rest.",Moon]} as const;const [greeting,headline,Icon]=copy[phase];return <div className={s.intro} data-living-intro><div><p><Icon size={17}/>{greeting} · LIFE IN MOTION</p><h1>Your health, today.</h1><span>{headline}</span></div><details className={s.preferences}><summary><SlidersHorizontal size={16}/> Visual preferences</summary><div className={s.panel}><label>Atmosphere<select aria-label="Atmosphere" value={phasePref} onChange={e=>setPhase(e.target.value as PhasePref)}><option value="auto">Follow local time</option>{phases.map(x=><option key={x} value={x}>{x}</option>)}</select></label><label>Visual intensity<select aria-label="Visual intensity" value={modePref} onChange={e=>setMode(e.target.value as ModePref)}><option value="auto">Automatic</option>{modes.map(x=><option key={x} value={x}>{x}</option>)}</select></label><small>Active mode: {mode}. Accessibility and device limits take priority.</small></div></details></div>}
