"use client";
import {useEffect,useRef} from "react";
import Link from "next/link";
import Section from "@/components/layout/Section";
import Heading from "@/components/ui/Heading";
import ServiceDragCursor from "@/components/services/ServiceDragCursor";
import {HOME_SERVICES} from "@/data/home";
import {SERVICES} from "@/data/services";
import {serviceHref} from "@/lib/routes";
import styles from "./HomeServices.module.css";

export default function HomeServices(){
  const root=useRef<HTMLDivElement>(null), area=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const track=root.current?.querySelector<HTMLUListElement>("[data-home-service-track]");
    const buttons=Array.from(root.current?.querySelectorAll<HTMLButtonElement>("[data-home-service-stop]")??[]);
    if(!track)return;
    const cards=Array.from(track.children) as HTMLElement[];
    const abort=new AbortController(), signal=abort.signal;
    const reduced=matchMedia("(prefers-reduced-motion: reduce)");
    let stops:{left:number;index:number}[]=[], frame=0, suppress=false;
    let drag:{id:number;x:number;left:number;moved:boolean}|null=null;
    const nearest=()=>stops.reduce((best,s,i)=>Math.abs(s.left-track.scrollLeft)<Math.abs(stops[best]!.left-track.scrollLeft)?i:best,0);
    const update=()=>{frame=0;const active=stops[nearest()]?.index;buttons.forEach((b,i)=>{if(i===active)b.setAttribute("aria-current","true");else b.removeAttribute("aria-current");});};
    const layout=()=>{const max=track.scrollWidth-track.clientWidth, left=track.getBoundingClientRect().left;stops=[];cards.forEach((c,index)=>{const x=Math.max(0,Math.min(max,track.scrollLeft+c.getBoundingClientRect().left-left));if(!stops.length||x-stops[stops.length-1]!.left>1)stops.push({left:x,index});});buttons.forEach((b,i)=>b.hidden=!stops.some(s=>s.index===i));update();};
    const go=(i:number)=>{const s=stops[Math.max(0,Math.min(stops.length-1,i))];if(s)track.scrollTo({left:s.left,behavior:reduced.matches?"instant":"smooth"});};
    const resize=new ResizeObserver(layout);resize.observe(track);layout();
    track.addEventListener("scroll",()=>{if(!frame)frame=requestAnimationFrame(update);},{signal,passive:true});
    buttons.forEach((b,index)=>b.addEventListener("click",()=>go(stops.findIndex(s=>s.index===index)),{signal}));
    track.addEventListener("keydown",e=>{const i=e.key==="ArrowRight"?nearest()+1:e.key==="ArrowLeft"?nearest()-1:e.key==="Home"?0:e.key==="End"?stops.length-1:null;if(i!==null){e.preventDefault();go(i);}},{signal});
    track.addEventListener("pointerdown",e=>{if(!e.isPrimary)return;suppress=false;if(e.pointerType!=="mouse"||e.button!==0)return;drag={id:e.pointerId,x:e.clientX,left:track.scrollLeft,moved:false};},{signal});
    track.addEventListener("pointermove",e=>{if(!drag||drag.id!==e.pointerId)return;if(!drag.moved&&Math.abs(e.clientX-drag.x)<7)return;if(!drag.moved){drag.moved=true;suppress=true;track.dataset.dragging="";track.setPointerCapture(e.pointerId);}track.scrollLeft=drag.left+drag.x-e.clientX;},{signal});
    const finish=(e:PointerEvent)=>{if(drag?.id!==e.pointerId)return;const moved=drag.moved;drag=null;delete track.dataset.dragging;if(track.hasPointerCapture(e.pointerId))track.releasePointerCapture(e.pointerId);if(moved)go(nearest());};
    for(const event of ["pointerup","pointercancel","lostpointercapture"] as const)track.addEventListener(event,finish,{signal});
    track.addEventListener("pointerleave",()=>{if(drag&&!drag.moved)drag=null;},{signal});
    track.addEventListener("dragstart",e=>e.preventDefault(),{signal});
    track.addEventListener("click",e=>{if(suppress&&e.detail!==0){e.preventDefault();e.stopPropagation();suppress=false;}},{signal,capture:true});
    return()=>{abort.abort();resize.disconnect();cancelAnimationFrame(frame);};
  },[]);
  const {id,titleId,title}=HOME_SERVICES;
  return <Section tone="surface" id={id} aria-labelledby={titleId}><div className="wrap">
    <Heading level={2} variant="section" tone="strong" id={titleId} className={styles.title}>{title}</Heading>
    <div className={styles.carousel} ref={root}><div className={styles.area} ref={area}>
      <ul className={styles.track} id="home-service-track" data-home-service-track="" tabIndex={0} aria-label="Explore services">
        {SERVICES.map(s=><li className={styles.slide} key={s.key}><Link className={styles.card} href={serviceHref(s.key)} draggable={false}><img src={`/assets/services-portrait/${s.key}.webp`} alt="" width={1086} height={1448} loading="lazy" decoding="async" draggable={false} className={styles.image}/><span className={styles.name}>{s.name}</span></Link></li>)}
      </ul><ServiceDragCursor areaRef={area}/>
    </div><div className={styles.pagination}>{SERVICES.map((s,i)=><button key={s.key} type="button" className={styles.indicator} data-home-service-stop={i} aria-label={`Show ${s.name}`} aria-controls="home-service-track" aria-current={i===0?"true":undefined}/>)}</div></div>
  </div></Section>;
}
