import { ProviderAdapter, DetectedPageInfo } from '../types';

function cleanYouTubeMovieTitle(raw: string): { title: string; year?: number } {
  let cleaned = raw
    .replace(/\s*-\s*YouTube$/i, '')
    .replace(/\s*\|\s*YouTube$/i, '')
    .replace(/^Watch\s+/i, '')
    .trim();

  // Extract release year if present: (2004) or [2004] or 2004
  let year: number | undefined;
  const yearMatch = cleaned.match(/\b(19\d\d|20\d\d)\b/);
  if (yearMatch) {
    year = parseInt(yearMatch[1], 10);
  }

  // Remove bracketed info like [HD], (1080p), (Full Movie), (2004)
  cleaned = cleaned.replace(/\[.*?\]/g, ' ').replace(/\(.*?\)/g, ' ');

  // Split by common title separators: |, -, –, —, :
  if (cleaned.includes('|') || cleaned.includes('-') || cleaned.includes('–') || cleaned.includes('—')) {
    const parts = cleaned.split(/[\-|–—|]/).map((p) => p.trim()).filter(Boolean);
    // The first part is almost always the movie title (e.g., "Main Hoon Na | Full Movie | Shah Rukh Khan")
    if (parts.length > 0 && parts[0].length >= 2) {
      cleaned = parts[0];
    }
  }

  // Remove common YouTube video title junk
  const junkPatterns = [
    /\bFull\s+(Hindi\s+|English\s+|Tamil\s+|Telugu\s+|Malayalam\s+)?Movie\b/gi,
    /\b(Full\s+Movie|Complete\s+Movie|Official\s+Movie|Blockbuster\s+Movie)\b/gi,
    /\b(Full\s+Length\s+Movie|Classic\s+Movie|Hit\s+Movie)\b/gi,
    /\b(HD|1080p|720p|4K|UHD|HQ|BluRay|WebRip|Remastered)\b/gi,
    /\b(With\s+Subtitles|English\s+Subtitles|Eng\s+Sub|Subtitles)\b/gi,
    /\b(Starring|Featuring|Direct[a-z]+|Produced\s+by)\s+.*$/gi,
    /\b(Shah\s+Rukh\s+Khan|Salman\s+Khan|Aamir\s+Khan|Akshay\s+Kumar|Amitabh\s+Bachchan)\b.*$/gi,
  ];

  for (const pattern of junkPatterns) {
    cleaned = cleaned.replace(pattern, ' ');
  }

  cleaned = cleaned.replace(/\s+/g, ' ').trim();
  cleaned = cleaned.replace(/^[^a-zA-Z0-9]+|[^a-zA-Z0-9]+$/g, '').trim();

  return { title: cleaned, year };
}

export const youtubeAdapter: ProviderAdapter = {
  name: 'YouTube',
  matches(url: URL): boolean {
    return (
      (url.hostname === 'www.youtube.com' || url.hostname === 'youtube.com' || url.hostname === 'm.youtube.com') &&
      (url.pathname === '/watch' || url.pathname.startsWith('/movie/'))
    );
  },
  detect(): DetectedPageInfo | null {
    // 1. Locate primary video title in YouTube DOM
    const titleEl =
      document.querySelector('ytd-watch-metadata #title h1 yt-formatted-string') ||
      document.querySelector('h1.ytd-watch-metadata yt-formatted-string') ||
      document.querySelector('h1.style-scope.ytd-watch-metadata') ||
      document.querySelector('#title h1') ||
      document.querySelector('h1.ytd-video-primary-info-renderer');

    let rawTitle = titleEl?.textContent?.trim();

    // 2. Fallbacks: meta title, og:title, document.title
    if (!rawTitle) {
      const metaTitle = document.querySelector('meta[name="title"]')?.getAttribute('content');
      const ogTitle = document.querySelector('meta[property="og:title"]')?.getAttribute('content');
      rawTitle = metaTitle || ogTitle || document.title;
    }

    if (!rawTitle || rawTitle.toLowerCase() === 'youtube') return null;

    // Filter out obvious non-movie content
    const lower = rawTitle.toLowerCase();
    if (
      lower.includes('official trailer') ||
      lower.includes('teaser') ||
      lower.includes('behind the scenes') ||
      lower.includes('full album') ||
      lower.includes('jukebox') ||
      lower.includes('lyric video') ||
      lower.includes('episode 1') ||
      lower.includes('podcast')
    ) {
      // Don't auto-resolve music/trailers as movies
      return null;
    }

    const { title: cleanTitle, year } = cleanYouTubeMovieTitle(rawTitle);

    if (!cleanTitle || cleanTitle.toLowerCase() === 'youtube' || cleanTitle.length < 2) {
      return null;
    }

    return {
      rawTitle: cleanTitle,
      year,
      mediaType: 'movie',
      provider: 'YouTube',
      canonicalUrl: window.location.href,
    };
  },
};
