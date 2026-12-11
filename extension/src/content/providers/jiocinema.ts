import { ProviderAdapter, DetectedPageInfo } from '../types';
import { cleanMediaTitle, extractYearFromText } from '../cleaner';

export const jioCinemaAdapter: ProviderAdapter = {
  name: 'JioCinema',
  matches(url: URL): boolean {
    return url.hostname.includes('jiocinema.com');
  },
  detect(): DetectedPageInfo | null {
    // 1. Detail page / Player title
    const titleEl =
      document.querySelector('h1.mui-style-title') ||
      document.querySelector('[data-testid="content-title"]') ||
      document.querySelector('h1');

    let titleText = titleEl?.textContent?.trim();

    if (!titleText) {
      const ogTitle = document.querySelector('meta[property="og:title"]')?.getAttribute('content');
      titleText = ogTitle || document.title;
    }

    if (!titleText) return null;

    const cleaned = cleanMediaTitle(titleText);
    if (!cleaned) return null;

    const year = extractYearFromText(document.title) || extractYearFromText(document.body.innerText.slice(0, 1500));
    const isTV = window.location.pathname.includes('/tv-shows/') || window.location.pathname.includes('/episodes/');

    return {
      rawTitle: cleaned,
      year,
      mediaType: isTV ? 'tv' : 'movie',
      provider: 'JioCinema',
      canonicalUrl: window.location.href,
    };
  },
};
