import { ProviderAdapter, DetectedPageInfo } from '../types';
import { cleanMediaTitle, extractYearFromText } from '../cleaner';

export const maxAdapter: ProviderAdapter = {
  name: 'Max',
  matches(url: URL): boolean {
    return url.hostname.includes('max.com') || url.hostname.includes('hbomax.com');
  },
  detect(): DetectedPageInfo | null {
    const titleEl =
      document.querySelector('h1[data-testid="page_header_title"]') ||
      document.querySelector('.page-header h1') ||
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
    const isTV = window.location.pathname.includes('/show/') || window.location.pathname.includes('/series/');

    return {
      rawTitle: cleaned,
      year,
      mediaType: isTV ? 'tv' : 'movie',
      provider: 'Max',
      canonicalUrl: window.location.href,
    };
  },
};
