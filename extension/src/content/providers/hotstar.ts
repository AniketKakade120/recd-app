import { ProviderAdapter, DetectedPageInfo } from '../types';
import { cleanMediaTitle, extractYearFromText } from '../cleaner';

export const hotstarAdapter: ProviderAdapter = {
  name: 'JioHotstar',
  matches(url: URL): boolean {
    return url.hostname.includes('hotstar.com');
  },
  detect(): DetectedPageInfo | null {
    // 1. Detail page header or player overlay title
    const titleEl =
      document.querySelector('h1[data-testid="content-title"]') ||
      document.querySelector('h1.title') ||
      document.querySelector('[data-testid="player-title"]') ||
      document.querySelector('.sh__title');

    let titleText = titleEl?.textContent?.trim();

    // 2. URL slug fallback: e.g. /in/movies/phir-hera-pheri/1000001234
    const urlStr = window.location.href.toLowerCase();
    const slugMatch = window.location.pathname.match(/\/(movies|shows)\/([a-z0-9-]+)/i);
    let slugTitle: string | undefined;
    if (slugMatch && slugMatch[2]) {
      slugTitle = slugMatch[2]
        .split('-')
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ')
        .trim();
    }

    // 3. Fallback: document.title usually formatted as "Watch [Title] Full Movie Online on Disney+ Hotstar"
    if (!titleText) {
      const ogTitle = document.querySelector('meta[property="og:title"]')?.getAttribute('content');
      titleText = ogTitle || document.title;
    }

    let finalTitle = titleText ? cleanMediaTitle(titleText) : '';
    if (!finalTitle && slugTitle) {
      finalTitle = cleanMediaTitle(slugTitle);
    }

    if (!finalTitle) return null;

    // Detect year
    const year = extractYearFromText(document.title) || extractYearFromText(document.body.innerText.slice(0, 2000));

    // Media type hint
    const mediaType: 'movie' | 'tv' = (urlStr.includes('/shows/') || urlStr.includes('/series/')) ? 'tv' : 'movie';

    return {
      rawTitle: finalTitle,
      year,
      mediaType,
      provider: 'JioHotstar',
      canonicalUrl: window.location.href,
    };
  },
};
