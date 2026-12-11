import { ProviderAdapter, DetectedPageInfo } from './types';
import { hotstarAdapter } from './providers/hotstar';
import { netflixAdapter } from './providers/netflix';
import { primeAdapter } from './providers/prime';
import { youtubeAdapter } from './providers/youtube';
import { appleTvAdapter } from './providers/appletv';
import { jioCinemaAdapter } from './providers/jiocinema';
import { sonyLivAdapter } from './providers/sonyliv';
import { zee5Adapter } from './providers/zee5';
import { huluAdapter } from './providers/hulu';
import { maxAdapter } from './providers/max';
import { imdbAdapter } from './providers/imdb';
import { letterboxdAdapter } from './providers/letterboxd';
import { tmdbAdapter } from './providers/tmdb';
import { detectGenericMetadata } from './generic';
import { cleanMediaTitle } from './cleaner';

const PROVIDERS: ProviderAdapter[] = [
  hotstarAdapter,
  netflixAdapter,
  primeAdapter,
  youtubeAdapter,
  appleTvAdapter,
  jioCinemaAdapter,
  sonyLivAdapter,
  zee5Adapter,
  huluAdapter,
  maxAdapter,
  imdbAdapter,
  letterboxdAdapter,
  tmdbAdapter,
];

export function detectCurrentPageTitle(): DetectedPageInfo | null {
  try {
    const currentUrl = new URL(window.location.href);

    // 1. Try matching dedicated site provider
    for (const provider of PROVIDERS) {
      if (provider.matches(currentUrl)) {
        const detected = provider.detect();
        if (detected && detected.rawTitle) {
          const sanitized = cleanMediaTitle(detected.rawTitle);
          if (sanitized) {
            return {
              ...detected,
              rawTitle: sanitized,
            };
          }
        }
      }
    }

    // 2. Fall back to generic metadata
    const generic = detectGenericMetadata();
    if (generic && generic.rawTitle) {
      const sanitized = cleanMediaTitle(generic.rawTitle);
      if (sanitized) {
        return {
          ...generic,
          rawTitle: sanitized,
        };
      }
    }

    return null;
  } catch (e) {
    console.warn('[Rec\'d Companion] Detection error:', e);
    return null;
  }
}
