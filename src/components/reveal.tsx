'use client';
import { motion } from 'motion/react';
import { usePortfolioMotion } from './motion-settings';
export function Reveal({children,className=''}:{children:React.ReactNode;className?:string}){const {allowed}=usePortfolioMotion();return <motion.div className={className} initial={false} whileInView={!allowed?{}:{opacity:[0.65,1],y:[16,0]}} viewport={{once:true,amount:0.1}} transition={{duration:0.45}}>{children}</motion.div>}
