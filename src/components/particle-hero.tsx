'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight, MapPin } from 'lucide-react';
import { profile } from '@/data/profile';
import { usePortfolioMotion } from './motion-settings';
import type { createParticleRenderer } from './particles/renderer';

const chapters = [
  { title: 'Ideas into experiences.', detail: 'Full-stack software developer · Maple Ridge, BC', label: 'A LITTLE INTRODUCTION' },
  { title: 'Thoughtful interfaces.', detail: 'React / Next.js / Angular', label: '01 / FRONTEND' },
  { title: 'Connected services.', detail: 'Node.js / NestJS / REST APIs', label: '02 / BACKEND' },
  { title: 'Systems that work together.', detail: 'MongoDB / SQL Server / Cloud', label: '03 / DATA & SYSTEMS' },
];

export function ParticleHero() {
  const { allowed } = usePortfolioMotion();
  const story = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const engine = useRef<ReturnType<typeof createParticleRenderer> | null>(null);
  const motionAllowed = useRef(false);
  const [state, setState] = useState<'loading' | 'ready' | 'fallback'>('loading');
  const [chapter, setChapter] = useState(0);

  useEffect(() => {
    motionAllowed.current = allowed;
    engine.current?.setMotion(allowed);
  }, [allowed]);

  useEffect(() => {
    const element = canvas.current;
    const section = story.current;
    if (!element || !section) return;
    let disposed = false;
    let observer: IntersectionObserver | undefined;
    let scrollFrame = 0;
    function update() {
      scrollFrame = 0;
      const rect = section!.getBoundingClientRect();
      const travel = Math.max(1, section!.offsetHeight - (innerHeight - (innerWidth <= 800 ? 73 : 85)));
      const progress = motionAllowed.current ? Math.max(0, Math.min(1, (-rect.top + (innerWidth <= 800 ? 73 : 85)) / travel)) : 0;
      engine.current?.setProgress(progress);
      section!.style.setProperty('--particle-progress', String(progress));
      setChapter(Math.min(3, Math.round(progress * 3)));
    }
    const scroll = () => { if (!scrollFrame) scrollFrame = requestAnimationFrame(update); };
    const pointer = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || !motionAllowed.current) return;
      const r = element.getBoundingClientRect();
      if(e.clientY<r.top||e.clientY>r.bottom||e.clientX<r.left||e.clientX>r.right){engine.current?.pointer(8,8);return;}
      engine.current?.pointer((e.clientX-r.left)/r.width*2-1,(.5-(e.clientY-r.top)/r.height)*2*r.height/r.width);
    };
    const visibility = () => engine.current?.setVisible(document.visibilityState === 'visible' && section!.getBoundingClientRect().bottom > 0);
    const lost = (e: Event) => { e.preventDefault();engine.current?.dispose();engine.current=null;setState('fallback'); };
    import('./particles/renderer').then(({ createParticleRenderer }) => {
      if (disposed) return;
      try {
        engine.current = createParticleRenderer(element);
        engine.current.setMotion(motionAllowed.current);
        setState('ready');
        observer = new IntersectionObserver(entries => engine.current?.setVisible(entries[0].isIntersecting && !document.hidden));
        observer.observe(section);
        update();
      } catch {
        engine.current?.dispose();engine.current=null;setState('fallback');
      }
    });
    window.addEventListener('scroll',scroll,{passive:true});
    window.addEventListener('resize',scroll,{passive:true});
    window.addEventListener('pointermove',pointer,{passive:true});
    document.addEventListener('visibilitychange',visibility);
    element.addEventListener('webglcontextlost',lost);
    return () => {
      disposed=true;cancelAnimationFrame(scrollFrame);observer?.disconnect();engine.current?.dispose();engine.current=null;
      window.removeEventListener('scroll',scroll);window.removeEventListener('resize',scroll);window.removeEventListener('pointermove',pointer);
      document.removeEventListener('visibilitychange',visibility);element.removeEventListener('webglcontextlost',lost);
    };
  }, []);

  const current = chapters[allowed && state === 'ready' ? chapter : 0];
  return <section id="home" ref={story} className="particle-story" data-particles={state} data-playing={allowed ? 'true' : 'false'} aria-label="Introduction">
    <div className="particle-sticky">
      <div className="particle-atmosphere" aria-hidden="true"/>
      <div className="particle-meta wrap"><span><span className="particle-status"/> KHUSROW IMAMYAR / FULL-STACK DEVELOPER</span><span><MapPin size={13}/> MAPLE RIDGE, BC</span></div>
      <div className="particle-stage">
        <div className="particle-stage-kicker mono">{current.label}</div>
        <h1 className="particle-name"><span>Khusrow</span><span>Imamyar<span className="particle-name-dot">.</span></span></h1>
        <canvas ref={canvas} aria-hidden="true" className="particle-canvas"/>
        <span className="particle-coordinate mono" aria-hidden="true">CREATIVE THINKING · CONNECTED SYSTEMS</span>
      </div>
      <div className="particle-copy wrap">
        <div><p className="particle-detail mono">{current.detail}</p><h2 key={current.title}>{current.title}</h2><p className="particle-description">I build useful web applications,<br/>from the first interaction to the API behind it.</p></div>
        <div className="particle-actions"><a className="button" href="#projects">Explore my work <ArrowUpRight size={18}/></a><a href={`mailto:${profile.email}`} className="particle-contact">Let’s connect <ArrowUpRight size={16}/></a></div>
      </div>
      <div className="particle-bottom wrap"><span className="mono">{allowed && state==='ready' ? 'SCROLL TO EXPLORE THE STACK' : 'IDEA → INTERFACE → SYSTEM'}</span><div className="particle-chapters" aria-hidden="true">{chapters.map((c,i)=><span className={i===(allowed?chapter:0)?'active':''} key={c.label}/>)}</div><a href="#about" aria-label="Continue to about me"><ArrowDown size={17}/></a></div>
      <div className="particle-progress" aria-hidden="true"/>
    </div>
  </section>;
}
