export interface DetectedPageInfo {
  rawTitle: string;
  year?: number;
  mediaType?: 'movie' | 'tv';
  provider: string;
  canonicalUrl?: string;
}

export interface ProviderAdapter {
  name: string;
  matches(url: URL): boolean;
  detect(): DetectedPageInfo | null;
}
