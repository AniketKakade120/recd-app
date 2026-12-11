import { ProviderAdapter, DetectedPageInfo } from '../types';
import { cleanMediaTitle, extractYearFromText } from '../cleaner';

export const primeAdapter: ProviderAdapter = {
  name: 'Prime Video',
  matches(url: URL): boolean {
    const host = url.hostname.toLowerCase();
    const path = url.pathname.toLowerCase();
    return (
      host.includes('primevideo.com') ||
      (host.includes('amazon.') && (path.includes('/video/') || path.includes('/gp/video/') || path.includes('/detail/')))
    );
  },
  detect(): DetectedPageInfo | null {
    // 1. Prime Video detail title DOM elements & watch player title
    const titleEl =
      document.querySelector('[data-automation-id="title"]') ||
      document.querySelector('h1[data-automation-id="title"]') ||
      document.querySelector('h1._36qUej') ||
      document.querySelector('.atvwebplayersdk-title-text') ||
      document.querySelector('[data-automation-id="playback-title"]') ||
      document.querySelector('.dv-node-dp-title') ||
      document.querySelector('h1.dv-node-dp-title') ||
      document.querySelector('[data-testid="title"]') ||
      document.querySelector('h1');

    let titleText = titleEl?.textContent?.trim();

    // 2. OpenGraph / meta title fallback
    if (!titleText) {
      const ogTitle =
        document.querySelector('meta[property="og:title"]')?.getAttribute('content') ||
        document.querySelector('meta[name="title"]')?.getAttribute('content');
      if (ogTitle) {
        titleText = ogTitle;
      }
    }

    // 3. Document title fallback: e.g. "Prime Video: Project Hail Mary"
    if (!titleText) {
      titleText = document.title;
    }

    if (!titleText) return null;

    // Apply universal sanitizer (strips "Prime Video:", "Amazon.com:", trailing suffixes, etc.)
    const cleanedTitle = cleanMediaTitle(titleText);
    if (!cleanedTitle) return null;

    // Detect year
    let year: number | undefined;
    const yearEl =
      document.querySelector('[data-automation-id="release-year-badge"]') ||
      document.querySelector('[data-testid="release-year-badge"]') ||
      document.querySelector('span[data-automation-id="release-year"]');

    if (yearEl?.textContent) {
      year = extractYearFromText(yearEl.textContent);
    }
    if (!year) {
      year = extractYearFromText(document.title) || extractYearFromText(document.body.innerText.slice(0, 1500));
    }

    return {
      rawTitle: cleanedTitle,
      year,
      provider: 'Prime Video',
      canonicalUrl: window.location.href,
    };
  },
};
