import { ArrowDown, ArrowUpRight, MapPin } from 'lucide-react';
import { profile } from '@/data/profile';
import { ParticleSlot } from './particle-slot';
import { ParticleField } from './particle-field';

export function ParticleHero(){
 return <><ParticleField/><section id="home" className="particle-story" aria-label="Introduction">
  <div className="particle-sticky">
   <div className="particle-atmosphere" aria-hidden="true"/>
   <div className="particle-meta wrap"><span><span className="particle-status"/> KHUSROW IMAMYAR / FULL-STACK DEVELOPER</span><span><MapPin size={13}/> MAPLE RIDGE, BC</span></div>
   <ParticleSlot scene="name" className="particle-stage" tone="dark" decorative={false}>
    <h1 className="particle-name"><span>Khusrow</span><span>Imamyar<span className="particle-name-dot">.</span></span></h1>
   </ParticleSlot>
   <div className="particle-copy wrap">
    <div><p className="particle-detail mono">Full-stack software developer · Maple Ridge, BC</p><h2>Ideas into experiences.</h2><p className="particle-description">I build useful web applications,<br/>from the first interaction to the API behind it.</p></div>
    <div className="particle-actions"><a className="button" href="#projects">Explore my work <ArrowUpRight size={18}/></a><a href={`mailto:${profile.email}`} className="particle-contact">Let’s connect <ArrowUpRight size={16}/></a></div>
   </div>
   <div className="particle-bottom wrap"><span className="mono">SCROLL TO DISCOVER THE CONNECTIONS</span><span className="mono">IDEA → INTERFACE → SYSTEM</span><a href="#about" aria-label="Continue to about me"><ArrowDown size={17}/></a></div>
  </div>
 </section></>;
}
