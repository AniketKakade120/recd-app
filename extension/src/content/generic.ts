import { DetectedPageInfo } from './types';
import { cleanMediaTitle, extractYearFromText } from './cleaner';

export function detectGenericMetadata(): DetectedPageInfo | null {
  // 1. Check Schema.org JSON-LD
  try {
    const scripts = document.querySelectorAll('script[type="application/ld+json"]');
    for (const script of scripts) {
      if (!script.textContent) continue;
      const data = JSON.parse(script.textContent);
      const items = Array.isArray(data) ? data : (data['@graph'] || [data]);

      for (const item of items) {
        const type = item['@type'];
        if (type === 'Movie' || type === 'TVSeries' || type === 'TVEpisode') {
          const rawTitle = item.name || item.headline;
          if (rawTitle && typeof rawTitle === 'string') {
            const clean = cleanMediaTitle(rawTitle);
            if (clean) {
              let year: number | undefined;
              const dateStr = item.datePublished || item.dateCreated;
              if (dateStr) {
                const y = new Date(dateStr).getFullYear();
                if (!isNaN(y)) year = y;
              }

              return {
                rawTitle: clean,
                year,
                mediaType: (type === 'TVSeries' || type === 'TVEpisode') ? 'tv' : 'movie',
                provider: 'Schema.org Metadata',
                canonicalUrl: window.location.href,
              };
            }
          }
        }
      }
    }
  } catch {}

  // 2. Check OpenGraph tags
  const ogTitle = document.querySelector('meta[property="og:title"]')?.getAttribute('content');
  const ogType = document.querySelector('meta[property="og:type"]')?.getAttribute('content');

  if (ogTitle) {
    const clean = cleanMediaTitle(ogTitle);
    if (clean.length > 1) {
      const year = extractYearFromText(ogTitle);
      const mediaType: 'movie' | 'tv' = (ogType === 'video.tv_show' || ogType === 'video.episode') ? 'tv' : 'movie';

      return {
        rawTitle: clean,
        year,
        mediaType,
        provider: 'OpenGraph Metadata',
        canonicalUrl: window.location.href,
      };
    }
  }

  // 3. Document title fallback
  if (document.title) {
    const clean = cleanMediaTitle(document.title);
    if (clean.length > 1 && clean.length < 80) {
      const year = extractYearFromText(document.title);

      return {
        rawTitle: clean,
        year,
        provider: 'Page Title',
        canonicalUrl: window.location.href,
      };
    }
  }

  return null;
}
