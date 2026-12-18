'use client';

import { motion } from 'motion/react';
import { usePortfolioMotion } from './motion-settings';

export function AnimatedText({text,className=''}:{text:string;className?:string}) {
  const { allowed }=usePortfolioMotion();
  return <span className={`animated-text ${className}`} aria-label={text}>
    {text.split(' ').map((word,i)=><motion.span className="animated-word" aria-hidden="true" key={`${i}-${word}`}
      initial={false} whileInView={allowed?{opacity:[.3,1],y:[12,0],clipPath:['inset(0 90% 0 0)','inset(0 0% 0 0)']}:undefined}
      viewport={{once:true,amount:.6}} transition={{duration:.65,delay:i*.035,ease:[.22,1,.36,1]}}>{word}{'\u00a0'}</motion.span>)}
  </span>;
}
