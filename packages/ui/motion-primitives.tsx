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
 * Uses `viewport={{ once: false, amount: 0.15 }}` so elements animate into position
 * when scrolling down AND smoothly reverse/replay when scrolling back up.
 */
export function RevealOnScroll({
  children,
  delay = 0,
  yOffset = 28,
  direction = 'up',
  className = '',
}: {
  children: React.ReactNode;
  delay?: number;
  yOffset?: number;
  direction?: 'up' | 'down' | 'left' | 'right' | 'scale';
  className?: string;
}) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  const initialMap = {
    up: { opacity: 0, y: yOffset, x: 0, scale: 0.985 },
    down: { opacity: 0, y: -yOffset, x: 0, scale: 0.985 },
    left: { opacity: 0, x: -yOffset, y: 0, scale: 0.985 },
    right: { opacity: 0, x: yOffset, y: 0, scale: 0.985 },
    scale: { opacity: 0, y: 14, x: 0, scale: 0.94 },
  };

  return (
    <motion.div
      initial={initialMap[direction]}
      whileInView={{ opacity: 1, y: 0, x: 0, scale: 1 }}
      viewport={{ once: false, amount: 0.14, margin: '-25px 0px -25px 0px' }}
      transition={{
        duration: 0.62,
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
 * 3. Bidirectional Staggered Container & Item for Cards, Process Steps, and Grids
 */
export function BidirectionalStaggerGrid({
  children,
  className = '',
  staggerDelay = 0.08,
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
      viewport={{ once: false, amount: 0.12, margin: '-20px 0px -20px 0px' }}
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
        hidden: { opacity: 0, y: 26, scale: 0.97 },
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: {
            duration: 0.55,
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
        className={`agbalumo-regular font-serif ${
          as === 'h1'
            ? 'text-4xl sm:text-5xl md:text-[3.35rem] leading-[1.12]'
            : 'text-3xl sm:text-4xl md:text-[2.65rem] leading-[1.16]'
        } tracking-tight ${light ? 'text-white' : 'text-[#141413]'}`}
        style={{ textWrap: 'balance' }}
      >
        {title}
      </HeadingTag>
      {subtitle && (
        <p
          className={`alumni-sans text-lg sm:text-xl leading-relaxed max-w-2xl mx-auto ${
            light ? 'text-[#E0DAD0]' : 'text-[#4A4842]'
          }`}
        >
          {subtitle}
        </p>
      )}
    </RevealOnScroll>
  );
}

