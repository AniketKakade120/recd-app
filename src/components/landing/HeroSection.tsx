'use client';

import { useRef } from 'react';
import { motion, useScroll, useTransform, useSpring, useReducedMotion } from 'framer-motion';
import Logo from '@/components/Logo';
import { EASE_EDITORIAL } from './motion';

interface HeroSectionProps {
  onGetStarted: () => void;
  onSeeHowItWorks: () => void;
}

export default function HeroSection({
  onGetStarted,
  onSeeHowItWorks,
}: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    restDelta: 0.001,
  });

  // Apple-like scrubbed hero choreography: copy gently recedes while product frame settles flat & scales up
  const copyOpacity = useTransform(smooth, [0, 0.45], [1, 0.18]);
  const copyY = useTransform(smooth, [0, 0.5], [0, -34]);

  const frameScale = useTransform(smooth, [0, 0.35, 0.9], [0.95, 1.01, 0.97]);
  const frameY = useTransform(smooth, [0, 0.35, 1], [16, -18, -56]);
  const frameRotateX = useTransform(smooth, [0, 0.32], [7, 0]);
  const glowOpacity = useTransform(smooth, [0, 0.4, 0.85], [0.85, 1, 0.15]);

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative min-h-[auto] md:min-h-[100dvh] flex flex-col justify-start pt-20 sm:pt-28 md:pt-32 pb-14 sm:pb-20 md:pb-28 px-4 sm:px-8 overflow-x-clip"
    >
      {/* Restrained atmospheric radial red light */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: prefersReduced ? 1 : 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4, ease: EASE_EDITORIAL }}
        style={{ opacity: prefersReduced ? 1 : glowOpacity }}
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <div
          className="absolute top-[18%] left-1/2 -translate-x-1/2 w-[min(920px,120vw)] h-[520px] rounded-full blur-[150px]"
          style={{
            background:
              'radial-gradient(circle, rgba(234, 51, 51, 0.14) 0%, rgba(122, 26, 26, 0.05) 45%, transparent 72%)',
          }}
        />
      </motion.div>

      <div className="max-w-[1280px] mx-auto w-full">
        {/* Centered Editorial Copy */}
        <motion.div
          style={prefersReduced ? undefined : { opacity: copyOpacity, y: copyY }}
          className="max-w-3xl mx-auto text-center"
        >
          {/* Subtle brand mark reveal (hidden on mobile since top nav already shows logo) */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.25, ease: EASE_EDITORIAL }}
            className="hidden sm:inline-flex items-center justify-center mb-6 sm:mb-7"
          >
            <Logo variant="horizontal" size="sm" className="opacity-85" />
          </motion.div>

          {/* Line-by-line editorial headline */}
          <h1 className="font-editorial font-bold text-[clamp(2.35rem,9vw,5.6rem)] leading-[1.04] tracking-[-0.03em] text-bone text-balance">
            <span className="block overflow-hidden pb-1">
              <motion.span
                className="block"
                initial={prefersReduced ? false : { opacity: 0, y: 28 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.45, ease: EASE_EDITORIAL }}
              >
                Every movie rec
              </motion.span>
            </span>
            <span className="block overflow-hidden pb-2">
              <motion.span
                className="block"
                initial={prefersReduced ? false : { opacity: 0, y: 28 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.62, ease: EASE_EDITORIAL }}
              >
                gets a{' '}
                <span className="italic text-cinema-red font-bold pr-1">verdict.</span>
              </motion.span>
            </span>
          </h1>

          {/* Supporting copy */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.8, ease: EASE_EDITORIAL }}
            className="mt-6 sm:mt-7 max-w-xl mx-auto space-y-2.5"
          >
            <p className="text-base sm:text-lg text-bone/90 font-medium leading-snug text-pretty">
              A home for what you watch and what you recommend.
            </p>
            <p className="text-sm sm:text-base text-muted leading-relaxed text-pretty">
              Log movies and shows, send picks to your crew, and find out whose taste actually lands.
            </p>
          </motion.div>

          {/* Primary CTA + Secondary Text Action */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.95, ease: EASE_EDITORIAL }}
            className="mt-8 sm:mt-10 flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6"
          >
            <button
              type="button"
              onClick={onGetStarted}
              className="w-full sm:w-auto min-h-[48px] px-8 py-3 rounded-lg bg-cinema-red text-bone text-sm font-semibold tracking-wide hover:bg-[#d92b2b] transition-colors duration-200 btn-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bone/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#080808] cursor-pointer"
            >
              Get Started
            </button>
            <button
              type="button"
              onClick={onSeeHowItWorks}
              className="group inline-flex items-center gap-2 min-h-[44px] px-2 text-sm font-medium text-bone/70 hover:text-bone transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cinema-red/70 rounded cursor-pointer"
            >
              <span>See how it works</span>
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="translate-y-[0.5px] transition-transform duration-200 group-hover:translate-y-1"
                aria-hidden="true"
              >
                <path d="M12 5v14" />
                <path d="m19 12-7 7-7-7" />
              </svg>
            </button>
          </motion.div>
        </motion.div>

        {/* Real Product Homepage in Refined Browser Frame with Apple-style perspective settle */}
        <div
          className="relative mt-12 sm:mt-16 md:mt-20 max-w-[1160px] mx-auto"
          style={prefersReduced ? undefined : { perspective: '1400px' }}
        >
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 36, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.85, delay: 1.05, ease: EASE_EDITORIAL }}
            style={
              prefersReduced
                ? undefined
                : {
                    y: frameY,
                    scale: frameScale,
                    rotateX: frameRotateX,
                    transformOrigin: '50% 0%',
                  }
            }
            className="relative"
          >
            {/* Soft red backlight behind the frame */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-x-6 top-8 bottom-0 -z-10 rounded-[28px] blur-[90px] opacity-60"
              style={{
                background:
                  'radial-gradient(ellipse at 50% 35%, rgba(234, 51, 51, 0.22), transparent 68%)',
              }}
            />

            <div className="rounded-xl sm:rounded-2xl bg-[#0e0e10] border border-white/[0.11] overflow-hidden shadow-[0_32px_90px_rgba(0,0,0,0.85)]">
              {/* Minimal Browser Chrome */}
              <div className="flex items-center justify-between px-4 py-2.5 sm:py-3 bg-[#111113] border-b border-white/[0.07]">
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  <span className="w-2.5 h-2.5 rounded-full bg-white/15" />
                  <span className="w-2.5 h-2.5 rounded-full bg-white/15" />
                  <span className="w-2.5 h-2.5 rounded-full bg-white/15" />
                </div>
                <div className="px-3 py-1 rounded-md bg-[#09090a] border border-white/[0.06] text-[11px] text-bone/55 font-medium tracking-tight">
                  recdclub.in/home
                </div>
                <div className="w-10" aria-hidden="true" />
              </div>

              {/* Real Homepage Screenshot */}
              <div className="relative bg-[#0c0c0d]">
                <img
                  src="/app_mockup.png"
                  alt="Rec'd Club homepage showing pending verdicts, The Perks of Being a Wallflower recommendation card, and Taste Score ring"
                  className="w-full h-auto block object-cover"
                  loading="eager"
                  decoding="async"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#080808]/75 to-transparent"
                />
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
