import { ProviderAdapter, DetectedPageInfo } from '../types';
import { cleanMediaTitle, extractYearFromText } from '../cleaner';

export const zee5Adapter: ProviderAdapter = {
  name: 'ZEE5',
  matches(url: URL): boolean {
    return url.hostname.includes('zee5.com');
  },
  detect(): DetectedPageInfo | null {
    const titleEl =
      document.querySelector('h1.metaTitle') ||
      document.querySelector('h1.title') ||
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
    const isTV = window.location.pathname.includes('/tv-shows/') || window.location.pathname.includes('/web-series/');

    return {
      rawTitle: cleaned,
      year,
      mediaType: isTV ? 'tv' : 'movie',
      provider: 'ZEE5',
      canonicalUrl: window.location.href,
    };
  },
};
