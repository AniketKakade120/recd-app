import { ProviderAdapter, DetectedPageInfo } from '../types';

export const imdbAdapter: ProviderAdapter = {
  name: 'IMDb',
  matches(url: URL): boolean {
    return url.hostname.includes('imdb.com') && url.pathname.includes('/title/tt');
  },
  detect(): DetectedPageInfo | null {
    const titleEl = document.querySelector('[data-testid="hero__pageTitle"]');
    let titleText = titleEl?.textContent?.trim();

    if (!titleText) {
      const ogTitle = document.querySelector('meta[property="og:title"]')?.getAttribute('content');
      if (ogTitle) {
        titleText = ogTitle.replace(/\s*\([^)]*\)\s*-\s*IMDb.*$/i, '').trim();
      }
    }

    if (!titleText) return null;

    // Detect year
    let year: number | undefined;
    const yearEl = document.querySelector('[data-testid="hero-title-block__metadata"] a');
    if (yearEl?.textContent) {
      const m = yearEl.textContent.match(/\b(19\d\d|20\d\d)\b/);
      if (m) year = parseInt(m[1], 10);
    }

    // Media type hint
    const isTV = document.body.innerText.includes('TV Series') || document.body.innerText.includes('TV Mini Series');

    return {
      rawTitle: titleText,
      year,
      mediaType: isTV ? 'tv' : 'movie',
      provider: 'IMDb',
      canonicalUrl: window.location.href,
    };
  },
};
