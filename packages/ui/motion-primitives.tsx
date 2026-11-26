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
 * Responds smoothly to both downward and upward scrolling.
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
 * 2. Bidirectional Scroll-Triggered Editorial Reveal
 * Uses `viewport={{ once: false, amount: 0.1 }}` so elements settle smoothly
 * into their seat when scrolling down AND re-animate cleanly when scrolling up.
 */
export function RevealOnScroll({
  children,
  delay = 0,
  yOffset = 22,
  direction = 'down',
  duration = 0.42,
  className = '',
}: {
  children: React.ReactNode;
  delay?: number;
  yOffset?: number;
  direction?: 'up' | 'down' | 'left' | 'right' | 'scale';
  duration?: number;
  className?: string;
}) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  const initialMap = {
    // 'down' starts slightly elevated so it feels like settling/seating down gently into place
    down: { opacity: 0, y: -yOffset, x: 0, scale: 0.985 },
    up: { opacity: 0, y: yOffset, x: 0, scale: 0.985 },
    left: { opacity: 0, x: -yOffset, y: 0, scale: 0.985 },
    right: { opacity: 0, x: yOffset, y: 0, scale: 0.985 },
    scale: { opacity: 0, y: -12, x: 0, scale: 0.95 },
  };

  return (
    <motion.div
      initial={initialMap[direction]}
      whileInView={{ opacity: 1, y: 0, x: 0, scale: 1 }}
      viewport={{ once: false, amount: 0.08, margin: '-12px 0px -12px 0px' }}
      transition={{
        duration,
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
 * 2b. Fast Hero Settle Entrance (subtle vertical fall-to-seat without overshoot)
 */
export function HeroSettleEntrance({
  children,
  delay = 0,
  className = '',
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: -18, scale: 0.988 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: false, amount: 0.1 }}
      transition={{
        duration: 0.45,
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
 * 3. Bidirectional Fast Staggered Container & Item for Cards, Process Steps, and Pillars
 */
export function BidirectionalStaggerGrid({
  children,
  className = '',
  staggerDelay = 0.065,
  staggerChildren,
}: {
  children: React.ReactNode;
  className?: string;
  staggerDelay?: number;
  staggerChildren?: number;
}) {
  const prefersReducedMotion = useReducedMotion();
  const resolvedStagger = staggerChildren ?? staggerDelay;

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: false, amount: 0.08, margin: '-12px 0px -12px 0px' }}
      variants={{
        hidden: { opacity: 0 },
        visible: {
          opacity: 1,
          transition: {
            staggerChildren: resolvedStagger,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function BidirectionalStaggerItem({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: -16, scale: 0.975 },
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: {
            duration: 0.34,
            ease: [0.22, 1, 0.36, 1],
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * 4. Scroll-Linked Bidirectional Parallax Architectural Frame (`useScroll` + `useTransform`)
 */
export function ParallaxFrame({
  children,
  offset = 22,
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
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [0.97, 1.01, 0.97]);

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
        style={{ y, scale }}
        whileHover={{ scale: 1.025 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="w-full h-full"
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * 5. Animated Architectural Capsule Ring for the Centered Hero Display Lockup
 */
export function AnimatedCapsuleRing({
  accentColor = '#9E3B24',
}: {
  accentColor?: string;
}) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.span
      initial={prefersReducedMotion ? false : { scaleX: 0.6, opacity: 0 }}
      whileInView={{ scaleX: 1, opacity: 1 }}
      viewport={{ once: false, amount: 0.5 }}
      transition={{
        type: 'spring',
        stiffness: 140,
        damping: 18,
      }}
      whileHover={{ scale: 1.06 }}
      className="inline-block h-[0.66em] w-[1.75em] rounded-full border-[5px] md:border-[7px] align-middle origin-center"
      style={{ borderColor: accentColor }}
    />
  );
}

/**
 * 6. Centered Editorial Section Header with Bidirectional Scroll Reveal
 */
export function CenteredSectionHeader({
  kicker,
  title,
  subtitle,
  accentColor = '#9E3B24',
  light = false,
  as = 'h2',
}: {
  kicker?: string;
  title: string;
  subtitle?: string;
  accentColor?: string;
  light?: boolean;
  as?: 'h1' | 'h2';
}) {
  const HeadingTag = as;
  return (
    <RevealOnScroll className="max-w-3xl mx-auto text-center space-y-4">
      {kicker && (
        <div
          className={`inline-flex items-center justify-center gap-2.5 px-4 py-1.5 rounded-full border ${
            light
              ? 'bg-white/10 border-white/20 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.25)]'
              : 'bg-[#FBF9F4] border-black/10 shadow-[0_6px_16px_-6px_rgba(15,29,58,0.12),inset_0_1px_0_0_rgba(255,255,255,0.9)]'
          }`}
        >
          <span
            aria-hidden="true"
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: accentColor }}
          />
          <p
            className="text-xs font-mono tracking-wider uppercase font-semibold"
            style={{ color: light ? '#F6B8A8' : accentColor }}
          >
            {kicker}
          </p>
        </div>
      )}
      <HeadingTag
        className={`font-serif font-semibold ${
          as === 'h1'
            ? 'text-4xl sm:text-5xl md:text-[3.5rem] leading-[1.08]'
            : 'text-3xl sm:text-4xl md:text-[2.75rem] leading-[1.12]'
        } tracking-tight ${light ? 'text-white' : 'text-[#141413]'}`}
        style={{ textWrap: 'balance' }}
      >
        {title}
      </HeadingTag>
      {subtitle && (
        <p
          className={`text-sm sm:text-base leading-relaxed max-w-2xl mx-auto ${
            light ? 'text-[#E0DAD0]' : 'text-[#57554F]'
          }`}
        >
          {subtitle}
        </p>
      )}
    </RevealOnScroll>
  );
}

