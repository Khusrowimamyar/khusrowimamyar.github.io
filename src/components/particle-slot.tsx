import { Braces, Database, Globe, Layers } from 'lucide-react';

export function ParticleSlot({scene,className='',children,tone,decorative=true}:{scene:string;className?:string;children?:React.ReactNode;tone?:'dark'|'light';decorative?:boolean}) {
 const Icon=scene==='data'?Database:scene==='frontend'?Braces:scene==='knot'?Globe:Layers;
 return <div className={`particle-slot ${className}`} data-particle-slot="" data-particle-scene={scene} data-field-tone={tone} aria-hidden={decorative||undefined}>
  <div className="particle-slot-fallback">{children||<Icon className="particle-fallback-icon" size={130} strokeWidth={.6}/>}</div>
 </div>;
}
