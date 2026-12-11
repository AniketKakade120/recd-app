'use client';

import { useRef, useState, useEffect } from 'react';
import {
  motion,
  useScroll,
  useReducedMotion,
  AnimatePresence,
} from 'framer-motion';
import { EASE_EDITORIAL, EASE_UI, LANDING_MEDIA } from './motion';

interface JournalShowcaseSectionProps {
  onStartJournal: () => void;
}

const STAGES = [
  {
    id: 0,
    num: '01',
    label: 'Watched',
    caption: 'Just watched.',
    title: 'Watched something? Log it.',
    body: 'Keep every film and show you finish in one dark, distraction-free journal.',
  },
  {
    id: 1,
    num: '02',
    label: 'Rate',
    caption: 'Rate it.',
    title: 'Half-star precision.',
    body: 'Give it an honest 0.5 to 5.0 score the moment the credits roll.',
  },
  {
    id: 2,
    num: '03',
    label: 'Stamp',
    caption: 'Stamp it.',
    title: 'Capture how it actually felt.',
    body: 'Lock a signature Rec’d Club stamp onto the memory.',
  },
  {
    id: 3,
    num: '04',
    label: 'Write',
    caption: 'Write it.',
    title: 'The line you could not keep to yourself.',
    body: 'Write a short, sharp verdict instead of a three-paragraph essay.',
  },
  {
    id: 4,
    num: '05',
    label: 'Share',
    caption: 'Share it.',
    title: 'Ready to share.',
    body: 'Export your log as a 9:16 cinematic verdict card in one tap.',
  },
] as const;

export default function JournalShowcaseSection({
  onStartJournal,
}: JournalShowcaseSectionProps) {
  const trackRef = useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotion();

  const [stage, setStage] = useState<number>(prefersReduced ? 4 : 0);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start start', 'end end'],
  });

  useEffect(() => {
    if (prefersReduced) return;
    return scrollYProgress.on('change', (v) => {
      if (v < 0.2) setStage(0);
      else if (v < 0.4) setStage(1);
      else if (v < 0.6) setStage(2);
      else if (v < 0.8) setStage(3);
      else setStage(4);
    });
  }, [scrollYProgress, prefersReduced]);

  const currentBeat = STAGES[stage];

  return (
    <section
      id="journal"
      ref={trackRef}
      className={`relative border-t border-white/[0.06] ${
        prefersReduced ? 'py-20 sm:py-32' : 'h-[280vh] lg:h-[320vh]'
      }`}
    >
      {/* Screen-reader canonical reading order for all 5 steps */}
      <ol className="sr-only">
        {STAGES.map((s) => (
          <li key={s.id}>
            {s.num} {s.label}: {s.title} {s.body}
          </li>
        ))}
      </ol>

      <a
        href="#taste-match"
        className="sr-only focus:not-sr-only focus:inline-block focus:m-4 focus:px-3 focus:py-1.5 focus:rounded-md focus:bg-white/10 focus:text-xs focus:text-bone"
      >
        Skip Verdict Journal story
      </a>

      {/* Sticky Full-Viewport Stage (Mobile: Image Card on top + Scroll Text at bottom | Desktop: 2-Column) */}
      <div
        className={`${
          prefersReduced
            ? ''
            : 'sticky top-0 min-h-[100dvh] flex items-center pt-16 pb-6 lg:py-0'
        } px-4 sm:px-8`}
      >
        <div className="max-w-[1200px] mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-16 items-center">
          {/* DESKTOP LEFT COLUMN (hidden on mobile; mobile shows card first & text at bottom) */}
          <div className="hidden lg:block lg:col-span-6 space-y-10">
            <div>
              <span className="inline-block text-[11px] font-semibold uppercase tracking-[0.14em] text-cinema-red mb-3">
                New · Verdict Journal
              </span>
              <h2 className="font-editorial font-bold text-[clamp(2.2rem,4.6vw,3.9rem)] leading-[1.06] tracking-[-0.025em] text-bone text-balance">
                Not every verdict needs a crew.
              </h2>
              <p className="font-editorial italic text-2xl sm:text-3xl text-bone/80 mt-2">
                Watched something? Log it.
              </p>
            </div>

            <div className="min-h-[120px] flex items-start">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentBeat.id}
                  initial={prefersReduced ? false : { opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -18 }}
                  transition={{ duration: 0.28, ease: EASE_EDITORIAL }}
                  className="border-l-2 border-cinema-red pl-5 py-1"
                >
                  <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-cinema-red tabular-nums mb-1.5">
                    {currentBeat.num} · {currentBeat.label}
                  </span>
                  <h3 className="font-editorial font-bold text-2xl sm:text-3xl text-bone leading-snug">
                    {currentBeat.title}
                  </h3>
                  <p className="mt-2 text-base text-muted leading-relaxed max-w-md text-pretty">
                    {currentBeat.body}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={onStartJournal}
                className="min-h-[46px] px-7 py-3 rounded-lg bg-cinema-red text-bone text-sm font-semibold tracking-wide hover:bg-[#d92b2b] transition-colors duration-200 btn-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bone/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#080808] cursor-pointer"
              >
                Start Your Journal
              </button>
              <span className="text-xs font-medium text-muted tracking-wide">
                Your watches. Your words. Your taste.
              </span>
            </div>
          </div>

          {/* MOBILE COMPACT HEADER + IMAGE CARD (also DESKTOP RIGHT COLUMN) */}
          <div className="lg:col-span-6 flex flex-col items-center w-full">
            {/* Mobile compact eyebrow + title */}
            <div className="lg:hidden text-center mb-3">
              <span className="inline-block text-[10px] font-semibold uppercase tracking-[0.14em] text-cinema-red mb-1">
                New · Verdict Journal
              </span>
              <h2 className="font-editorial font-bold text-2xl sm:text-3xl leading-[1.08] tracking-[-0.02em] text-bone">
                Not every verdict needs a crew.
              </h2>
            </div>

            <div className="relative w-full max-w-[300px] sm:max-w-[340px] flex flex-col items-center">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -z-10 blur-[70px] transition-opacity duration-500"
                style={{
                  opacity: stage === 4 ? 0.55 : 0.28,
                  background:
                    'radial-gradient(circle at 50% 45%, rgba(234, 51, 51, 0.28), transparent 70%)',
                }}
              />

              <div className="hidden lg:flex h-7 mb-3 items-center justify-center">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={stage}
                    initial={prefersReduced ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.2, ease: EASE_UI }}
                    className="text-xs font-semibold uppercase tracking-[0.14em] text-bone/85"
                  >
                    {currentBeat.caption}
                  </motion.span>
                </AnimatePresence>
              </div>

              <div className="w-full min-h-[370px] sm:min-h-[420px] lg:min-h-[490px] flex items-center justify-center">
                <AnimatePresence mode="wait">
                  {stage === 0 && (
                    <motion.div
                      key="visual-step-0"
                      initial={prefersReduced ? false : { opacity: 0, y: 16, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -14, scale: 0.96 }}
                      transition={{ duration: 0.26, ease: EASE_EDITORIAL }}
                      className="w-full max-w-[260px] lg:max-w-[300px] rounded-2xl bg-[#111113] border border-white/[0.11] p-4 lg:p-5 shadow-[0_24px_70px_rgba(0,0,0,0.75)] flex flex-col items-center text-center"
                    >
                      <span className="px-3 py-1 rounded-md bg-cinema-red/12 border border-cinema-red/30 text-[10px] font-semibold uppercase tracking-widest text-cinema-red mb-3 lg:mb-4">
                        Just Watched
                      </span>
                      <div className="w-[140px] lg:w-[180px] aspect-[2/3] rounded-xl overflow-hidden border border-white/15 shadow-2xl mb-3 lg:mb-4">
                        <img
                          src={LANDING_MEDIA.pastLives.poster}
                          alt="Past Lives poster"
                          className="w-full h-full object-cover"
                          loading="lazy"
                        />
                      </div>
                      <h3 className="font-editorial font-bold text-xl lg:text-2xl text-bone">
                        {LANDING_MEDIA.pastLives.title}
                      </h3>
                      <p className="text-xs text-muted mt-0.5">
                        {LANDING_MEDIA.pastLives.year} · Drama · Romance
                      </p>
                    </motion.div>
                  )}

                  {stage === 1 && (
                    <motion.div
                      key="visual-step-1"
                      initial={prefersReduced ? false : { opacity: 0, y: 16, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -14, scale: 0.96 }}
                      transition={{ duration: 0.26, ease: EASE_EDITORIAL }}
                      className="w-full rounded-2xl bg-[#111113] border border-white/[0.12] p-5 lg:p-6 shadow-[0_24px_70px_rgba(0,0,0,0.75)] space-y-5 lg:space-y-6"
                    >
                      <div className="flex items-center gap-3.5 pb-4 border-b border-white/[0.07]">
                        <img
                          src={LANDING_MEDIA.pastLives.poster}
                          alt="Past Lives poster"
                          className="w-11 h-16 lg:w-12 lg:h-[72px] rounded-lg object-cover border border-white/10 shrink-0"
                          loading="lazy"
                        />
                        <div>
                          <p className="font-editorial font-bold text-base lg:text-lg text-bone leading-tight">
                            {LANDING_MEDIA.pastLives.title}
                          </p>
                          <p className="text-xs text-muted mt-0.5">2023 · Movie</p>
                        </div>
                      </div>

                      <div className="text-center py-2 lg:py-4">
                        <span className="block text-[11px] font-semibold uppercase tracking-widest text-muted mb-3">
                          Your Rating
                        </span>
                        <div className="flex items-center justify-center gap-2 mb-3 lg:mb-4">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <motion.svg
                              key={star}
                              width="28"
                              height="28"
                              viewBox="0 0 24 24"
                              initial={prefersReduced ? false : { opacity: 0.2, scale: 0.85 }}
                              animate={{ opacity: star === 5 ? 0.55 : 1, scale: 1 }}
                              transition={{ delay: star * 0.05, duration: 0.24, ease: EASE_UI }}
                              fill="#EA3333"
                              stroke="#EA3333"
                              strokeWidth="1.5"
                              aria-hidden="true"
                            >
                              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                            </motion.svg>
                          ))}
                        </div>
                        <p className="font-editorial font-bold text-2xl lg:text-3xl text-bone tabular-nums">
                          4.5 <span className="text-sm lg:text-base text-muted font-normal">/ 5.0</span>
                        </p>
                        <span className="inline-block mt-1.5 text-[11px] font-semibold uppercase tracking-widest text-cinema-red">
                          Outstanding
                        </span>
                      </div>
                    </motion.div>
                  )}

                  {stage === 2 && (
                    <motion.div
                      key="visual-step-2"
                      initial={prefersReduced ? false : { opacity: 0, y: 16, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -14, scale: 0.96 }}
                      transition={{ duration: 0.26, ease: EASE_EDITORIAL }}
                      className="w-full rounded-2xl bg-[#111113] border border-cinema-red/30 p-5 lg:p-6 shadow-[0_24px_70px_rgba(0,0,0,0.75)] space-y-5"
                    >
                      <div className="flex items-center gap-3 pb-4 border-b border-white/[0.07]">
                        <img
                          src={LANDING_MEDIA.pastLives.poster}
                          alt="Past Lives poster"
                          className="w-11 h-16 rounded-lg object-cover border border-white/10 shrink-0"
                          loading="lazy"
                        />
                        <div>
                          <p className="font-editorial font-bold text-base text-bone">
                            {LANDING_MEDIA.pastLives.title}
                          </p>
                          <p className="text-xs text-cinema-red font-semibold tabular-nums">
                            ★ 4.5 / 5.0
                          </p>
                        </div>
                      </div>

                      <div>
                        <span className="block text-[11px] font-semibold uppercase tracking-widest text-muted mb-3">
                          Select Your Stamp
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {[
                            'Emotional Damage',
                            'Slow Burn',
                            'Masterpiece',
                            'Rewatchable',
                            'Worth It',
                            'Mindfuck',
                          ].map((label) => {
                            const selected = label === 'Emotional Damage';
                            return (
                              <motion.span
                                key={label}
                                initial={
                                  selected && !prefersReduced
                                    ? { scale: 1.12 }
                                    : false
                                }
                                animate={{ scale: 1 }}
                                transition={{ duration: 0.28, ease: EASE_UI }}
                                className={`px-3 py-1.5 rounded-lg text-[10px] lg:text-[11px] font-bold uppercase tracking-wider border ${
                                  selected
                                    ? 'bg-cinema-red text-bone border-cinema-red shadow-[0_0_24px_rgba(234,51,51,0.35)]'
                                    : 'bg-white/[0.03] border-white/[0.08] text-muted'
                                }`}
                              >
                                {label}
                              </motion.span>
                            );
                          })}
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {stage === 3 && (
                    <motion.div
                      key="visual-step-3"
                      initial={prefersReduced ? false : { opacity: 0, y: 16, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -14, scale: 0.96 }}
                      transition={{ duration: 0.26, ease: EASE_EDITORIAL }}
                      className="w-full rounded-2xl bg-[#111113] border border-white/[0.12] p-5 lg:p-6 shadow-[0_24px_70px_rgba(0,0,0,0.75)] space-y-5"
                    >
                      <div className="flex items-center gap-3 pb-4 border-b border-white/[0.07]">
                        <img
                          src={LANDING_MEDIA.pastLives.poster}
                          alt="Past Lives poster"
                          className="w-11 h-16 rounded-lg object-cover border border-white/10 shrink-0"
                          loading="lazy"
                        />
                        <div>
                          <p className="font-editorial font-bold text-base text-bone">
                            {LANDING_MEDIA.pastLives.title}
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-xs text-cinema-red font-semibold tabular-nums">
                              ★ 4.5
                            </span>
                            <span className="px-2 py-0.5 rounded bg-cinema-red/15 border border-cinema-red/30 text-[9px] font-bold uppercase tracking-wider text-cinema-red">
                              Emotional Damage
                            </span>
                          </div>
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[11px] font-semibold uppercase tracking-widest text-muted">
                            Your Verdict
                          </span>
                          <span className="text-[11px] text-muted/60 tabular-nums">35/280</span>
                        </div>
                        <div className="rounded-xl bg-[#0a0a0c] border border-cinema-red/40 p-4 min-h-[96px] flex items-center">
                          <p className="font-editorial italic text-base lg:text-lg text-bone leading-relaxed">
                            &ldquo;Quietly ruined me in the best way.&rdquo;
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {stage === 4 && (
                    <motion.div
                      key="visual-step-4"
                      initial={prefersReduced ? false : { opacity: 0, scale: 0.93, y: 14 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
                      transition={{ duration: 0.3, ease: EASE_EDITORIAL }}
                      className="w-[230px] sm:w-[260px] lg:w-[310px] aspect-[9/16] rounded-[22px] lg:rounded-[24px] bg-[#0a0a0a] border border-white/[0.14] p-4 lg:p-6 relative overflow-hidden flex flex-col items-center justify-between shadow-[0_32px_90px_rgba(0,0,0,0.9)]"
                    >
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[220px] h-[220px] rounded-full blur-[60px] bg-cinema-red/20"
                      />

                      <div className="relative z-10 flex items-center gap-2 text-bone">
                        <span className="text-cinema-red text-[10px] lg:text-xs" aria-hidden="true">✦</span>
                        <span className="font-editorial font-bold text-sm lg:text-base tracking-tight">
                          Rec&apos;d Club
                        </span>
                        <span className="text-cinema-red text-[10px] lg:text-xs" aria-hidden="true">✦</span>
                      </div>

                      <div className="relative z-10 w-[124px] lg:w-[166px] aspect-[2/3] rounded-xl overflow-hidden border border-cinema-red/25 shadow-[0_14px_40px_rgba(234,51,51,0.2)]">
                        <img
                          src={LANDING_MEDIA.pastLives.poster}
                          alt="Past Lives story card poster"
                          className="w-full h-full object-cover"
                          loading="lazy"
                        />
                      </div>

                      <div className="relative z-10 flex flex-col items-center text-center w-full">
                        <h3 className="font-editorial font-bold text-base lg:text-xl text-bone tracking-tight uppercase leading-tight">
                          {LANDING_MEDIA.pastLives.title}
                        </h3>
                        <div className="mt-1 flex items-center gap-1.5 lg:gap-2">
                          <div className="flex items-center gap-0.5 lg:gap-1 text-cinema-red text-xs lg:text-sm leading-none" aria-label="4.5 out of 5 stars">
                            <span>★</span>
                            <span>★</span>
                            <span>★</span>
                            <span>★</span>
                            <span className="opacity-50">★</span>
                          </div>
                          <span className="text-[11px] lg:text-xs text-bone/80 tabular-nums">
                            4.5 <span className="text-bone/35">/ 5</span>
                          </span>
                        </div>
                      </div>

                      <div className="relative z-10 flex flex-col items-center text-center w-full">
                        <span className="px-3 py-0.5 lg:py-1 rounded-full border border-cinema-red/35 bg-cinema-red/10 text-cinema-red text-[9px] lg:text-[10px] font-bold uppercase tracking-[0.14em] mb-1.5 lg:mb-2.5">
                          Emotional Damage
                        </span>
                        <p className="font-editorial italic text-[11px] lg:text-[13px] text-bone/90 leading-snug px-1">
                          <span className="text-cinema-red mr-0.5">&ldquo;</span>
                          Quietly ruined me in the best way.
                          <span className="text-cinema-red ml-0.5">&rdquo;</span>
                        </p>
                      </div>

                      <div className="relative z-10 w-full pt-2 border-t border-white/10 flex items-center justify-between text-[9px] lg:text-[10px] text-bone/45">
                        <span>Verdict Journal</span>
                        <span className="font-medium text-bone/60">recdclub.in</span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* MOBILE BOTTOM SCROLLING TEXT (appears cleanly below the image card as you scroll) */}
            <div className="lg:hidden w-full max-w-[340px] mt-4 min-h-[108px] flex flex-col justify-start">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentBeat.id}
                  initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -10 }}
                  transition={{ duration: 0.24, ease: EASE_EDITORIAL }}
                  className="text-center px-2"
                >
                  <span className="inline-block text-[10px] font-semibold uppercase tracking-[0.16em] text-cinema-red tabular-nums mb-1">
                    {currentBeat.num} · {currentBeat.label}
                  </span>
                  <h3 className="font-editorial font-bold text-xl text-bone leading-snug">
                    {currentBeat.title}
                  </h3>
                  <p className="mt-1 text-xs text-muted leading-relaxed text-pretty">
                    {currentBeat.body}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
