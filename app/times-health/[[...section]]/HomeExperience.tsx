import Link from "next/link";
import {Activity,Footprints,ArrowRight,Heart,CalendarDays,TestTube,Stethoscope,ClipboardCheck,Pill,ShieldCheck,Apple,Dumbbell,Users,ChevronRight} from "lucide-react";
import styles from "./health.module.css";
import d from "./consumerHome.module.css";
import MediaImage from "./MediaImage";
import CinematicMedia from "./CinematicMedia";
import WellnessMotion from "./WellnessMotion";
import DailyTracker from "./DailyTracker";
import ActivityDashboard from "./ActivityDashboard";
import {LivingIntro} from "./ExperiencePreferences";
import CommunityStories from "./CommunityStories";
import {upcomingRaces,raceDate,runPhoto,yogaPrograms} from "./sourceCatalog";
type Service={slug:string;title:string;description:string;tag:string};
const root="/times-health";
const care=[{label:"Blood tests",slug:"diagnostics",icon:TestTube},{label:"Checkups",slug:"checkups",icon:ClipboardCheck},{label:"Doctors",slug:"consultations",icon:Stethoscope},{label:"Medicines",slug:"pharmacy",icon:Pill},{label:"Benefits",slug:"coverage",icon:ShieldCheck},{label:"Recovery",slug:"recovery",icon:Activity}];
export default function HomeExperience({services}:{services:Service[]}){
const nextRace=upcomingRaces().slice().sort((a,b)=>a.date.localeCompare(b.date))[0];
return <div className={d.home} data-consumer-home="v3" data-cinema-version="v1">
<LivingIntro/>
<section className={d.todayOverview} aria-label="Today’s health and next actions"><ActivityDashboard compact/><DailyTracker services={services}/></section>

<section className={d.section} aria-label="Yoga and running"><div className={d.sectionHead}><h2>Yoga & running</h2><Link href="/explore">Explore all <ChevronRight size={17}/></Link></div>
<div className={d.flagships} data-layout="flagships">
<article className={d.yogaCard}><div className={d.photo}><CinematicMedia src="/brands/yoga-hero.png" alt="Official TimesHealth+ Yoga programme imagery" kind="photo" theme="yoga" priority/><span className={d.photoTag}>YOGA</span></div><div className={d.featureBody}><h3>Yoga & mobility</h3><p>Guided yoga, breathwork and mobility.</p><Link className={d.featureCTA} href={root+"/yoga"}>Explore classes <ArrowRight size={19}/></Link></div></article>
<article className={d.runCard}><div className={d.photo}><CinematicMedia src={runPhoto.url} alt="Times Internet Half Marathon Delhi 2026" theme="run" priority/><span className={d.photoTag}>RUN · DELHI 2026 HIGHLIGHTS</span></div><div className={d.featureBody}><h3>Running & marathons</h3>{nextRace?<Link className={d.raceDate} href={root+"/run/"+nextRace.slug} data-next-race={nextRace.slug}><CalendarDays size={18}/><span><small>NEXT RACE · {nextRace.city}</small><strong>{raceDate(nextRace.date)}</strong></span><ChevronRight size={18}/></Link>:<p>Explore city race editions.</p>}<Link className={d.featureCTA} href={root+"/run"}>Explore races <ArrowRight size={19}/></Link></div></article>
</div></section>
<section id="explore" className={d.section}><div className={d.sectionHead}><h2>Healthcare essentials</h2><Link href="/explore">All services <ChevronRight size={17}/></Link></div><div className={d.care} data-layout="care">{care.map(({label,slug,icon:Icon})=><Link key={slug} href={root+"/"+slug}><span><Icon size={25} strokeWidth={1.8}/></span><strong>{label}</strong></Link>)}</div></section>
<section className={d.section}><div className={d.sectionHead}><h2>Family health & mental wellbeing</h2></div><div className={d.family} data-layout="support">
<Link href={root+"/parwah"}><div><img src="/brands/parwah-lockup.svg" alt="Parwah" style={{width:125,height:36,objectFit:"contain",objectPosition:"left"}}/><h3>Family health</h3><p>Organise appointments, records and care for your family.</p><span>Explore <ArrowRight size={15}/></span></div><WellnessMotion slug="parwah" variant="accent"/></Link>
<Link href={root+"/loosenup"}><div><div style={{display:"flex",alignItems:"center",gap:6}}><img src="/brands/loosenup-mark.svg" alt="" style={{width:30,height:30}}/><strong>LoosenUp</strong></div><h3>Mental wellbeing</h3><p>Guided relaxation, breathing exercises and wellbeing games.</p><span>Take a break <ArrowRight size={15}/></span></div><WellnessMotion slug="loosenup" variant="accent"/></Link>
</div></section>
<section className={d.section}><div className={d.sectionHead}><h2>Nutrition, fitness & daily routines</h2></div><div className={d.lifestyle}>{[{label:"Nutrition",slug:"nutrition",icon:Apple},{label:"Sports & fitness",slug:"play",icon:Dumbbell},{label:"My routine",slug:"lifeengine",icon:CalendarDays}].map(({label,slug,icon:Icon})=><Link href={root+"/"+slug} key={slug}><Icon size={22}/><strong>{label}</strong><ChevronRight size={17}/></Link>)}</div></section>
<CommunityStories/>
<p className={styles.sourceNote}>Images: Times Health+ yoga programmes and Times of India race coverage.</p>
</div>}
