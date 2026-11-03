'use client';

import React, { useRef } from 'react';
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  useReducedMotion,
} from 'motion/react';

/**
 * 1. Top-of-Viewport Scroll Progress Bar (`useScroll` + `useSpring`)
 */
export function ScrollProgressBar({ accentColor = '#9E3B24' }: { accentColor?: string }) {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 h-[3px] z-50 origin-left pointer-events-none"
      style={{
        scaleX,
        backgroundColor: accentColor,
      }}
    />
  );
}

/**
 * 2. Scroll-Triggered Editorial Reveal (`whileInView` with custom architectural easing)
 */
export function RevealOnScroll({
  children,
  delay = 0,
  yOffset = 24,
  className = '',
}: {
  children: React.ReactNode;
  delay?: number;
  yOffset?: number;
  className?: string;
}) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: yOffset }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14, margin: '0px 0px -40px 0px' }}
      transition={{
        duration: 0.65,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * 3. Scroll-Linked Parallax Architectural Frame (`useScroll` + `useTransform`)
 */
export function ParallaxFrame({
  children,
  offset = 18,
  className = '',
}: {
  children: React.ReactNode;
  offset?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const y = useTransform(scrollYProgress, [0, 1], [-offset, offset]);

  if (prefersReducedMotion) {
    return (
      <div ref={ref} className={`overflow-hidden ${className}`}>
        {children}
      </div>
    );
  }

  return (
    <div ref={ref} className={`overflow-hidden ${className}`}>
      <motion.div
        style={{ y }}
        whileHover={{ scale: 1.018 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="w-full h-full"
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * 4. Animated Architectural Capsule Ring for the Hero Display Lockup
 */
export function AnimatedCapsuleRing({
  accentColor = '#9E3B24',
}: {
  accentColor?: string;
}) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.span
      initial={prefersReducedMotion ? false : { scaleX: 0.65, opacity: 0 }}
      animate={{ scaleX: 1, opacity: 1 }}
      transition={{
        type: 'spring',
        stiffness: 140,
        damping: 18,
        delay: 0.15,
      }}
      whileHover={{ scale: 1.06 }}
      className="inline-block h-[0.68em] w-[1.85em] rounded-full border-[6px] md:border-[8px] align-middle origin-center"
      style={{ borderColor: accentColor }}
    />
  );
}

/**
 * 5. Effortless Section Quick-Jump Navigation Pill Bar
 */
export function SectionQuickJumpBar({
  accentColor = '#9E3B24',
  borderColor = '#E2DDD3',
}: {
  accentColor?: string;
  borderColor?: string;
}) {
  const items = [
    { id: 'overview', label: '01. Overview' },
    { id: 'capabilities', label: '02. Services' },
    { id: 'flagship', label: '03. Flagship' },
    { id: 'portfolio', label: '04. Portfolio' },
    { id: 'credentials', label: '05. Credentials' },
    { id: 'faq', label: '06. FAQ' },
    { id: 'feasibility', label: '07. Studio Desk' },
  ];

  const handleScrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <motion.nav
      aria-label="Page section quick jump"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="flex items-center gap-1.5 overflow-x-auto py-2 px-3 rounded-full border bg-white/90 backdrop-blur-md shadow-xs max-w-full"
      style={{ borderColor }}
    >
      <span className="text-[11px] font-mono text-[#57554F] px-2.5 whitespace-nowrap shrink-0">
        Quick Jump
      </span>
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={() => handleScrollTo(item.id)}
          className="px-3 py-1.5 text-xs font-medium text-[#57554F] hover:text-[#141413] hover:bg-[#F2EFE9] rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {item.label}
        </button>
      ))}
    </motion.nav>
  );
}
