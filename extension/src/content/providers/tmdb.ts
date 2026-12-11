import { ProviderAdapter, DetectedPageInfo } from '../types';

export const tmdbAdapter: ProviderAdapter = {
  name: 'TMDB',
  matches(url: URL): boolean {
    return url.hostname.includes('themoviedb.org') && (url.pathname.includes('/movie/') || url.pathname.includes('/tv/'));
  },
  detect(): DetectedPageInfo | null {
    const isTV = window.location.pathname.includes('/tv/');
    const titleEl = document.querySelector('div.title h2 a') || document.querySelector('h2 a');
    let titleText = titleEl?.textContent?.trim();

    if (!titleText) {
      const ogTitle = document.querySelector('meta[property="og:title"]')?.getAttribute('content');
      if (ogTitle) {
        titleText = ogTitle.replace(/\s*\(\d{4}\).*$/, '').trim();
      }
    }

    if (!titleText) return null;

    let year: number | undefined;
    const yearEl = document.querySelector('span.tag.release_date') || document.querySelector('.release_date');
    if (yearEl?.textContent) {
      const m = yearEl.textContent.match(/\b(19\d\d|20\d\d)\b/);
      if (m) year = parseInt(m[1], 10);
    }

    return {
      rawTitle: titleText,
      year,
      mediaType: isTV ? 'tv' : 'movie',
      provider: 'TMDB',
      canonicalUrl: window.location.href,
    };
  },
};
