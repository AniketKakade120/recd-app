import { ProviderAdapter, DetectedPageInfo } from '../types';
import { cleanMediaTitle, extractYearFromText } from '../cleaner';

export const sonyLivAdapter: ProviderAdapter = {
  name: 'Sony LIV',
  matches(url: URL): boolean {
    return url.hostname.includes('sonyliv.com');
  },
  detect(): DetectedPageInfo | null {
    const titleEl =
      document.querySelector('h1.detail-title') ||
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
    const isTV = window.location.pathname.includes('/shows/') || window.location.pathname.includes('/episodes/');

    return {
      rawTitle: cleaned,
      year,
      mediaType: isTV ? 'tv' : 'movie',
      provider: 'Sony LIV',
      canonicalUrl: window.location.href,
    };
  },
};
