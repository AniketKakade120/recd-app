export type TitleType = 'movie' | 'series' | 'limited_series' | 'documentary' | 'anime' | 'short_film';
export type MediaType = 'movie' | 'tv';

export interface Title {
  id: string; // 'tmdb-123'
  tmdbId?: number;
  title: string;
  type: TitleType;
  posterUrl?: string;
  backdropUrl?: string;
  posterGradient?: number;
  releaseYear: number;
  genres: string[];
  runtime?: string;
  overview?: string;
  externalRating?: number;
  format?: string;
  matchScore?: number;
}

export type StampType =
  | 'Certified Good Call'
  | 'Worth It'
  | 'Crew Pick'
  | 'Risky But Worth It'
  | 'Not For Everyone'
  | 'Missed The Mark'
  | 'Good Call'
  | 'Mixed Response';

export const CORE_STAMPS: StampType[] = [
  'Certified Good Call',
  'Worth It',
  'Crew Pick',
  'Risky But Worth It',
  'Not For Everyone',
  'Missed The Mark',
  'Good Call',
  'Mixed Response',
];

export const LOG_STAMPS: StampType[] = [
  'Certified Good Call',
  'Worth It',
  'Crew Pick',
  'Risky But Worth It',
  'Not For Everyone',
];

export type RecAccuracy = 'Nailed it' | 'Pretty close' | 'Not for me';

export interface UserProfile {
  id: string;
  username: string;
  displayName: string;
  avatarUrl?: string | null;
  tasteArchetype?: string;
  tasteScore: number;
  onboardingCompleted?: boolean;
}

export interface CrewMember {
  id: string;
  username: string;
  displayName: string;
  avatarUrl?: string | null;
  tasteArchetype?: string;
}

export interface Group {
  id: string;
  name: string;
  vibe: string;
  avatarGradient?: number;
}

export interface JournalEntry {
  id: string;
  userId?: string;
  tmdbId?: number;
  mediaType?: MediaType;
  title?: string;
  rating?: number;
  stamp?: string;
  shortVerdict?: string;
  watchedDate?: string;
  visibility?: 'private' | 'crew' | 'public';
  sourceType?: 'self' | 'recommended';
  createdAt?: string;
}

export interface PendingRecommendation {
  id: string;
  recommender: {
    id: string;
    displayName: string;
    username: string;
    avatarUrl?: string | null;
  };
  reason: string;
  confidenceScore: number;
  moodTags?: string[];
  primaryStamp?: string;
  createdAt: string;
}

export type ConfidenceState = 'high' | 'ambiguous' | 'low';

export interface DetectionResult {
  rawTitle: string;
  year?: number;
  mediaType?: MediaType;
  provider?: string;
  canonicalUrl?: string;
}

export interface TitleResolution {
  confidence: ConfidenceState;
  query: string;
  candidates: Title[];
  matchedTitle: Title | null;
}

export interface TitleContext {
  alreadyLogged: boolean;
  journalEntry: JournalEntry | null;
  hasPendingRecommendation: boolean;
  pendingRecommendations: PendingRecommendation[];
}

export type PopupScreen =
  | 'detecting'
  | 'auth_gate'
  | 'detected'
  | 'ambiguous'
  | 'search'
  | 'log'
  | 'recommend'
  | 'pending_verdict'
  | 'already_logged'
  | 'success';
