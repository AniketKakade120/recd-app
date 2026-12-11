import { NextRequest } from 'next/server';
import { handleCorsPreflight, jsonWithCors } from '../_lib/cors';
import { searchTmdb } from '@/lib/tmdb';
import { createClient } from '@supabase/supabase-js';

export async function OPTIONS(request: NextRequest) {
  return handleCorsPreflight(request);
}

// Clean streaming and web garbage from movie titles
function sanitizeTitle(raw: string): string {
  let clean = raw.trim();

  // Strip leading platform brand prefixes (e.g. "Prime Video: Project Hail Mary", "Amazon.com: ...")
  const platformPrefixes = [
    /^(Prime\s*Video|Amazon\s*Prime|Amazon(\.com|\.in|\.co\.uk)?)\s*[:\-–—]\s*/i,
    /^(Disney\+?\s*Hotstar|Hotstar|JioHotstar|Disney\+?)\s*[:\-–—]\s*/i,
    /^(Netflix)\s*[:\-–—]\s*/i,
    /^(Apple\s*TV\+?)\s*[:\-–—]\s*/i,
    /^(Jio\s*Cinema|JioCinema)\s*[:\-–—]\s*/i,
    /^(Sony\s*LIV|SonyLIV)\s*[:\-–—]\s*/i,
    /^(ZEE5|Zee5)\s*[:\-–—]\s*/i,
    /^(Hulu|Max|HBO\s*Max|Peacock|Paramount\+?|Paramount\s*Plus)\s*[:\-–—]\s*/i,
    /^(YouTube|MUBI|Crunchyroll|IMDb|Letterboxd|TMDB)\s*[:\-–—]\s*/i,
  ];

  for (const prefix of platformPrefixes) {
    clean = clean.replace(prefix, '').trim();
  }

  // Strip leading action prefixes like "Watch ", "Streaming "
  clean = clean.replace(/^(watch(\s+now:?)?|streaming|stream|rent|buy|see)\s+/i, '').trim();

  for (const prefix of platformPrefixes) {
    clean = clean.replace(prefix, '').trim();
  }

  // Strip common streaming & video site suffix patterns
  const suffixes = [
    /[\s\-–—|:]+(Prime\s*Video|Amazon\s*Prime|Amazon\s*Video|Amazon(\.com|\.in|\.co\.uk)?).*$/i,
    /[\s\-–—|:]+(Disney\+?\s*Hotstar|Disney\+?|Hotstar|JioHotstar).*$/i,
    /[\s\-–—|:]+(Netflix).*$/i,
    /[\s\-–—|:]+(Apple\s*TV\+?|Apple\s*TV).*$/i,
    /[\s\-–—|:]+(Jio\s*Cinema|JioCinema).*$/i,
    /[\s\-–—|:]+(Sony\s*LIV|SonyLIV).*$/i,
    /[\s\-–—|:]+(ZEE5|Zee5).*$/i,
    /[\s\-–—|:]+(Hulu|HBO\s*Max|Max|Peacock|Paramount\+?|Paramount\s*Plus).*$/i,
    /[\s\-–—|:]+(YouTube).*$/i,
    /[\s\-–—|:]+(MUBI|Crunchyroll).*$/i,
    /[\s\-–—|:]+(IMDb|Letterboxd|The\s*Movie\s*Database|TMDB).*$/i,
    /\|?\s*watch\s+on\s+.*$/i,
    /\|?\s*watch\s+full\s+.*$/i,
    /\|?\s*stream\s+on\s+.*$/i,
    /-\s*watch\s+movie\s+online.*$/i,
    /\(watch\s+now\)/i,
    /\[full\s+movie\]/i,
  ];

  for (const pattern of suffixes) {
    clean = clean.replace(pattern, '').trim();
  }

  // Strip episode/season tags e.g. "S01E02", "Season 1", "Episode 4"
  clean = clean.replace(/[:\-]?\s*season\s*\d+/i, '');
  clean = clean.replace(/[:\-]?\s*s\d+\s*e\d+/i, '');
  clean = clean.replace(/[:\-]?\s*episode\s*\d+/i, '');

  // Strip trailing punctuation
  clean = clean.replace(/[\-–—:|]+$/, '').trim();

  return clean;
}

// String similarity calculation (Dice's coefficient / Bigram similarity)
function stringSimilarity(str1: string, str2: string): number {
  const s1 = str1.toLowerCase().replace(/[^a-z0-9]/g, '');
  const s2 = str2.toLowerCase().replace(/[^a-z0-9]/g, '');

  if (s1 === s2) return 1.0;
  if (s1.length < 2 || s2.length < 2) return 0.0;

  const getBigrams = (str: string) => {
    const bigrams = new Set<string>();
    for (let i = 0; i < str.length - 1; i++) {
      bigrams.add(str.substring(i, i + 2));
    }
    return bigrams;
  };

  const b1 = getBigrams(s1);
  const b2 = getBigrams(s2);

  let intersection = 0;
  b1.forEach((bg) => {
    if (b2.has(bg)) intersection++;
  });

  return (2.0 * intersection) / (b1.size + b2.size);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { rawTitle, year, mediaType, region = 'IN' } = body;

    if (!rawTitle || typeof rawTitle !== 'string' || !rawTitle.trim()) {
      return jsonWithCors({ error: 'Parameter "rawTitle" is required' }, request, { status: 400 });
    }

    const query = sanitizeTitle(rawTitle);

    // 1. Search TMDB
    const tmdbResults = await searchTmdb(query, region);

    // 2. Search local Supabase titles
    let localTitles: any[] = [];
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (supabaseUrl && supabaseAnonKey) {
      const supabase = createClient(supabaseUrl, supabaseAnonKey);
      const { data } = await supabase
        .from('titles')
        .select('*')
        .ilike('title', `%${query}%`)
        .limit(5);

      if (data) {
        localTitles = data.map((d: any) => ({
          id: d.id,
          tmdbId: d.id.startsWith('tmdb-') ? parseInt(d.id.replace('tmdb-', '')) : null,
          title: d.title,
          type: d.type,
          posterUrl: d.poster_url,
          backdropUrl: d.backdrop_url,
          posterGradient: d.poster_gradient || 1,
          releaseYear: d.release_year,
          genres: d.genres || [],
          overview: d.overview || '',
          externalRating: d.external_rating || 0,
          format: d.format || (d.type === 'movie' ? 'Movie' : 'Series'),
        }));
      }
    }

    // Merge without duplicates
    const combined = [...localTitles];
    tmdbResults.forEach((tr) => {
      if (!combined.some((c) => c.id === tr.id || (tr.tmdbId && c.tmdbId === tr.tmdbId))) {
        combined.push(tr);
      }
    });

    if (combined.length === 0) {
      return jsonWithCors({
        confidence: 'low',
        query,
        candidates: [],
        matchedTitle: null,
      }, request);
    }

    // 3. Score and rank candidates
    const scoredCandidates = combined.map((candidate) => {
      let score = stringSimilarity(query, candidate.title);

      // Exact case-insensitive match boost
      if (candidate.title.toLowerCase() === query.toLowerCase()) {
        score = Math.max(score, 0.90);
      }

      // Year match bonus
      if (year && candidate.releaseYear) {
        const yearDiff = Math.abs(candidate.releaseYear - year);
        if (yearDiff === 0) score += 0.15;
        else if (yearDiff === 1) score += 0.05;
        else score -= 0.10;
      }

      // Media type match bonus
      if (mediaType) {
        const normCandidateType = candidate.type === 'series' ? 'tv' : candidate.type;
        const normTargetType = mediaType === 'series' ? 'tv' : mediaType;
        if (normCandidateType === normTargetType) {
          score += 0.05;
        }
      }

      return {
        ...candidate,
        matchScore: Math.min(1.0, Math.max(0, score)),
      };
    });

    // Sort descending by score
    scoredCandidates.sort((a, b) => b.matchScore - a.matchScore);

    const topCandidate = scoredCandidates[0];
    const secondCandidate = scoredCandidates[1];

    let confidence: 'high' | 'ambiguous' | 'low' = 'low';

    const isExactTitle = topCandidate.title.toLowerCase().trim() === query.toLowerCase().trim();

    if (isExactTitle || topCandidate.matchScore >= 0.85) {
      confidence = 'high';
    } else if (topCandidate.matchScore >= 0.75) {
      if (!secondCandidate || (topCandidate.matchScore - secondCandidate.matchScore >= 0.12)) {
        confidence = 'high';
      } else {
        confidence = 'ambiguous';
      }
    } else if (topCandidate.matchScore >= 0.40) {
      confidence = 'ambiguous';
    } else {
      confidence = 'low';
    }

    return jsonWithCors({
      confidence,
      query,
      candidates: scoredCandidates.slice(0, 5),
      matchedTitle: confidence === 'high' ? topCandidate : null,
    }, request);
  } catch (error: any) {
    console.error('[Rec\'d Extension Resolve] Error:', error);
    return jsonWithCors({ error: 'Failed to resolve title', message: error?.message }, request, { status: 500 });
  }
}
