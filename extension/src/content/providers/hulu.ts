import { ProviderAdapter, DetectedPageInfo } from '../types';
import { cleanMediaTitle, extractYearFromText } from '../cleaner';

export const huluAdapter: ProviderAdapter = {
  name: 'Hulu',
  matches(url: URL): boolean {
    return url.hostname.includes('hulu.com');
  },
  detect(): DetectedPageInfo | null {
    const titleEl =
      document.querySelector('h1.DetailEntityHeadline') ||
      document.querySelector('.headline-title') ||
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
    const isTV = window.location.pathname.includes('/series/');

    return {
      rawTitle: cleaned,
      year,
      mediaType: isTV ? 'tv' : 'movie',
      provider: 'Hulu',
      canonicalUrl: window.location.href,
    };
  },
};
