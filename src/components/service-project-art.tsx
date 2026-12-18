import { ArrowUpRight, Check, Cloud, Code2, Leaf, MapPin, ShieldCheck, Sparkles } from 'lucide-react';

export function ServiceProjectArt({ type }: { type: 'coastgrove' | 'peakmode' }) {
  if (type === 'coastgrove') return <div className="coastgrove-art">
    <div className="coastgrove-landscape" aria-hidden="true">
      <div className="coastgrove-sun"/><div className="coastgrove-hill hill-back"/><div className="coastgrove-hill hill-front"/>
      <Leaf className="coastgrove-leaf" size={72} strokeWidth={1}/>
    </div>
    <span className="service-art-eyebrow">LOCAL CARE / LOWER MAINLAND</span>
    <div className="service-art-name">Coast<span>Grove.</span></div>
    <span className="service-art-subtitle">A little care.<br/>A greener place.</span>
    <div className="coastgrove-quote"><span><Check size={12}/> Lawn care & seasonal cleanup</span><span><MapPin size={12}/> Property details → quote request</span></div>
  </div>;

  return <div className="peakmode-art">
    <div className="peakmode-orbit" aria-hidden="true"/>
    <span className="service-art-eyebrow">TECHNOLOGY / CONNECTED</span>
    <div className="service-art-name">PeakMode<span>Tech.</span></div>
    <div className="peakmode-services">
      {[{ label: 'Build', Icon: Code2 }, { label: 'Automate', Icon: Sparkles }, { label: 'Secure', Icon: ShieldCheck }, { label: 'Connect', Icon: Cloud }].map(({label,Icon}) =>
        <div key={label}><Icon size={20}/><span>{label}</span></div>
      )}
    </div>
    <div className="peakmode-caption">One place. Connected possibilities.<ArrowUpRight size={14}/></div>
  </div>;
}
