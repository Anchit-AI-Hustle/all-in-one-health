"use client";
import {useState,useRef,useEffect} from "react";
import {usePathname} from "next/navigation";
type Source={id:string;title:string;url:string;route:string};
type Reply={mode:string;answer:string;sources:Source[]};
export default function Buddhi(){
 const path=usePathname();const [open,setOpen]=useState(false),[question,setQuestion]=useState(""),[reply,setReply]=useState<Reply|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState("");const box=useRef<HTMLTextAreaElement>(null);const trigger=useRef<HTMLButtonElement>(null);const abort=useRef<AbortController|null>(null); const restoreFocus=useRef(false);
 useEffect(() => {
   if (open) {
     box.current?.focus();
   } else if (restoreFocus.current) {
     restoreFocus.current = false;
     trigger.current?.focus();
   }
 }, [open]);
 useEffect(() => () => abort.current?.abort(), []);
 function close(){abort.current?.abort();restoreFocus.current=true;setBusy(false);setOpen(false)}
 async function ask(q:string){if(!q.trim()||busy)return;setQuestion(q);setBusy(true);setReply(null);setError("");const c=new AbortController();abort.current=c;try{const res=await fetch("/api/buddhi",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({question:q}),signal:c.signal});const data=await res.json();if(!res.ok)throw new Error(data.error||"Unavailable");setReply(data)}catch(e){if(!c.signal.aborted)setError("Buddhi is unavailable. Please retry or explore the health services.")}finally{if(abort.current===c)setBusy(false)}}
 if(path?.includes("/case-study")||path?.includes("/deck"))return null;
 return <aside data-buddhi-assistant style={{position:"fixed",right:16,bottom:"calc(84px + env(safe-area-inset-bottom, 0px))",zIndex:90,maxWidth:"calc(100vw - 32px)",fontFamily:"inherit"}}>{open?<section aria-label="Buddhi health assistant" onKeyDown={e=>{if(e.key==="Escape")close()}} style={{width:"min(400px, calc(100vw - 32px))",maxHeight:"min(72dvh, 620px)",overflow:"auto",background:"#fff",color:"#163d35",border:"1px solid #d7e4dc",borderRadius:20,boxShadow:"0 12px 40px #183b3633",padding:16}}><div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}><strong style={{fontSize:22}}>Buddhi</strong><button onClick={close} aria-label="Close Buddhi" style={{minWidth:44,minHeight:44}}>×</button></div><p>Source-linked health and wellness guide</p><p style={{fontSize:12}}>General information, not a diagnosis. Do not enter identifying medical records. Questions are sent to the app server; no conversation history is stored by this feature.</p><div style={{display:"flex",flexWrap:"wrap",gap:6}}>{["Half marathon training","Indian meal planning","Manage stress","Family care"].map(q=><button key={q} type="button" disabled={busy} onClick={()=>void ask(q)} style={{minHeight:44,padding:8}}>{q}</button>)}</div><form onSubmit={e=>{e.preventDefault();void ask(question)}}><label htmlFor="buddhi-question">Ask Buddhi</label><textarea ref={box} id="buddhi-question" value={question} onChange={e=>setQuestion(e.target.value)} maxLength={1000} rows={3} style={{width:"100%",boxSizing:"border-box",minHeight:64,padding:10,fontSize:16}}/><button disabled={busy||!question.trim()} style={{minHeight:44,background:"#194c43",color:"white",padding:"8px 18px",borderRadius:10}}>{busy?"Searching…":"Ask Buddhi"}</button></form>{error&&<p role="alert">{error}</p>}{reply&&<div aria-live="polite"><p style={{whiteSpace:"pre-wrap",fontSize:14,lineHeight:1.6}}>{reply.answer}</p>{reply.sources.length>0&&<><small>Retrieved guidance · not generated AI advice</small><ul style={{paddingLeft:18}}>{reply.sources.map(s=><li key={s.id}><a href={s.url} target="_blank" rel="noreferrer">{s.title}</a> · <a href={s.route}>Open feature</a></li>)}</ul></>}</div>}</section>:<button ref={trigger} type="button" onClick={()=>setOpen(true)} aria-label="Open Buddhi assistant" style={{border:0,background:"#194c43",color:"#fff",padding:"12px 18px",minHeight:48,borderRadius:28,boxShadow:"0 6px 20px #183b3633",fontWeight:700}}>✦ Buddhi</button>}</aside>
}
