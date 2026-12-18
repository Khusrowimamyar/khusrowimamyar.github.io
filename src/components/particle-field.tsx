'use client';

import { useEffect, useRef } from 'react';
import { usePortfolioMotion } from './motion-settings';
import type { createParticleRenderer, FieldBox, FieldInk } from './particles/renderer';

type Stage={el:HTMLElement;scene:string;box:FieldBox;ink:FieldInk};

export function ParticleField(){
 const canvas=useRef<HTMLCanvasElement>(null);
 const engine=useRef<ReturnType<typeof createParticleRenderer>|null>(null);
 const settings=useRef(false);
 const {allowed}=usePortfolioMotion();
 useEffect(()=>{settings.current=allowed;engine.current?.setMotion(allowed);window.dispatchEvent(new Event('portfolio-motion-change'));},[allowed]);
 useEffect(()=>{
  const surface=canvas.current;if(!surface)return;
  let disposed=false,frame=0,stages:Stage[]=[],active:Stage|null=null,transit=false,settleTimer:ReturnType<typeof setTimeout>|null=null;
  let layoutTimer:ReturnType<typeof setTimeout>|null=null;
  let lastY=scrollY,lastTime=performance.now(),velocity=0;
  const root=document.documentElement;
  const box=(r:DOMRect):FieldBox=>({x:r.left,y:r.top,width:r.width,height:r.height});
  function ink(el:HTMLElement):FieldInk{
   const text=getComputedStyle(el).getPropertyValue('--field-ink').trim()||'#315a39';
   const hex=text.replace('#','');return[parseInt(hex.slice(0,2),16)/255,parseInt(hex.slice(2,4),16)/255,parseInt(hex.slice(4,6),16)/255];
  }
  function clearActive(){active?.el.removeAttribute('data-particle-active');active=null;}
  function obstacles(){
   const result:FieldBox[]=[];
   for(const el of document.querySelectorAll<HTMLElement>('main h1,main h2,main h3,main p,main .tags,main .filters,main .button,main .contact-links')){
    if(el.closest('[data-particle-slot]'))continue;
    const r=el.getBoundingClientRect();
    if(r.bottom>70&&r.top<innerHeight&&r.width&&r.height&&getComputedStyle(el).visibility!=='hidden')result.push(box(r));
    if(result.length>=24)break;
   }
   engine.current?.obstacles(result);
  }
  function measure(){
   stages=[...document.querySelectorAll<HTMLElement>('[data-particle-slot]')].map(el=>({el,scene:el.dataset.particleScene||'services',box:box(el.getBoundingClientRect()),ink:ink(el)}));
  }
  function choose(){
   frame=0;if(disposed||!engine.current)return;
   measure();obstacles();
   if(transit&&settings.current)return;
   const header=innerWidth<=800?73:85,readingLine=header+(innerHeight-header)*.48;
   const ranked=stages.map(s=>{
    const r=s.box,visible=Math.max(0,Math.min(r.y+r.height,innerHeight)-Math.max(r.y,header));
    return{s,visible:visible/Math.max(1,Math.min(r.height,innerHeight-header)),distance:Math.abs(r.y+r.height/2-readingLine)};
   }).filter(s=>s.visible>.22).sort((a,b)=>a.distance-b.distance);
   const candidate=ranked[0];
   if(!candidate){
    if(active){clearActive();engine.current.transition('ambient',{x:0,y:0,width:innerWidth,height:innerHeight},root.dataset.theme==='dark'?[.48,.65,.51]:[.28,.45,.32]);root.dataset.particleScene='ambient';}
    return;
   }
   const incumbent=active&&ranked.find(s=>s.s.el===active!.el);
   const next=incumbent&&candidate.s.el!==active?.el&&incumbent.visible>.35&&candidate.distance+65>incumbent.distance?incumbent.s:candidate.s;
   if(active?.el!==next.el){
    clearActive();active=next;active.el.setAttribute('data-particle-active','true');
    engine.current.transition(next.scene,next.box,next.ink);root.dataset.particleScene=next.scene;
   }else{active=next;engine.current.place(next.box,next.ink);}
  }
  const queue=()=>{if(!frame)frame=requestAnimationFrame(choose);};
  function endTransit(){if(settleTimer)clearTimeout(settleTimer);settleTimer=null;transit=false;velocity=0;queue();}
  function scroll(){
   const now=performance.now(),dy=Math.abs(scrollY-lastY),dt=Math.max(16,now-lastTime);
   velocity=velocity*.65+dy/dt*1000*.35;lastTime=now;lastY=scrollY;
   if(settings.current&&(dy>innerHeight*.85||velocity>4800)){
    if(!transit){transit=true;clearActive();engine.current?.transition('ambient',{x:0,y:0,width:innerWidth,height:innerHeight},root.dataset.theme==='dark'?[.48,.65,.51]:[.28,.45,.32],true);root.dataset.particleScene='ambient';}
   }
   if(transit){if(settleTimer)clearTimeout(settleTimer);settleTimer=setTimeout(endTransit,180);}
   queue();
  }
  const pointer=(e:PointerEvent)=>{if(e.pointerType!=='touch'&&settings.current)engine.current?.pointer(e.clientX,e.clientY);};
  const leave=()=>engine.current?.pointer(-10000,-10000);
  const visibility=()=>engine.current?.setVisible(!document.hidden);
  const lost=(e:Event)=>{e.preventDefault();engine.current?.dispose();engine.current=null;clearActive();root.dataset.particleField='fallback';};
  const motionChange=()=>{endTransit();queue();};
  const resizeObserver=new ResizeObserver(queue);resizeObserver.observe(document.body);
  const changes=new MutationObserver(()=>{queue();if(layoutTimer)clearTimeout(layoutTimer);layoutTimer=setTimeout(queue,550);});changes.observe(document.querySelector('.project-grid')||document.body,{childList:true,subtree:true});
  const theme=new MutationObserver(queue);theme.observe(root,{attributes:true,attributeFilter:['data-theme']});
  import('./particles/renderer').then(({createParticleRenderer})=>{
   if(disposed)return;
   try{engine.current=createParticleRenderer(surface);engine.current.setMotion(settings.current);root.dataset.particleField='ready';choose();}
   catch{engine.current?.dispose();engine.current=null;root.dataset.particleField='fallback';}
  });
  window.addEventListener('scroll',scroll,{passive:true});window.addEventListener('resize',queue,{passive:true});window.addEventListener('pointermove',pointer,{passive:true});
  window.addEventListener('portfolio-motion-change',motionChange);document.addEventListener('pointerleave',leave);document.addEventListener('visibilitychange',visibility);surface.addEventListener('webglcontextlost',lost);
  return()=>{
   disposed=true;if(layoutTimer)clearTimeout(layoutTimer);cancelAnimationFrame(frame);if(settleTimer)clearTimeout(settleTimer);clearActive();resizeObserver.disconnect();changes.disconnect();theme.disconnect();engine.current?.dispose();engine.current=null;
   delete root.dataset.particleField;delete root.dataset.particleScene;
   window.removeEventListener('scroll',scroll);window.removeEventListener('resize',queue);window.removeEventListener('pointermove',pointer);window.removeEventListener('portfolio-motion-change',motionChange);
   document.removeEventListener('pointerleave',leave);document.removeEventListener('visibilitychange',visibility);surface.removeEventListener('webglcontextlost',lost);
  };
 },[]);
 return <canvas className="shared-particle-canvas" ref={canvas} aria-hidden="true"/>;
}
