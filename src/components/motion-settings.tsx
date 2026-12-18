'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { Pause, Play } from 'lucide-react';

const MotionContext = createContext({ allowed: false, paused: false, reduced: true, toggle: () => {} });

export function MotionSettings({ children }: { children: React.ReactNode }) {
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(true);
  useEffect(() => {
    const query = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(query.matches);
    const frame = requestAnimationFrame(() => {
      update();
      try { setPaused(localStorage.getItem('portfolio-motion-paused') === 'true'); } catch {}
    });
    query.addEventListener('change', update);
    return () => { cancelAnimationFrame(frame); query.removeEventListener('change', update); };
  }, []);
  const allowed = !paused && !reduced;
  useEffect(() => {
    document.documentElement.dataset.motion = allowed ? 'on' : 'off';
    return () => { delete document.documentElement.dataset.motion; };
  }, [allowed]);
  function toggle() {
    setPaused(value => {
      const next = !value;
      try { localStorage.setItem('portfolio-motion-paused', String(next)); } catch {}
      return next;
    });
  }
  return <MotionContext.Provider value={{ allowed, paused, reduced, toggle }}>
    <MotionConfig reducedMotion={allowed ? 'never' : 'always'}>{children}</MotionConfig>
  </MotionContext.Provider>;
}

export const usePortfolioMotion = () => useContext(MotionContext);

export function MotionToggle() {
  const { allowed, reduced, toggle } = usePortfolioMotion();
  return <button className="motion-toggle" type="button" role="switch" aria-checked={allowed}
    aria-label="Portfolio animations" disabled={reduced} onClick={toggle}
    title={reduced ? 'Reduced motion is enabled in your device settings' : 'Turn portfolio animations on or off'}>
    {allowed ? <Pause size={13}/> : <Play size={13}/>}<span>Motion <b>{allowed ? 'on' : 'off'}</b></span>
  </button>;
}
