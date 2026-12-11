'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion, useInView, AnimatePresence } from 'framer-motion';
import Logo from '@/components/Logo';
import { useApp } from '@/lib/context';
import MovieCard from '@/components/MovieCard';
import UserAvatar from '@/components/UserAvatar';
import type { Title } from '@/lib/types';
import EmotionalSection from '@/components/landing/EmotionalSection';
import HeroSection from '@/components/landing/HeroSection';
import JournalShowcaseSection from '@/components/landing/JournalShowcaseSection';
import ChromeExtensionSection from '@/components/landing/ChromeExtensionSection';
import { Star, Share2, Play, ShieldCheck, Menu, X } from 'lucide-react';

// --- MOCK DATA (from original live landing page) ---
const MOCK_TITLES: Record<string, Title> = {
  perks: {
    id: 'l-1', tmdbId: 84892, title: 'The Perks of Being a Wallflower', type: 'movie' as const,
    posterUrl: 'https://media.themoviedb.org/t/p/w500/aKCvdFFF5n80P2VdS7d8YBwbCjh.jpg',
    posterGradient: 2, releaseYear: 2012, format: 'Movie',
    genres: ['Drama', 'Romance'], overview: 'A shy freshman is taken under the wings of two senior students.', externalRating: 8.0, cast: [], directorOrCreatorProfile: { id: '', name: 'Stephen Chbosky', role: 'Director' }
  },
  dark: {
    id: 'l-dark', tmdbId: 70523, title: 'Dark', type: 'series' as const,
    posterUrl: 'https://image.tmdb.org/t/p/w1280/eSVvx8xys2NuFhl8fevXt41wX7v.jpg',
    posterGradient: 3, releaseYear: 2017, format: 'Series',
    genres: ['Sci-Fi', 'Mystery'], overview: 'A family saga with a supernatural twist.', externalRating: 8.8, cast: [], directorOrCreatorProfile: { id: '', name: 'Baran bo Odar', role: 'Creator' }
  },
  tamasha: {
    id: 'l-tamasha', tmdbId: 344331, title: 'Tamasha', type: 'movie' as const,
    posterUrl: '/tamasha.jpg',
    posterGradient: 2, releaseYear: 2015, format: 'Movie',
    genres: ['Drama', 'Romance'], overview: 'A journey of self-discovery.', externalRating: 7.3, cast: [], directorOrCreatorProfile: { id: '', name: 'Imtiaz Ali', role: 'Director' }
  },
  severance: {
    id: 'l-2', tmdbId: 114682, title: 'Severance', type: 'series' as const,
    posterUrl: 'https://image.tmdb.org/t/p/w500/u3Ccb87Yp6pXU6SNo62z99v9972.jpg',
    posterGradient: 6, releaseYear: 2022, format: 'Series',
    genres: ['Sci-Fi', 'Drama'], overview: 'A mystery at the workplace.', externalRating: 8.7, cast: [], directorOrCreatorProfile: { id: '', name: 'Dan Erickson', role: 'Creator' }
  },
  pastLives: {
    id: 'l-3', tmdbId: 666277, title: 'Past Lives', type: 'movie' as const,
    posterUrl: 'https://image.tmdb.org/t/p/w500/k3waqVXSnvCZWfJYNtdamTgTtTA.jpg',
    posterGradient: 8, releaseYear: 2023, format: 'Movie',
    genres: ['Drama', 'Romance'], overview: 'Nora and Hae Sung, two deeply connected childhood friends.', externalRating: 7.9, cast: [], directorOrCreatorProfile: { id: '', name: 'Celine Song', role: 'Director' }
  },
  eeao: {
    id: 'l-4', tmdbId: 601796, title: 'Everything Everywhere All at Once', type: 'movie' as const,
    posterUrl: 'https://image.tmdb.org/t/p/w500/w3LxiVYdWWRvEVdn5RYq6jIqkb1.jpg',
    posterGradient: 2, releaseYear: 2022, format: 'Movie',
    genres: ['Action', 'Adventure', 'Sci-Fi'], overview: 'An aging Chinese immigrant is swept up in an insane adventure.', externalRating: 7.8, cast: [], directorOrCreatorProfile: { id: '', name: 'Daniels', role: 'Director' }
  },
  spiderman: {
    id: 'l-5', tmdbId: 569094, title: 'Spider-Man: Across the Spider-Verse', type: 'movie' as const,
    posterUrl: 'https://image.tmdb.org/t/p/w500/8Vt6mWEReuy4Of61Lnj5Xj704m8.jpg',
    posterGradient: 1, releaseYear: 2023, format: 'Movie',
    genres: ['Animation', 'Action', 'Adventure'], overview: 'Miles Morales catapults across the Multiverse.', externalRating: 8.7, cast: [], directorOrCreatorProfile: { id: '', name: 'Joaquim Dos Santos', role: 'Director' }
  }
};

// --- AUDIO UTILITY ---
const playStampSound = () => {
  try {
    const audio = new Audio('/stamp.mp3');
    audio.volume = 0.4;
    audio.play().catch(() => {});
  } catch (e) {}
};

export default function LandingPage() {
  const { isAuthenticated, loading } = useApp();
  const router = useRouter();
  const [panelsTriggered, setPanelsTriggered] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const panelsRef = useRef<HTMLElement>(null);
  const isPanelsInView = useInView(panelsRef, { margin: '-40% 0px -40% 0px' });

  useEffect(() => {
    setPanelsTriggered(isPanelsInView);
  }, [isPanelsInView]);

  const matchRef = useRef<HTMLElement>(null);
  const isMatchInView = useInView(matchRef, { margin: '-30% 0px -30% 0px' });

  const scoreRef = useRef<HTMLElement>(null);
  const isScoreInView = useInView(scoreRef, { margin: '-30% 0px -30% 0px' });

  const handleGetStarted = () => {
    if (loading) return;
    playStampSound();
    router.push(isAuthenticated ? '/home' : '/login');
  };

  const handleStartJournal = () => {
    if (loading) return;
    playStampSound();
    router.push(isAuthenticated ? '/journal' : '/login');
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="bg-ink text-bone font-sans selection:bg-cinema-red selection:text-bone relative overflow-x-clip">

      {/* Global Background Motion (Original Live Design) */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-black">
        <div
          aria-hidden="true"
          className="landing-grain absolute inset-0 opacity-[0.03] mix-blend-overlay z-10"
        />
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{ duration: 10, ease: 'easeInOut', repeat: Infinity }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80vw] h-[80vw] max-w-[1200px] max-h-[1200px] bg-cinema-red/20 rounded-full blur-[200px]"
        />
        <motion.div
          animate={{
            rotate: [0, 360],
            scale: [1, 1.3, 1],
          }}
          transition={{ duration: 20, ease: 'linear', repeat: Infinity }}
          className="absolute -top-[20%] -right-[10%] w-[70vw] h-[70vw] max-w-[900px] max-h-[900px] bg-gradient-to-br from-cinema-red/30 to-black rounded-full blur-[150px]"
        />
        <motion.div
          animate={{
            rotate: [360, 0],
            x: ['0%', '-10%', '0%'],
          }}
          transition={{ duration: 25, ease: 'linear', repeat: Infinity }}
          className="absolute -bottom-[20%] -left-[10%] w-[80vw] h-[80vw] max-w-[1000px] max-h-[1000px] bg-black/80 rounded-full blur-[100px] z-0"
        />
      </div>

      {/* Responsive App-Style Top Nav */}
      <nav className="fixed top-0 inset-x-0 z-40 bg-ink/85 backdrop-blur-xl border-b border-white/[0.06] safe-area-top">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 md:h-20 flex items-center justify-between gap-3">
          <Logo variant="horizontal" size="sm" />

          <div className="hidden md:flex items-center gap-8">
            {[
              { label: 'How it works', id: 'how-it-works' },
              { label: 'Journal', id: 'journal' },
              { label: 'Taste Score', id: 'taste-score' },
              { label: 'Crews', id: 'crews' },
              { label: 'Extension', id: 'extension' },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => scrollToSection(item.id)}
                className="text-xs font-bold uppercase tracking-widest text-muted hover:text-bone transition-colors cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              onMouseEnter={playStampSound}
              onClick={handleGetStarted}
              className="min-h-[40px] px-4 sm:px-6 py-2 bg-cinema-red text-bone text-xs font-bold uppercase tracking-widest rounded-lg hover:bg-cinema-red/90 transition-all btn-press shadow-[0_0_20px_rgba(234,51,51,0.2)] cursor-pointer"
            >
              Get Started
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden w-11 h-11 rounded-lg flex items-center justify-center text-bone/80 hover:text-bone hover:bg-white/[0.06] transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Clean Mobile App Menu Sheet */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
              className="md:hidden bg-[#0c0c0e]/95 backdrop-blur-2xl border-b border-white/[0.08] px-4 pb-4 pt-2"
            >
              <div className="flex flex-col gap-1">
                {[
                  { label: 'How it works', id: 'how-it-works' },
                  { label: 'Verdict Journal', id: 'journal' },
                  { label: 'Taste Score', id: 'taste-score' },
                  { label: 'Crews', id: 'crews' },
                  { label: 'Chrome Extension', id: 'extension' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      scrollToSection(item.id);
                    }}
                    className="w-full min-h-[44px] px-3 text-left text-sm font-medium text-bone/85 hover:text-bone hover:bg-white/[0.05] rounded-xl transition-colors cursor-pointer"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      <div className="relative z-10">
        {/* 1. NEW HERO SECTION */}
        <HeroSection
          onGetStarted={handleGetStarted}
          onSeeHowItWorks={() => scrollToSection('how-it-works')}
        />

        {/* 2. OLD LIVE: PROBLEM (mobile-first app card on <lg, original floating bubbles on lg+) */}
        <section className="pt-16 pb-20 lg:pt-32 lg:pb-52 px-4 sm:px-6 relative">
          <div className="max-w-6xl mx-auto flex flex-col lg:flex-row items-center gap-10 lg:gap-20">
            <div className="w-full lg:w-1/2 space-y-4 sm:space-y-6 z-20 lg:pr-10">
              <h2 className="text-3xl sm:text-5xl md:text-6xl font-bold font-editorial leading-[1.1] text-balance">
                “Trust me, bro”<br />
                is not a recommendation<br />
                system.
              </h2>
            </div>

            {/* Mobile clean app layout (zero overflowing chat bubbles) */}
            <div className="w-full lg:hidden space-y-3">
              <div className="flex flex-wrap gap-2">
                {['Mind-bending time loops.', 'Best sci-fi since Interstellar.', 'Everything is connected.'].map((quote) => (
                  <span
                    key={quote}
                    className="px-3.5 py-2 rounded-xl bg-surface/90 border border-white/[0.09] text-xs font-medium text-bone/85"
                  >
                    &ldquo;{quote}&rdquo;
                  </span>
                ))}
              </div>
              <div className="max-w-[280px] mx-auto pt-2">
                <MovieCard title={MOCK_TITLES.dark} />
              </div>
            </div>

            {/* Desktop original layout */}
            <div className="hidden lg:flex lg:w-1/2 relative h-[500px] w-full items-center justify-center">
              <div className="absolute inset-0 z-30 opacity-90 scale-110 pointer-events-none">
                <ChatBubble delay={0} text="Mind-bending time loops." x={200} y={40} />
                <ChatBubble delay={0.2} text="The end is the beginning." x={250} y={140} />
                <ChatBubble delay={0.4} text="Best sci-fi since Interstellar." x={180} y={240} />
                <ChatBubble delay={0.6} text="Everything is connected." x={240} y={340} />
                <ChatBubble delay={0.8} text="Needs 100% of your attention." x={120} y={420} />
              </div>
              <div className="w-full max-w-[520px] z-20">
                <MovieCard title={MOCK_TITLES.dark} />
              </div>
            </div>
          </div>
        </section>

        {/* 3. OLD LIVE: HOW IT WORKS (horizontal snap-swipe deck on mobile, 4-col row on md+) */}
        <section id="how-it-works" className="pt-16 pb-16 md:pt-44 md:pb-24 px-4 sm:px-6 relative">
          <div className="max-w-6xl mx-auto">
            <div className="mb-10 md:mb-20 text-left md:text-center max-w-3xl md:mx-auto">
              <h2 className="text-3xl sm:text-5xl md:text-7xl font-bold font-editorial mb-3 md:mb-6 leading-[1.08]">Send the pick.<br />Wait for the stamp.</h2>
              <p className="text-base md:text-xl text-muted">A recommendation becomes a social moment.</p>
            </div>
            <div className="flex md:flex-row gap-3.5 md:gap-6 relative overflow-x-auto snap-x snap-mandatory -mx-4 px-4 pb-2 hide-scrollbar md:overflow-visible md:mx-0 md:px-0 md:pb-0">
              <div className="absolute top-1/2 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent hidden md:block" />
              {[
                { step: '01', title: 'Recommend', desc: 'Send a title with your reason.', icon: Share2, anim: { rotate: [-10, 10, -10] } },
                { step: '02', title: 'They Watch', desc: 'Added to their trusted watchlist.', icon: Play, anim: { scale: [1, 1.2, 1] } },
                { step: '03', title: 'The Verdict', desc: 'They rate it and stamp it.', icon: ShieldCheck, anim: { y: [-5, 5, -5] } },
                { step: '04', title: 'Score Updates', desc: 'Your reputation grows.', icon: Star, anim: { rotate: [0, 360] } },
              ].map((item, i) => (
                <div key={i} className="min-w-[235px] sm:min-w-[260px] md:min-w-0 flex-1 snap-start bg-surface border border-white/[0.07] p-5 md:p-8 rounded-2xl md:rounded-3xl relative z-10 group hover:border-cinema-red/30 transition-colors">
                  <div className="text-[10px] font-black uppercase tracking-[0.2em] text-cinema-red mb-5 md:mb-8 bg-cinema-red/10 w-fit px-3 py-1 rounded-lg">Step {item.step}</div>

                  <motion.div
                    animate={item.anim}
                    transition={{
                      duration: item.step === '04' ? 10 : 3,
                      repeat: Infinity,
                      ease: item.step === '04' ? 'linear' : 'easeInOut',
                    }}
                    className="relative w-fit mb-4 md:mb-6"
                  >
                    <div className="absolute inset-0 bg-cinema-red/30 blur-lg rounded-full scale-150 transition-transform group-hover:scale-110" />
                    <item.icon size={28} strokeWidth={1.5} className="relative z-10 text-cinema-red drop-shadow-[0_0_20px_rgba(234,51,51,0.8)] group-hover:scale-110 transition-transform" />
                  </motion.div>

                  <h3 className="text-lg md:text-xl font-bold text-bone mb-2 md:mb-3 font-editorial">{item.title}</h3>
                  <p className="text-xs md:text-sm text-muted leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 4. OLD LIVE: PANELS */}
        <section ref={panelsRef} className="py-16 md:py-24 px-4 sm:px-6 relative">
          <div className="max-w-[1440px] mx-auto text-center">
            <h2 className="text-3xl sm:text-5xl md:text-7xl font-bold font-editorial mb-10 md:mb-20 leading-[1.08]">Recommendations<br />with receipts.</h2>
            <div className="flex flex-col md:flex-row gap-5 md:gap-8 justify-center items-center opacity-90 md:scale-95">
              {/* Left Card: Recommender */}
              <div className="w-full max-w-[300px] h-[280px] md:h-[400px] bg-surface border border-white/10 rounded-[24px] md:rounded-[32px] p-6 md:p-8 shadow-2xl flex flex-col justify-end relative">
                <div className="h-10 bg-white/5 rounded-xl w-full mb-4" />
                <motion.div
                  animate={panelsTriggered ? { scale: [1, 0.9, 1.05, 1] } : { scale: 1 }}
                  transition={{ duration: 0.4 }}
                  className={`relative h-12 border rounded-xl w-full flex items-center justify-center transition-colors duration-500 ${panelsTriggered ? 'bg-cinema-red/30 border-cinema-red/50' : 'bg-cinema-red/10 border-cinema-red/20'}`}
                >
                  <span className="text-xs font-black uppercase tracking-widest text-cinema-red">
                    {panelsTriggered ? 'Sent!' : 'Send Rec'}
                  </span>
                  {panelsTriggered && [...Array(25)].map((_, i) => (
                    <motion.div
                      key={i}
                      initial={{ x: 0, y: 0, scale: 0.8, opacity: 1 }}
                      animate={{
                        x: ((i % 5) - 2) * 65,
                        y: -((i % 6) * 45 + 40),
                        scale: 0,
                        opacity: 0,
                        rotate: i * 36,
                      }}
                      transition={{ duration: 0.8, ease: 'easeOut' }}
                      className={`absolute top-1/2 left-1/2 w-2 h-2 rounded-sm pointer-events-none ${i % 2 === 0 ? 'bg-cinema-red' : 'bg-bone'}`}
                    />
                  ))}
                </motion.div>
              </div>

              {/* Right Card: Receiver */}
              <div className="w-full max-w-[300px] h-[280px] md:h-[400px] bg-surface border border-white/10 rounded-[24px] md:rounded-[32px] p-6 md:p-8 shadow-2xl relative z-10 flex flex-col items-center">
                <h4 className="text-sm font-bold text-bone mb-8 uppercase tracking-widest">Give Verdict</h4>
                <div className="flex gap-2 mb-auto">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <motion.div
                      key={star}
                      animate={{
                        scale: panelsTriggered && star <= 4 ? [1, 1.4, 1] : 1,
                        y: panelsTriggered && star <= 4 ? [0, -10, 0] : 0,
                      }}
                      transition={{ duration: 0.4, delay: panelsTriggered ? 0.3 + star * 0.1 : 0 }}
                    >
                      <Star
                        size={28}
                        className={`transition-colors duration-300 ${panelsTriggered && star <= 4 ? 'text-cinema-red fill-cinema-red' : 'text-white/10 fill-white/10'}`}
                      />
                    </motion.div>
                  ))}
                </div>
                <div className="w-full space-y-4">
                  <div className="h-12 bg-white/5 rounded-xl w-full" />
                  <div className="h-12 bg-white/5 rounded-xl w-full" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. OLD LIVE: EMOTIONAL SECTION */}
        <EmotionalSection />

        {/* 6. NEW: VERDICT JOURNAL ("Not every verdict needs a crew.") */}
        <JournalShowcaseSection onStartJournal={handleStartJournal} />

        {/* 7. OLD LIVE: TASTE MATCH (clean mobile-first stacking, zero side-star clipping) */}
        <section id="taste-match" ref={matchRef} className="py-16 md:py-24 px-4 sm:px-6 relative">
          <div className="max-w-6xl mx-auto text-center">
            <h2 className="text-3xl sm:text-5xl md:text-7xl font-bold font-editorial mb-4 md:mb-6 leading-[1.08]">A great movie can still be a bad rec.</h2>
            <p className="text-base md:text-lg text-muted max-w-2xl mx-auto mb-20 md:mb-32">Taste Match shows how likely a title is to land.</p>
            <div className="relative flex flex-col md:flex-row items-center justify-center gap-24 md:gap-40">
              {/* Left Card: High Match */}
              <motion.div
                animate={isMatchInView ? { y: 0, opacity: 1 } : { y: 50, opacity: 0 }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
                className="relative w-[260px] sm:w-[300px]"
              >
                <div className="absolute -top-16 md:-top-20 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2.5 md:gap-3 z-30">
                  <motion.div animate={isMatchInView ? { scale: [0, 1.2, 1] } : { scale: 0 }} transition={{ delay: 0.4 }}>
                    <UserAvatar name="Maya" size="lg" />
                  </motion.div>
                  <motion.div
                    animate={isMatchInView ? { y: [20, 0], opacity: [0, 1] } : { opacity: 0 }}
                    transition={{ delay: 0.6 }}
                    className="px-4 md:px-5 py-1.5 md:py-2 bg-cinema-red text-bone text-xs md:text-sm font-black uppercase tracking-widest rounded-xl shadow-[0_0_30px_rgba(234,51,51,0.5)] border border-white/20 whitespace-nowrap"
                  >
                    92% Match
                  </motion.div>
                </div>

                <div className="hidden md:flex absolute -left-16 top-1/4 flex-col gap-3 z-30">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <motion.div
                      key={star}
                      initial={{ scale: 0, x: -20 }}
                      animate={isMatchInView ? { scale: 1, x: 0 } : { scale: 0, x: -20 }}
                      transition={{ delay: 0.8 + star * 0.1, type: 'spring', stiffness: 300, damping: 15 }}
                    >
                      <Star size={32} className="text-cinema-red fill-cinema-red drop-shadow-[0_0_15px_rgba(234,51,51,0.8)]" />
                    </motion.div>
                  ))}
                </div>

                <div className="pointer-events-none mt-4 relative z-20">
                  <MovieCard title={MOCK_TITLES.tamasha} stamp="Good Call" />
                </div>
              </motion.div>

              {/* Right Card: Low Match */}
              <motion.div
                animate={isMatchInView ? { y: 0, opacity: 1 } : { y: 50, opacity: 0 }}
                transition={{ duration: 0.8, delay: 0.2, ease: 'easeOut' }}
                className="relative w-[260px] sm:w-[300px] grayscale opacity-60 hover:grayscale-0 hover:opacity-100 transition-all duration-500"
              >
                <div className="absolute -top-16 md:-top-20 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2.5 md:gap-3 z-30">
                  <motion.div animate={isMatchInView ? { scale: [0, 1.2, 1] } : { scale: 0 }} transition={{ delay: 0.6 }}>
                    <UserAvatar name="Josh" size="lg" />
                  </motion.div>
                  <motion.div
                    animate={isMatchInView ? { y: [20, 0], opacity: [0, 1] } : { opacity: 0 }}
                    transition={{ delay: 0.8 }}
                    className="px-4 md:px-5 py-1.5 md:py-2 bg-surface text-muted text-xs md:text-sm font-black uppercase tracking-widest rounded-xl shadow-xl border border-white/10 whitespace-nowrap"
                  >
                    48% Match
                  </motion.div>
                </div>

                <div className="hidden md:flex absolute -right-16 top-1/4 flex-col gap-3 z-30">
                  {[1, 2, 3].map((star) => (
                    <motion.div
                      key={star}
                      initial={{ scale: 0, x: 20 }}
                      animate={isMatchInView ? { scale: 1, x: 0 } : { scale: 0, x: 20 }}
                      transition={{ delay: 1.0 + star * 0.1, type: 'spring', stiffness: 300, damping: 15 }}
                    >
                      <Star size={32} className="text-muted fill-muted" />
                    </motion.div>
                  ))}
                </div>

                <div className="pointer-events-none mt-4 relative z-20">
                  <MovieCard title={MOCK_TITLES.tamasha} stamp="Not For Everyone" />
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* 8. OLD LIVE: TASTE SCORE (fluid viewBox SVG ring on mobile) */}
        <section ref={scoreRef} id="taste-score" className="py-16 md:py-24 px-4 sm:px-6 relative">
          <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center gap-10 md:gap-16">
            <div className="w-full md:w-1/2 space-y-4 md:space-y-6 text-center md:text-left">
              <h2 className="text-3xl sm:text-5xl md:text-7xl font-bold font-editorial leading-tight">Taste Score is built, not claimed.</h2>
              <p className="text-base md:text-lg text-muted leading-relaxed">Every verdict updates your reputation as a recommender.</p>
            </div>
            <div className="md:w-1/2 flex justify-center relative">
              <div className="w-60 h-60 sm:w-80 sm:h-80 rounded-full flex flex-col items-center justify-center bg-surface/50 shadow-[0_0_100px_rgba(234,51,51,0.1)] backdrop-blur-xl relative">
                <svg viewBox="0 0 320 320" className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none drop-shadow-[0_0_15px_rgba(234,51,51,0.5)]">
                  <circle cx="160" cy="160" r="150" stroke="rgba(255,255,255,0.05)" strokeWidth="6" fill="none" />
                  <motion.circle
                    cx="160" cy="160" r="150"
                    stroke="#ea3333"
                    strokeWidth="8"
                    fill="none"
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: isScoreInView ? 0.86 : 0 }}
                    transition={{ duration: 2, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
                  />
                </svg>

                <span className="text-7xl sm:text-[120px] font-editorial font-bold text-bone tracking-tighter leading-none z-10 tabular-nums">86</span>
                <span className="text-[11px] sm:text-xs font-black uppercase tracking-[0.28em] text-cinema-red mt-3 sm:mt-4 z-10">Great Taste</span>
              </div>
            </div>
          </div>
        </section>

        {/* 9. OLD LIVE: CREWS (horizontal snap-swipe deck on mobile, centered row on md+) */}
        <section id="crews" className="py-16 md:py-24 px-4 sm:px-6 relative">
          <div className="max-w-6xl mx-auto text-left md:text-center">
            <h2 className="text-3xl sm:text-5xl md:text-7xl font-bold font-editorial mb-4 md:mb-6 leading-[1.08]">Your group chat, but with better memory.</h2>
            <div className="flex md:flex-wrap md:justify-center gap-4 md:gap-6 mt-10 md:mt-20 overflow-x-auto snap-x snap-mandatory -mx-4 px-4 pb-2 hide-scrollbar md:overflow-visible md:mx-0 md:px-0 md:pb-0">
              {[
                { name: 'Film Chaos Club', count: 24, privacy: 'private', vibe: 'Movie chaos', description: 'We watch weird movies and debate them endlessly.', gradient: 3, avatarGradient: 5 },
                { name: 'Slow Burn Club', count: 12, privacy: 'public', vibe: 'Prestige drama', description: 'Only movies over 2.5 hours allowed.', gradient: 8, avatarGradient: 2 },
              ].map((crew) => (
                <div key={crew.name} className="w-[290px] sm:w-[340px] shrink-0 snap-center text-left group">
                  <div className="rounded-[32px] bg-surface/80 backdrop-blur-md border border-white/5 hover:border-white/20 h-[380px] flex flex-col relative overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-500 cursor-pointer">
                    <div className={`h-32 w-full relative poster-gradient-${crew.gradient}`}>
                      <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/20 to-transparent" />
                    </div>

                    <div className="px-6 pb-6 pt-0 flex flex-col flex-1 relative z-10 -mt-12">
                      <div className="flex items-end justify-between mb-4">
                        <div className={`w-20 h-20 rounded-[24px] shadow-2xl border-4 border-surface poster-gradient-${crew.avatarGradient} shrink-0`} />
                        <span className="text-[9px] font-black uppercase tracking-[0.2em] px-3 py-1.5 rounded-full border border-white/10 bg-ink text-muted/60">
                          {crew.privacy}
                        </span>
                      </div>

                      <h3 className="font-bold text-xl text-bone tracking-tight group-hover:text-cinema-red transition-colors duration-300">{crew.name}</h3>
                      <p className="text-[10px] text-cinema-red font-black tracking-[0.2em] uppercase mt-2">{crew.vibe}</p>

                      <p className="text-sm text-bone/60 mt-4 mb-5 line-clamp-2 leading-relaxed flex-1 italic">&ldquo;{crew.description}&rdquo;</p>

                      <div className="flex items-center justify-between mt-auto pt-5 border-t border-white/5">
                        <div className="flex items-center gap-3">
                          <div className="flex -space-x-2">
                            <UserAvatar name="A" size="sm" className="border-2 border-surface" />
                            <UserAvatar name="B" size="sm" className="border-2 border-surface" />
                            <UserAvatar name="C" size="sm" className="border-2 border-surface" />
                          </div>
                          <span className="text-[10px] font-bold text-muted uppercase tracking-widest">{crew.count} members</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 10. NEW: CHROME EXTENSION ("Found a movie? Don't search twice.") */}
        <ChromeExtensionSection />

        {/* 11. NEW FINAL CTA SECTION (from today's redesign) */}
        <section
          id="final-cta"
          className="relative py-20 sm:py-36 px-5 sm:px-8 bg-[#060607] border-t border-white/[0.06] overflow-hidden"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[540px] h-[380px] rounded-full blur-[130px]"
            style={{
              background:
                'radial-gradient(circle, rgba(234, 51, 51, 0.14) 0%, rgba(122, 26, 26, 0.04) 50%, transparent 72%)',
            }}
          />

          <div className="relative z-10 max-w-2xl mx-auto text-center flex flex-col items-center">
            <h2 className="font-editorial font-bold text-[clamp(2.4rem,5.4vw,4.4rem)] leading-[1.05] tracking-[-0.028em] text-bone text-balance">
              Good taste is meant to be{' '}
              <span className="italic text-cinema-red">shared.</span>
            </h2>

            <p className="mt-5 text-base sm:text-lg text-muted leading-relaxed max-w-lg text-pretty">
              Start with the last movie you watched, or send a pick to someone who needs to see it.
            </p>

            <div className="mt-9">
              <button
                type="button"
                onMouseEnter={playStampSound}
                onClick={handleGetStarted}
                className="min-h-[50px] px-9 py-3.5 rounded-lg bg-cinema-red text-bone text-sm font-semibold tracking-wide hover:bg-[#d92b2b] transition-colors duration-200 btn-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bone/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#060607] cursor-pointer"
              >
                Get Started
              </button>
            </div>

            <p className="mt-6 text-xs font-medium text-bone/55 tracking-wide">
              Send the pick. See how it lands.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}

function ChatBubble({ text, x, y }: { text: string; delay: number; x: number; y: number }) {
  return (
    <div
      className="absolute bg-surface/80 backdrop-blur-md border border-white/10 px-6 py-3 rounded-2xl text-sm font-medium text-bone shadow-xl whitespace-nowrap"
      style={{ marginLeft: x, marginTop: y }}
    >
      {text}
    </div>
  );
}
