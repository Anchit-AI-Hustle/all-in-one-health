import Link from "next/link";
import {ArrowLeft,ArrowRight,CalendarDays,Activity,Footprints,Users} from "lucide-react";
import CinematicMedia from "./CinematicMedia";
import {yogaPrograms,yogaSource,raceSource,runPhoto,upcomingRaces,raceDate} from "./sourceCatalog";
import s from "./firstPartyHero.module.css";
export default function FirstPartyHero({theme}:{theme:"yoga"|"run"}){
 const yoga=theme==="yoga";const race=upcomingRaces()[0];
 return <section className={s.shell} data-vertical={theme} data-service-landing={theme} data-first-party-hero={theme}>
 <Link className={s.back} href="/explore"><ArrowLeft size={16}/> Explore services</Link>
 <div className={s.hero}>
 <div className={s.copy}><div className={s.brand}>{yoga?<img src="/brands/timeshealth.svg" alt="TimesHealth+" style={{width:148,height:"auto"}}/>:<><img src="/brands/times-internet.webp" alt="Times Internet" style={{width:155,height:"auto",objectFit:"contain"}}/><span>HALF MARATHON</span></>}</div>
 <h1>{yoga?"Daily online yoga classes":"Your next finish line."}</h1>
 <p>{yoga?"Make time for movement, breathwork and calm with expert-led yoga.":"Discover city editions, select your race distance and start preparing for the day."}</p>
 {yoga?<div className={s.instructors}><Users size={19}/><div><strong>Apurva Tilwani & Shynee Narang</strong><small>Daily yoga instructors</small></div></div>:race?<Link href={"/times-health/run/"+race.slug} className={s.instructors}><CalendarDays size={19}/><div><strong>{race.city} · {raceDate(race.date)}</strong><small>Next scheduled race</small></div><ArrowRight size={17}/></Link>:null}
 <div className={s.actions}><a href={yoga?yogaSource:"#race-catalogue"} className={s.primary}>{yoga?"Explore classes & plans":"Find a race"}<ArrowRight size={19}/></a><a href={yoga?"#yoga-programmes":raceSource} className={s.secondary}>{yoga?"Browse programmes":"Event highlights"}</a></div>
 </div>
 <div className={s.visual}><CinematicMedia src={yoga?yogaPrograms[0].image:runPhoto.url} alt={yoga?yogaPrograms[0].name:"Delhi 2026 Times Internet Half Marathon coverage"} theme={theme} kind={yoga?"art":"photo"} priority/><div className={s.tag}>{yoga?"Daily Yoga Asana Sessions":"Delhi 2026 · Race highlights"}</div></div>
 </div>
 <div className={s.source}><a href={yoga?yogaSource:runPhoto.source}>{yoga?"Times Health+ programme imagery":"Times of India event photography"}</a></div>
 </section>
}
