import { ProviderAdapter, DetectedPageInfo } from '../types';
import { cleanMediaTitle, extractYearFromText } from '../cleaner';

export const appleTvAdapter: ProviderAdapter = {
  name: 'Apple TV+',
  matches(url: URL): boolean {
    return url.hostname.includes('tv.apple.com');
  },
  detect(): DetectedPageInfo | null {
    // 1. Detail page title
    const titleEl =
      document.querySelector('h1.product-header__title') ||
      document.querySelector('h1.editorial-header__title') ||
      document.querySelector('.product-header h1') ||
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
    const isTV = window.location.pathname.includes('/show/') || window.location.pathname.includes('/episode/');

    return {
      rawTitle: cleaned,
      year,
      mediaType: isTV ? 'tv' : 'movie',
      provider: 'Apple TV+',
      canonicalUrl: window.location.href,
    };
  },
};
