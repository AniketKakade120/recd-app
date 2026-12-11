'use client';

import { useRef, useState, useEffect } from 'react';
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useReducedMotion,
  AnimatePresence,
} from 'framer-motion';
import {
  RefreshCw,
  ChevronDown,
  Bookmark,
  Send,
  Star,
  Search,
  ArrowLeft,
  Calendar,
  Globe,
  Lock,
  Sparkles,
  Check,
  ExternalLink,
  Play,
  Plus,
} from 'lucide-react';
import { CHROME_WEB_STORE_URL, EASE_EDITORIAL, EASE_UI, LANDING_MEDIA } from './motion';

const DEMO_FRAMES = [
  { id: 0, label: 'Streaming page' },
  { id: 1, label: 'Open extension' },
  { id: 2, label: 'Log to Journal' },
  { id: 3, label: 'Stamped' },
] as const;

const REAL_LOG_STAMPS = [
  'Certified Good Call',
  'Worth It',
  'Crew Pick',
  'Risky But Worth It',
  'Not For Everyone',
] as const;

export default function ChromeExtensionSection() {
  const trackRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start 55%', 'end 80%'],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 28,
    restDelta: 0.001,
  });

  const cursorX = useTransform(smooth, [0, 0.2], [-68, -4]);
  const cursorY = useTransform(smooth, [0, 0.2], [44, 12]);
  const cursorOpacity = useTransform(smooth, [0.02, 0.1, 0.22, 0.26], [0, 1, 1, 0]);

  const [scrollFrame, setScrollFrame] = useState<number>(prefersReduced ? 1 : 0);
  const [manualFrame, setManualFrame] = useState<number | null>(null);

  useEffect(() => {
    if (prefersReduced || manualFrame !== null) return;
    return scrollYProgress.on('change', (v) => {
      if (v < 0.22) setScrollFrame(0);
      else if (v < 0.48) setScrollFrame(1);
      else if (v < 0.76) setScrollFrame(2);
      else setScrollFrame(3);
    });
  }, [scrollYProgress, prefersReduced, manualFrame]);

  const frame = prefersReduced ? 1 : manualFrame ?? scrollFrame;

  const handleSelectFrame = (idx: number) => {
    setManualFrame(idx);
  };

  return (
    <section
      id="extension"
      className="relative py-24 sm:py-32 px-5 sm:px-8 border-t border-white/[0.06]"
    >
      <div className="max-w-[1200px] mx-auto">
        <a
          href="#final-cta"
          className="sr-only focus:not-sr-only focus:inline-block focus:mb-6 focus:px-3 focus:py-1.5 focus:rounded-md focus:bg-white/10 focus:text-xs focus:text-bone"
        >
          Skip Chrome Extension walkthrough
        </a>

        {/* Header Row */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6, ease: EASE_EDITORIAL }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12 sm:mb-14"
        >
          <div className="max-w-2xl">
            <span className="inline-block text-[11px] font-semibold uppercase tracking-[0.14em] text-cinema-red mb-3">
              Rec&apos;d Club Companion
            </span>
            <h2 className="font-editorial font-bold text-[clamp(2.2rem,4.8vw,4rem)] leading-[1.06] tracking-[-0.025em] text-bone text-balance">
              Found a movie?{' '}
              <span className="italic text-cinema-red">Don&apos;t search twice.</span>
            </h2>
            <p className="mt-4 text-base sm:text-lg text-muted leading-relaxed text-pretty max-w-xl">
              Log or recommend movies directly from the streaming platform you&apos;re already watching on. No extra tabs. No searching for the same title again.
            </p>
          </div>

          <div className="shrink-0">
            <a
              href={CHROME_WEB_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden md:inline-flex items-center justify-center gap-2.5 min-h-[48px] px-7 py-3 rounded-lg bg-cinema-red text-bone text-sm font-semibold tracking-wide hover:bg-[#d92b2b] transition-colors duration-200 btn-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bone/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#080808]"
            >
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="10" />
                <circle cx="12" cy="12" r="4" />
                <line x1="21.17" y1="8" x2="12" y2="8" />
                <line x1="3.95" y1="6.06" x2="8.54" y2="14" />
                <line x1="10.88" y1="21.94" x2="15.46" y2="14" />
              </svg>
              <span>Add to Chrome</span>
            </a>

            <div className="md:hidden rounded-xl bg-[#111113] border border-white/[0.1] px-4 py-3 text-left">
              <p className="text-xs font-semibold text-bone">
                Available for Chrome on desktop.
              </p>
              <a
                href={CHROME_WEB_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block mt-1 text-xs text-cinema-red underline underline-offset-4"
              >
                View Chrome Web Store listing
              </a>
            </div>
          </div>
        </motion.div>

        {/* Mobile-First App Card View (< lg): Clean, zero desktop browser overload */}
        <div className="lg:hidden space-y-5">
          <div className="rounded-2xl bg-[#0C0C0D] border border-white/[0.12] overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.75)]">
            {/* Compact Extension Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.08] bg-[#111113]">
              <div className="flex items-center gap-2">
                <img
                  src="/images/extension-icon.png"
                  alt="Rec'd Club"
                  className="w-5 h-5 rounded-md"
                />
                <span className="font-editorial text-base font-bold text-bone">
                  Rec<span className="text-cinema-red">&apos;</span>d Club
                </span>
              </div>
              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#141416] border border-white/[0.08] text-muted">
                Prime Video
              </span>
            </div>

            <div className="p-4 space-y-4">
              <span className="block text-[10px] font-black tracking-widest uppercase text-cinema-red">
                Rec&apos;d Club found your watch
              </span>

              <div className="p-3 rounded-xl bg-[#141416] border border-white/[0.08] flex items-center gap-3.5">
                <img
                  src={LANDING_MEDIA.perks.poster}
                  alt="The Perks of Being a Wallflower"
                  className="w-14 h-20 rounded-lg object-cover border border-white/15 shrink-0"
                  loading="lazy"
                />
                <div className="min-w-0 flex-1">
                  <h4 className="font-editorial text-base font-bold text-bone leading-tight truncate">
                    {LANDING_MEDIA.perks.title}
                  </h4>
                  <p className="text-xs text-muted mt-0.5">2012 · Movie · Drama</p>
                  <div className="inline-flex items-center gap-1 mt-2 px-2 py-0.5 rounded-full bg-[#0C0C0D] border border-white/[0.08]">
                    <Star size={10} className="fill-cinema-red text-cinema-red" />
                    <span className="text-[11px] font-bold text-bone tabular-nums">8.0</span>
                    <span className="text-[9px] text-muted">TMDB</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="py-3 px-3 rounded-xl bg-cinema-red text-bone text-[11px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5">
                  <Bookmark size={13} />
                  <span>Log Watch</span>
                </div>
                <div className="py-3 px-3 rounded-xl bg-[#141416] border border-white/[0.10] text-bone text-[11px] font-bold uppercase tracking-wider flex items-center justify-center gap-1.5">
                  <Send size={13} className="text-muted" />
                  <span>Recommend</span>
                </div>
              </div>
            </div>
          </div>

          <p className="text-center text-xs font-medium text-bone/65">
            The page you&apos;re on. The movie you love. One click away.
          </p>
        </div>

        {/* Desktop Sticky Scrollytelling Browser Stage (>= lg) */}
        <div ref={trackRef} className="hidden lg:block lg:min-h-[165vh] relative">
          <div className="lg:sticky lg:top-24">
            {/* Frame Selector Controls */}
            <div
              className="flex flex-wrap items-center gap-2 mb-5"
              role="tablist"
              aria-label="Chrome extension demonstration steps"
            >
              {DEMO_FRAMES.map((item) => {
                const active = frame === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => handleSelectFrame(item.id)}
                    className={`min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs font-medium border transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cinema-red/70 ${
                      active
                        ? 'bg-cinema-red/15 border-cinema-red/45 text-bone'
                        : 'bg-white/[0.03] border-white/[0.08] text-muted hover:text-bone'
                    }`}
                  >
                    <span className="tabular-nums opacity-60 mr-1.5">{item.id + 1}.</span>
                    {item.label}
                  </button>
                );
              })}
            </div>

            {/* Realistic Chrome Browser Window */}
            <div className="relative rounded-2xl bg-[#0e0e10] border border-white/[0.10] overflow-hidden shadow-[0_28px_80px_rgba(0,0,0,0.85)]">
              {/* Chrome Toolbar */}
              <div className="flex items-center justify-between gap-3 px-4 py-3 bg-[#141417] border-b border-white/[0.08]">
                <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
                  <span className="w-2.5 h-2.5 rounded-full bg-white/15" />
                  <span className="w-2.5 h-2.5 rounded-full bg-white/15" />
                  <span className="w-2.5 h-2.5 rounded-full bg-white/15" />
                </div>

                <div className="flex-1 max-w-md mx-auto px-3 py-1.5 rounded-md bg-[#0a0a0c] border border-white/[0.07] text-[11px] text-bone/60 truncate text-center">
                  primevideo.com/detail/the-perks-of-being-a-wallflower
                </div>

                {/* Actual Rec'd Club Extension Toolbar Icon */}
                <div className="relative flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleSelectFrame(frame === 0 ? 1 : 0)}
                    aria-label="Toggle Rec'd Club Companion popup preview"
                    className={`relative w-8 h-8 rounded-lg flex items-center justify-center border transition-all duration-250 cursor-pointer overflow-hidden ${
                      frame >= 1
                        ? 'border-cinema-red ring-2 ring-cinema-red/30'
                        : 'border-white/[0.12] hover:border-cinema-red/60'
                    }`}
                  >
                    <img
                      src="/images/extension-icon.png"
                      alt="Rec'd Club Companion icon"
                      className="w-5 h-5 rounded-sm object-contain"
                    />
                  </button>

                  {!prefersReduced && manualFrame === null && (
                    <motion.svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="#F3F1EB"
                      stroke="#080808"
                      strokeWidth="1.5"
                      style={{ x: cursorX, y: cursorY, opacity: cursorOpacity }}
                      className="hidden sm:block pointer-events-none absolute right-0 top-2 z-30"
                      aria-hidden="true"
                    >
                      <path d="M5 3l14 8-6 2-3 6-5-16z" />
                    </motion.svg>
                  )}
                </div>
              </div>

              {/* Streaming Platform Viewport */}
              <div className="relative min-h-[540px] p-5 sm:p-8 bg-[#090b10] overflow-hidden flex flex-col lg:flex-row items-start justify-between gap-8">
                {/* Subtle streaming backdrop ambiance */}
                <div aria-hidden="true" className="pointer-events-none absolute inset-0">
                  <img
                    src={LANDING_MEDIA.perks.poster}
                    alt=""
                    className="w-full h-full object-cover opacity-[0.12] blur-[32px] scale-110"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-[#090b10] via-[#090b10]/90 to-[#090b10]/70" />
                </div>

                {/* Streaming Platform Detail Page Context */}
                <div
                  className={`relative z-10 w-full lg:max-w-[540px] transition-opacity duration-350 ${
                    frame >= 1 ? 'opacity-50 lg:opacity-75' : 'opacity-100'
                  }`}
                >
                  {/* Streaming Platform Top Bar */}
                  <div className="flex items-center justify-between pb-5 mb-6 border-b border-white/[0.07]">
                    <div className="flex items-center gap-5">
                      <span className="text-sm font-bold tracking-tight text-bone">
                        prime <span className="text-[#00A8E1] font-semibold">video</span>
                      </span>
                      <div className="hidden sm:flex items-center gap-4 text-[11px] text-bone/50">
                        <span className="text-bone font-medium">Movies</span>
                        <span>TV shows</span>
                        <span>My Stuff</span>
                      </div>
                    </div>
                    <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-[#00A8E1]/15 text-[#38BDF8] border border-[#00A8E1]/30">
                      Included with Prime
                    </span>
                  </div>

                  {/* Movie Hero Info */}
                  <div className="flex flex-col sm:flex-row gap-5 items-start">
                    <img
                      src={LANDING_MEDIA.perks.poster}
                      alt="The Perks of Being a Wallflower poster"
                      className="w-28 sm:w-36 aspect-[2/3] rounded-xl object-cover border border-white/15 shrink-0 shadow-2xl"
                      loading="lazy"
                    />
                    <div className="space-y-3">
                      <h3 className="font-editorial font-bold text-2xl sm:text-3xl text-bone leading-tight">
                        {LANDING_MEDIA.perks.title}
                      </h3>

                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-bone/65">
                        <span>2012</span>
                        <span>·</span>
                        <span>1h 43m</span>
                        <span className="px-1.5 py-0.5 rounded bg-white/[0.08] text-bone/80 text-[10px] font-semibold">
                          PG-13
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-white/[0.08] text-bone/80 text-[10px] font-semibold">
                          HD
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-white/[0.08] text-bone/80 text-[10px] font-semibold">
                          5.1
                        </span>
                      </div>

                      <p className="text-xs sm:text-sm text-bone/65 leading-relaxed">
                        Socially awkward teen Charlie is a wallflower, always watching life from the sidelines, until two charismatic seniors become his mentors and welcome him to the real world.
                      </p>

                      {/* Streaming Action Buttons */}
                      <div className="flex flex-wrap items-center gap-2.5 pt-2">
                        <span className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-bone text-[#090b10] text-xs font-bold">
                          <Play size={13} className="fill-current" />
                          <span>Resume Movie</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/[0.08] border border-white/[0.1] text-bone text-xs font-medium">
                          <Plus size={13} />
                          <span>Watchlist</span>
                        </span>
                      </div>

                      {/* Playback Progress Indicator */}
                      <div className="pt-2 space-y-1.5">
                        <div className="flex items-center justify-between text-[10px] text-bone/50 tabular-nums">
                          <span>1h 41m watched</span>
                          <span>2 min left</span>
                        </div>
                        <div className="h-1 w-full rounded-full bg-white/10 overflow-hidden">
                          <div className="h-full w-[96%] rounded-full bg-[#00A8E1]" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* ACTUAL REC'D CLUB COMPANION EXTENSION POPUP UI (380px width) */}
                <div className="w-full sm:w-[380px] shrink-0 self-center lg:self-start relative z-20">
                  <AnimatePresence mode="wait">
                    {frame === 0 ? (
                      <motion.div
                        key="popup-hint"
                        initial={prefersReduced ? false : { opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="rounded-xl border border-dashed border-white/[0.14] bg-[#101012]/75 backdrop-blur-sm p-6 text-center"
                      >
                        <p className="text-xs font-medium text-bone/75">
                          Credits rolling? Click the Rec&apos;d Club icon in your Chrome toolbar to open Companion right here.
                        </p>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="popup-open"
                        initial={prefersReduced ? false : { opacity: 0, y: -8, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.97 }}
                        transition={{ duration: 0.32, ease: EASE_EDITORIAL }}
                        style={{ transformOrigin: 'top right' }}
                        className="rounded-2xl bg-[#0C0C0D] border border-white/[0.14] shadow-[0_28px_70px_rgba(0,0,0,0.92)] overflow-hidden text-bone"
                      >
                        {/* ACTUAL Extension Header */}
                        <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.08] bg-[#0C0C0D]/90 select-none">
                          <div className="flex items-center gap-2">
                            <img
                              src="/images/extension-icon.png"
                              alt="Rec'd Club"
                              className="w-5 h-5 rounded-md shadow-sm"
                            />
                            <span className="font-editorial text-lg font-bold tracking-tight text-bone leading-none flex items-center gap-[0.2em]">
                              <span>Rec<span className="text-cinema-red">&apos;</span>d</span>
                              <span>Club</span>
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="p-1.5 rounded-full text-muted">
                              <RefreshCw size={13} />
                            </span>
                            <div className="flex items-center gap-1.5 pl-2 pr-1.5 py-1 rounded-full bg-[#141416] border border-white/[0.08]">
                              <div className="w-5 h-5 rounded-full bg-[#2A2927] flex items-center justify-center text-[10px] font-bold text-bone shrink-0">
                                A
                              </div>
                              <span className="text-xs font-semibold text-bone">Aniket</span>
                              <span className="text-[9px] font-black px-1.5 py-0.5 rounded-full bg-cinema-red/15 text-cinema-red border border-cinema-red/30 tracking-wider tabular-nums">
                                86
                              </span>
                              <ChevronDown size={11} className="text-muted" />
                            </div>
                          </div>
                        </div>

                        {/* ACTUAL Extension Body Screens */}
                        <AnimatePresence mode="wait">
                          {frame === 1 && (
                            <motion.div
                              key="ext-detected-hero"
                              initial={prefersReduced ? false : { opacity: 0, y: 6 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -4 }}
                              transition={{ duration: 0.24, ease: EASE_UI }}
                              className="flex flex-col justify-between p-4 min-h-[420px]"
                            >
                              <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                  <span className="text-[10px] font-black tracking-widest uppercase text-cinema-red">
                                    Rec&apos;d Club found your watch
                                  </span>
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#141416] border border-white/[0.08] text-muted">
                                    Prime Video
                                  </span>
                                </div>

                                <div className="p-3 rounded-2xl bg-gradient-to-b from-[#1C1B1E] to-[#0C0C0D] flex items-center gap-3.5 border border-white/[0.08] shadow-lg">
                                  <img
                                    src={LANDING_MEDIA.perks.poster}
                                    alt="The Perks of Being a Wallflower"
                                    className="w-[58px] h-[82px] rounded-[10px] object-cover border border-white/[0.16] shrink-0 shadow-md"
                                    loading="lazy"
                                  />
                                  <div className="flex-1 min-w-0">
                                    <h4 className="font-editorial text-base font-bold text-bone leading-tight mb-1 truncate">
                                      {LANDING_MEDIA.perks.title}
                                    </h4>
                                    <p className="text-xs text-muted mb-1">2012 · Movie</p>
                                    <p className="text-[11px] text-muted/70 truncate mb-1.5">
                                      Drama, Romance
                                    </p>
                                    <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#141416] border border-white/[0.08]">
                                      <Star size={11} className="fill-cinema-red text-cinema-red" />
                                      <span className="text-xs font-bold text-bone tabular-nums">8.0</span>
                                      <span className="text-[9px] font-bold text-muted">TMDB</span>
                                    </div>
                                  </div>
                                </div>
                              </div>

                              <div className="flex flex-col gap-3 my-auto py-4">
                                <button
                                  type="button"
                                  onClick={() => handleSelectFrame(2)}
                                  className="w-full py-3.5 px-4 rounded-xl bg-cinema-red hover:bg-[#d92b2b] text-bone text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2.5 shadow-lg shadow-cinema-red/20 transition-colors cursor-pointer"
                                >
                                  <Bookmark size={15} />
                                  <span>Log this Watch</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleSelectFrame(2)}
                                  className="w-full py-3.5 px-4 rounded-xl bg-[#141416] hover:bg-[#1E1D20] border border-white/[0.10] text-bone text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
                                >
                                  <Send size={14} className="text-muted" />
                                  <span>Recommend this</span>
                                </button>
                              </div>

                              <div className="pt-3 text-center border-t border-white/[0.06]">
                                <span className="inline-flex items-center gap-1.5 text-xs text-muted">
                                  <Search size={12} />
                                  <span>Not the right title? Search manually</span>
                                </span>
                              </div>
                            </motion.div>
                          )}

                          {frame === 2 && (
                            <motion.div
                              key="ext-quick-log"
                              initial={prefersReduced ? false : { opacity: 0, y: 6 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -4 }}
                              transition={{ duration: 0.24, ease: EASE_UI }}
                              className="p-4 space-y-3.5"
                            >
                              <div className="flex items-center justify-between">
                                <button
                                  type="button"
                                  onClick={() => handleSelectFrame(1)}
                                  className="flex items-center gap-1 text-xs font-semibold text-muted hover:text-bone cursor-pointer"
                                >
                                  <ArrowLeft size={13} />
                                  <span>Back</span>
                                </button>
                                <span className="font-editorial text-sm font-bold text-bone">
                                  Log to Journal
                                </span>
                                <div className="w-10" />
                              </div>

                              <div className="flex items-center gap-3 p-2.5 rounded-2xl bg-gradient-to-b from-[#1C1B1E] to-[#0C0C0D] border border-white/[0.08]">
                                <img
                                  src={LANDING_MEDIA.perks.poster}
                                  alt="The Perks of Being a Wallflower"
                                  className="w-10 h-14 rounded-lg object-cover border border-white/[0.1] shrink-0"
                                  loading="lazy"
                                />
                                <div className="min-w-0">
                                  <span className="text-[9px] font-black uppercase tracking-wider text-cinema-red block">
                                    Now Logging
                                  </span>
                                  <p className="font-editorial text-sm font-bold text-bone truncate">
                                    {LANDING_MEDIA.perks.title}
                                  </p>
                                  <p className="text-[11px] text-muted">2012 · Movie · Drama</p>
                                </div>
                              </div>

                              <div className="text-center py-2.5 px-3 rounded-2xl bg-[#141416]/80 border border-white/[0.08]">
                                <span className="block text-[10px] font-bold text-muted uppercase tracking-widest mb-1.5">
                                  How did it land?
                                </span>
                                <div className="flex justify-center items-center gap-2 py-0.5">
                                  {[1, 2, 3, 4, 5].map((star) => (
                                    <svg
                                      key={star}
                                      width="22"
                                      height="22"
                                      viewBox="0 0 24 24"
                                      fill="#EA3333"
                                      stroke="#EA3333"
                                      strokeWidth="1.5"
                                      style={{
                                        filter: 'drop-shadow(0 0 6px rgba(234, 51, 51, 0.55))',
                                      }}
                                      aria-hidden="true"
                                    >
                                      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                                    </svg>
                                  ))}
                                </div>
                                <div className="mt-1.5 flex items-center justify-center gap-1.5">
                                  <span className="font-editorial text-xs font-bold text-cinema-red tabular-nums">
                                    ★ 5.0
                                  </span>
                                  <span className="text-[10px] font-black uppercase tracking-widest text-muted">
                                    · MASTERPIECE
                                  </span>
                                </div>
                              </div>

                              <div>
                                <div className="flex items-center justify-between mb-1.5">
                                  <span className="text-[10px] font-bold text-muted uppercase tracking-widest">
                                    Stamp the Watch
                                  </span>
                                  <span className="text-[10px] text-muted/60 italic">optional</span>
                                </div>
                                <div className="flex flex-wrap gap-1.5">
                                  {REAL_LOG_STAMPS.map((s) => {
                                    const active = s === 'Certified Good Call';
                                    return (
                                      <span
                                        key={s}
                                        className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider border ${
                                          active
                                            ? 'bg-cinema-red/20 border-cinema-red text-bone'
                                            : 'bg-[#141416] border-white/[0.08] text-muted'
                                        }`}
                                      >
                                        {s}
                                      </span>
                                    );
                                  })}
                                </div>
                              </div>

                              <div className="grid grid-cols-2 gap-2.5">
                                <div>
                                  <span className="block text-[9px] font-bold text-muted uppercase tracking-wider mb-1">
                                    Watched Date
                                  </span>
                                  <div className="flex items-center gap-1.5 h-8 px-2.5 rounded-xl bg-[#141416] border border-white/[0.08] text-[11px] font-semibold text-bone tabular-nums">
                                    <Calendar size={12} className="text-muted shrink-0" />
                                    <span>12/11/2026</span>
                                  </div>
                                </div>
                                <div>
                                  <span className="block text-[9px] font-bold text-muted uppercase tracking-wider mb-1">
                                    Visibility
                                  </span>
                                  <div className="flex h-8 bg-[#141416] rounded-xl border border-white/[0.08] p-0.5 items-center">
                                    <span className="flex-1 h-full text-[10px] font-bold rounded-lg bg-[#1C1B1E] text-bone border border-white/[0.15] flex items-center justify-center gap-1">
                                      <Globe size={10} /> Public
                                    </span>
                                    <span className="flex-1 text-[10px] font-bold text-muted flex items-center justify-center gap-1">
                                      <Lock size={10} /> Private
                                    </span>
                                  </div>
                                </div>
                              </div>

                              <button
                                type="button"
                                onClick={() => handleSelectFrame(3)}
                                className="w-full py-3 px-4 rounded-xl bg-cinema-red hover:bg-[#d92b2b] text-bone text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg shadow-cinema-red/25 cursor-pointer"
                              >
                                <Sparkles size={14} />
                                <span>Stamp to Journal</span>
                              </button>
                            </motion.div>
                          )}

                          {frame === 3 && (
                            <motion.div
                              key="ext-success"
                              initial={prefersReduced ? false : { opacity: 0, scale: 0.96 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0 }}
                              transition={{ duration: 0.28, ease: EASE_UI }}
                              className="flex flex-col items-center justify-between min-h-[420px] p-6 text-center"
                            >
                              <div className="pt-6 flex flex-col items-center">
                                <div className="w-16 h-16 rounded-full bg-cinema-red/15 border border-cinema-red/40 flex items-center justify-center mb-5 shadow-[0_0_30px_rgba(234,51,51,0.25)]">
                                  <Check size={28} className="text-cinema-red" strokeWidth={2.5} />
                                </div>
                                <h4 className="font-editorial text-2xl font-bold text-bone mb-2 leading-tight">
                                  Another watch,
                                  <br />
                                  another verdict.
                                </h4>
                                <p className="text-xs text-muted max-w-[260px] leading-relaxed">
                                  <span className="text-bone font-semibold">
                                    {LANDING_MEDIA.perks.title}
                                  </span>{' '}
                                  has been stamped into your personal Verdict Journal.
                                </p>
                              </div>

                              <div className="w-full flex flex-col gap-2.5 pt-4">
                                <button
                                  type="button"
                                  onClick={() => handleSelectFrame(1)}
                                  className="w-full py-3 px-4 rounded-xl bg-cinema-red text-bone text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
                                >
                                  <Send size={13} />
                                  <span>Recommend to Crew</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleSelectFrame(1)}
                                  className="w-full py-3 px-4 rounded-xl bg-[#141416] border border-white/[0.10] text-bone text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
                                >
                                  <ExternalLink size={13} className="text-muted" />
                                  <span>View on Rec&apos;d Club</span>
                                </button>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>

            <p className="mt-7 text-center text-sm font-medium text-bone/70">
              The page you&apos;re on. The movie you love. One click away.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
