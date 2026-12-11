import type { Variants } from 'framer-motion';

export const EASE_EDITORIAL = [0.16, 1, 0.3, 1] as const;
export const EASE_UI = [0.23, 1, 0.32, 1] as const;
export const EASE_MORPH = [0.77, 0, 0.175, 1] as const;

export const SPRING_REFINED = {
  type: 'spring' as const,
  duration: 0.45,
  bounce: 0,
};

export const VIEWPORT_ONCE = {
  once: true,
  amount: 0.18,
} as const;

export const CHROME_WEB_STORE_URL =
  'https://chromewebstore.google.com/detail/recd-club-companion/bhdnakdgdldjimlkplpjjhihbiobaoig';

export const fadeUpVariants: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.55,
      delay,
      ease: EASE_EDITORIAL,
    },
  }),
};

export const LANDING_MEDIA = {
  dark: {
    title: 'Dark',
    year: '2017',
    meta: 'Series · Sci-Fi · Mystery',
    poster: 'https://image.tmdb.org/t/p/w500/apbrbWs8M9lyOpJYU5WXrpFbk1Z.jpg',
    fallbackPoster: '/app_mockup.png',
  },
  severance: {
    title: 'Severance',
    year: '2022',
    meta: 'Series · Sci-Fi · Drama',
    poster: 'https://image.tmdb.org/t/p/w500/pPHpeI2X1qEd1CS1SeyrdhZ4qnT.jpg',
  },
  pastLives: {
    title: 'Past Lives',
    year: '2023',
    meta: 'Movie · Drama · Romance',
    poster: 'https://image.tmdb.org/t/p/w500/k3waqVXSnvCZWfJYNtdamTgTtTA.jpg',
  },
  tamasha: {
    title: 'Tamasha',
    year: '2015',
    meta: 'Movie · Drama · Romance',
    poster: '/tamasha.jpg',
  },
  perks: {
    title: 'The Perks of Being a Wallflower',
    year: '2012',
    meta: 'Movie · Drama',
    poster: 'https://image.tmdb.org/t/p/w500/aKCvdFFF5n80P2VdS7d8YBwbCjh.jpg',
  },
  eeao: {
    title: 'Everything Everywhere All at Once',
    year: '2022',
    meta: 'Movie · Sci-Fi · Adventure',
    poster: 'https://image.tmdb.org/t/p/w500/w3LxiVYdWWRvEVdn5RYq6jIqkb1.jpg',
  },
} as const;

