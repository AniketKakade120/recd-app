import { ProviderAdapter, DetectedPageInfo } from '../types';
import { cleanMediaTitle, extractYearFromText } from '../cleaner';

export const netflixAdapter: ProviderAdapter = {
  name: 'Netflix',
  matches(url: URL): boolean {
    return url.hostname.includes('netflix.com');
  },
  detect(): DetectedPageInfo | null {
    // 1. Playback screen player HUD title
    const playerTitleEl =
      document.querySelector('[data-uia="video-title"]') ||
      document.querySelector('.ellipsize-text h4') ||
      document.querySelector('.video-title h4') ||
      document.querySelector('.previewModal--player-titleTreatment-wrapper img');

    let titleText: string | undefined;

    if (playerTitleEl) {
      titleText = (playerTitleEl as HTMLImageElement).alt || playerTitleEl.textContent?.trim();
    }

    // 2. Browse / Detail modal title
    if (!titleText) {
      const modalTitleEl =
        document.querySelector('.title-title') ||
        document.querySelector('.previewModal--player-titleTreatment-wrapper') ||
        document.querySelector('.jawBone .title');
      if (modalTitleEl) {
        titleText = modalTitleEl.textContent?.trim();
      }
    }

    // 3. OpenGraph / Document title fallback: e.g. "Watch Stranger Things | Netflix"
    if (!titleText) {
      const ogTitle = document.querySelector('meta[property="og:title"]')?.getAttribute('content');
      titleText = ogTitle || document.title;
    }

    if (!titleText) return null;

    const cleanedTitle = cleanMediaTitle(titleText);
    if (!cleanedTitle) return null;

    const yearEl = document.querySelector('.year') || document.querySelector('[data-uia="item-year"]');
    const year = yearEl?.textContent ? extractYearFromText(yearEl.textContent) : extractYearFromText(document.title);

    return {
      rawTitle: cleanedTitle,
      year,
      provider: 'Netflix',
      canonicalUrl: window.location.href,
    };
  },
};
