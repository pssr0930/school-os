import React from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';

export const ScrollProgressBar: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: '0% 50%' }}
      className="fixed top-0 left-0 right-0 h-[3px] z-[60] pointer-events-none bg-gradient-to-r from-[#2563EB] via-[#38BDF8] to-[#6366F1] shadow-[0_0_12px_rgba(37,99,235,0.6)]"
    />
  );
};

export default ScrollProgressBar;
