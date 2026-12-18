'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { createContext, useContext, useEffect, useRef, type ComponentProps } from 'react';
import { usePortfolioMotion } from './motion-settings';

const TransitionContext = createContext<((href:string)=>void)|null>(null);

export function PageTransitions({children}:{children:React.ReactNode}) {
  const {allowed}=usePortfolioMotion();
  const router=useRouter();
  const pathname=usePathname();
  const overlay=useRef<HTMLDivElement>(null);
  const animation=useRef<Animation|null>(null);
  const pending=useRef(false);
  const timer=useRef<ReturnType<typeof setTimeout>|null>(null);
  const destination=useRef<string|null>(null);

  function clear(){
    animation.current?.cancel();animation.current=null;
    if(timer.current)clearTimeout(timer.current);
    timer.current=null;pending.current=false;destination.current=null;
    if(overlay.current)overlay.current.style.visibility='hidden';
  }
  useEffect(()=>{
    // The overlay leaves as soon as the destination route is ready.
    const el=overlay.current;
    if(!pending.current||!el)return;
    animation.current?.cancel();
    el.style.clipPath='circle(150% at 50% 50%)';
    animation.current=el.animate([{opacity:1},{opacity:0}],{duration:340,easing:'ease-out',fill:'forwards'});
    animation.current.finished.then(clear).catch(()=>{});
  },[pathname]);
  useEffect(()=>{
    if(!allowed&&pending.current){
      const href=destination.current;clear();if(href)router.push(href);
    }
  },[allowed,router]);
  useEffect(()=>()=>{animation.current?.cancel();if(timer.current)clearTimeout(timer.current);},[]);

  function begin(href:string){
    const el=overlay.current;
    if(!el||!el.animate||!allowed){router.push(href);return;}
    if(pending.current)return;
    pending.current=true;destination.current=href;el.style.visibility='visible';el.style.opacity='1';
    animation.current=el.animate([
      {clipPath:'circle(0% at 75% 75%)',opacity:0},
      {clipPath:'circle(150% at 75% 75%)',opacity:1}
    ],{duration:360,easing:'cubic-bezier(.22,1,.36,1)',fill:'forwards'});
    animation.current.finished.then(()=>{
      if(!pending.current)return;
      router.push(href);
      // A failed/slow navigation must never leave the reader behind a cover.
      timer.current=setTimeout(clear,1800);
    }).catch(()=>{});
  }
  return <TransitionContext.Provider value={allowed?begin:null}>{children}<div className="particle-page-wipe" ref={overlay} aria-hidden="true"><span>ki<span>.</span></span></div></TransitionContext.Provider>;
}

export function MotionLink({href,...props}:Omit<ComponentProps<typeof Link>,'href'|'onNavigate'>&{href:string}) {
  const transition=useContext(TransitionContext);
  return <Link {...props} href={href} onNavigate={event=>{
    if(!transition||href.includes('#')||!href.startsWith('/'))return;
    const next=new URL(href,location.href);
    if(next.pathname===location.pathname)return;
    event.preventDefault();transition(href);
  }}/>;
}
