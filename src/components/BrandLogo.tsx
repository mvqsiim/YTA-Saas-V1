'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';
import fpLogo from '../../public/fp-logo.svg';

interface BrandLogoProps {
  size?: number;
}

export default function BrandLogo({ size = 64 }: BrandLogoProps) {
  return (
    <motion.div
      className="relative flex items-center justify-center rounded-full border border-ember-500/50 bg-black/40 p-4 shadow-ember"
      style={{ width: size, height: size }}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
    >
      <Image src={fpLogo} alt="Faceless Playbook" fill priority sizes="100vw" className="object-contain" />
    </motion.div>
  );
}
