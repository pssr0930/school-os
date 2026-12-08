import React, { useEffect } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';

export const CinematicCursorGlow: React.FC = () => {
  const { isLight } = useTheme();
  const mouseX = useMotionValue(-400);
  const mouseY = useMotionValue(-400);

  const springX = useSpring(mouseX, { stiffness: 120, damping: 24 });
  const springY = useSpring(mouseY, { stiffness: 120, damping: 24 });

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      mouseX.set(e.clientX - 220);
      mouseY.set(e.clientY - 220);
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, [mouseX, mouseY]);

  return (
    <motion.div
      aria-hidden="true"
      style={{ x: springX, y: springY }}
      className={`pointer-events-none fixed top-0 left-0 w-[440px] h-[440px] rounded-full blur-3xl z-10 hidden md:block ${
        isLight
          ? 'bg-[radial-gradient(circle,rgba(37,99,235,0.08)_0%,rgba(56,189,248,0.03)_45%,transparent_70%)]'
          : 'bg-[radial-gradient(circle,rgba(59,130,246,0.14)_0%,rgba(56,189,248,0.05)_45%,transparent_70%)]'
      }`}
    />
  );
};

export default CinematicCursorGlow;
