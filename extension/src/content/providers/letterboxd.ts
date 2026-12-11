import { ProviderAdapter, DetectedPageInfo } from '../types';

export const letterboxdAdapter: ProviderAdapter = {
  name: 'Letterboxd',
  matches(url: URL): boolean {
    return url.hostname.includes('letterboxd.com') && url.pathname.includes('/film/');
  },
  detect(): DetectedPageInfo | null {
    const titleEl = document.querySelector('h1.film-title') || document.querySelector('.headline-1');
    let titleText = titleEl?.textContent?.trim();

    if (!titleText) {
      const ogTitle = document.querySelector('meta[property="og:title"]')?.getAttribute('content');
      if (ogTitle) {
        titleText = ogTitle.replace(/\s*\(\d{4}\).*$/, '').trim();
      }
    }

    if (!titleText) return null;

    let year: number | undefined;
    const yearEl = document.querySelector('.releaseyear a') || document.querySelector('.releaseyear');
    if (yearEl?.textContent) {
      const m = yearEl.textContent.match(/\b(19\d\d|20\d\d)\b/);
      if (m) year = parseInt(m[1], 10);
    }

    return {
      rawTitle: titleText,
      year,
      mediaType: 'movie',
      provider: 'Letterboxd',
      canonicalUrl: window.location.href,
    };
  },
};
