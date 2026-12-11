/**
 * Universal Movie & TV Show Title Sanitizer for Rec'd Club.
 * Strips all platform brands (Prime Video, Netflix, JioHotstar, YouTube, etc.),
 * marketing words (Watch, Streaming), audio/quality tags, and SEO stuffing.
 * Returns only the pure film or series title.
 */

const PLATFORM_PREFIXES = [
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

const PLATFORM_SUFFIXES = [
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
];

export function cleanMediaTitle(raw: string): string {
  if (!raw || typeof raw !== 'string') return '';

  let clean = raw.trim();

  // 1. Remove leading platform brand prefixes (e.g. "Prime Video: Project Hail Mary")
  for (const prefix of PLATFORM_PREFIXES) {
    clean = clean.replace(prefix, '').trim();
  }

  // 2. Remove leading action & marketing words (e.g. "Watch Project Hail Mary", "Streaming The Hangover")
  clean = clean
    .replace(/^(Watch\s+(now:?\s*)?|Streaming\s+|Stream\s+|Rent\s+|Buy\s+|See\s+|Enjoy\s+)/i, '')
    .trim();

  // Repeat platform prefix in case it was "Watch Prime Video: ..."
  for (const prefix of PLATFORM_PREFIXES) {
    clean = clean.replace(prefix, '').trim();
  }

  // 3. Remove trailing platform brand suffixes (e.g. "Project Hail Mary | Prime Video")
  for (const suffix of PLATFORM_SUFFIXES) {
    clean = clean.replace(suffix, '').trim();
  }

  // 4. Remove common streaming marketing junk and qualifiers
  clean = clean
    .replace(/\s+(Full\s+Movie|Full\s+Film|Full\s+Length|Full\s+Episode|Watch\s+Online|Movie\s+Online|Stream\s+Online).*$/i, '')
    .replace(/,\s*(Movie|Film|Series|TV\s*Series|Show|Special|Web\s*Series)\s*(on\s+.*)?$/i, '')
    .replace(/\s+(on\s+(Disney|Hotstar|Prime|Netflix|JioCinema|SonyLIV|ZEE5|Apple|YouTube|Hulu|Max)).*$/i, '')
    .replace(/\s*•\s*(Reviews|film\s*\+\s*cast).*$/i, '')
    .trim();

  // 5. Remove video quality, resolution, format tags (e.g. "HD 1080p", "[1080p]")
  clean = clean
    .replace(/\b(1080p|720p|480p|4k|2160p|uhd|fhd|hd|hdr|bluray|web-dl|dvdrip|x264|x265|hevc)\b/gi, '')
    .replace(/\[\s*(1080p|720p|4k|hd|bluray|full\s+movie|hindi|english|telugu|tamil).*?\]/gi, '')
    .replace(/\(\s*(1080p|720p|4k|hd|bluray|full\s+movie|hindi|english|telugu|tamil).*?\)/gi, '')
    .trim();

  // 6. Remove language / audio tags (e.g. "(Hindi Movie)", "[English Subtitles]")
  clean = clean
    .replace(/\s*[\(\[]\s*(Hindi|Tamil|Telugu|Kannada|Malayalam|Bengali|Marathi|Punjabi|English|Dual\s*Audio|Dubbed|Subtitled|Subtitles|Eng\s*Sub)\s*(Movie|Film|Audio)?\s*[\)\]]/gi, '')
    .trim();

  // 7. Remove YouTube cast keyword stuffing: e.g. "| Shah Rukh Khan, Sushmita Sen |"
  if (clean.includes('|')) {
    const parts = clean.split('|').map((p) => p.trim()).filter(Boolean);
    if (parts.length > 0 && parts[0].length >= 2) {
      clean = parts[0];
    }
  }

  // 8. Remove season / episode suffixes: e.g. "Season 1", "S01E02", "Episode 4"
  clean = clean
    .replace(/[:\-–—]?\s*(Season\s*\d+|Series\s*\d+|S\d+\s*E\d+|Episode\s*\d+).*$/i, '')
    .trim();

  // 9. Remove year tags at the end or in brackets: e.g. "(2024)", "[2006]"
  clean = clean
    .replace(/\s*\((19\d\d|20\d\d)\)\s*$/, '')
    .replace(/\s*\[(19\d\d|20\d\d)\]\s*$/, '')
    .trim();

  // 10. Strip remaining empty brackets / parentheses
  clean = clean
    .replace(/\(\s*\)/g, '')
    .replace(/\[\s*\]/g, '')
    .trim();

  // 11. Strip leading or trailing punctuation e.g. ":", "-", "–", "—", "|", ",", "."
  clean = clean
    .replace(/^[:\-–—|,.\s]+/, '')
    .replace(/[:\-–—|,.\s]+$/, '')
    .replace(/\s{2,}/g, ' ')
    .trim();

  return clean;
}

export function extractYearFromText(text: string): number | undefined {
  if (!text) return undefined;
  const match = text.match(/\b(19\d\d|20\d\d)\b/);
  if (match) {
    const year = parseInt(match[1], 10);
    if (year >= 1888 && year <= 2035) return year;
  }
  return undefined;
}
