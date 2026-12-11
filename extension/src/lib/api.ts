import { getApiBaseUrl, SUPABASE_URL, SUPABASE_ANON_KEY } from './config';
import { getValidAccessToken } from './auth';
import {
  UserProfile,
  CrewMember,
  Group,
  Title,
  TitleResolution,
  TitleContext,
  JournalEntry,
  StampType,
  RecAccuracy,
} from './types';
import { cleanMediaTitle } from './titleSanitizer';

interface MeResponse {
  user: { id: string; email?: string };
  profile: UserProfile;
  crew: CrewMember[];
  groups: Group[];
  pendingCount: number;
}

export class ExtensionApiClient {
  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const baseUrl = await getApiBaseUrl();
    const token = await getValidAccessToken();

    const headers = new Headers(options.headers);
    headers.set('Content-Type', 'application/json');

    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }

    const response = await fetch(`${baseUrl}${endpoint}`, {
      ...options,
      headers,
    });

    if (response.status === 401) {
      throw new Error('UNAUTHORIZED');
    }

    if (!response.ok) {
      let errorMessage = `Request failed with status ${response.status}`;
      try {
        const errorJson = await response.json();
        if (errorJson?.error || errorJson?.message) {
          errorMessage = errorJson.error || errorJson.message;
        }
      } catch { }
      throw new Error(errorMessage);
    }

    return response.json();
  }

  async getMe(): Promise<MeResponse> {
    try {
      return await this.request<MeResponse>('/api/extension/me');
    } catch (err: any) {
      if (err.message === 'UNAUTHORIZED') throw err;
      // Resilient fallback: fetch profile directly from Supabase REST
      return await this.getMeDirectFromSupabase();
    }
  }

  private async getMeDirectFromSupabase(): Promise<MeResponse> {
    const token = await getValidAccessToken();
    if (!token) throw new Error('UNAUTHORIZED');

    // 1. Fetch user auth info
    const userRes = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${token}`,
      },
    });

    if (!userRes.ok) throw new Error('UNAUTHORIZED');
    const user = await userRes.json();

    // 2. Fetch profile from Supabase profiles table
    let prof: any = {};
    try {
      const profileRes = await fetch(
        `${SUPABASE_URL}/rest/v1/profiles?id=eq.${user.id}&select=*`,
        {
          headers: {
            apikey: SUPABASE_ANON_KEY,
            Authorization: `Bearer ${token}`,
          },
        }
      );
      if (profileRes.ok) {
        const list = await profileRes.json();
        if (Array.isArray(list) && list.length > 0) {
          prof = list[0];
        }
      }
    } catch (e) {
      console.warn('Direct profile fetch fallback error:', e);
    }

    const profile: UserProfile = {
      id: user.id,
      username: prof.username || user.email?.split('@')[0] || 'User',
      displayName: prof.display_name || prof.username || 'User',
      avatarUrl: prof.avatar_url || '',
      tasteScore: prof.taste_score ?? 50,
    };

    return {
      user: { id: user.id, email: user.email },
      profile,
      crew: [],
      groups: [],
      pendingCount: 0,
    };
  }

  async resolveTitle(params: {
    rawTitle: string;
    year?: number;
    mediaType?: 'movie' | 'tv' | 'series';
  }): Promise<TitleResolution> {
    // Universal title sanitizer strips all platform brands, marketing words, and noise
    const clean = cleanMediaTitle(params.rawTitle);

    try {
      return await this.request<TitleResolution>('/api/extension/resolve-title', {
        method: 'POST',
        body: JSON.stringify({ ...params, rawTitle: clean || params.rawTitle }),
      });
    } catch (err) {
      // Resilient fallback: Query live production TMDB search endpoint
      try {
        const queryTerm = clean || params.rawTitle;
        const res = await fetch(`https://recdclub.in/api/tmdb/search?q=${encodeURIComponent(queryTerm)}`);
        if (res.ok) {
          const list = await res.json();
          if (Array.isArray(list) && list.length > 0) {
            const candidates: Title[] = list.slice(0, 6).map((c: any) => ({
              id: c.id || `tmdb-${c.tmdbId}`,
              tmdbId: c.tmdbId,
              title: c.title,
              type: c.type === 'tv' ? 'series' : 'movie',
              releaseYear: c.year || c.releaseYear || new Date().getFullYear(),
              posterUrl: c.posterUrl,
              backdropUrl: c.backdropUrl,
              overview: c.overview,
              genres: c.genres || [],
            }));

            // Check if top candidate matches title or year
            const targetLower = queryTerm.toLowerCase();
            const exactMatch = candidates.find(
              (c) => c.title.toLowerCase() === targetLower
            );
            const yearMatch = params.year
              ? candidates.find((c) => c.releaseYear === params.year)
              : null;

            const matchedTitle = exactMatch || yearMatch || candidates[0];
            const isHighConfidence =
              Boolean(exactMatch) ||
              candidates.length === 1 ||
              (Boolean(matchedTitle) && matchedTitle.title.toLowerCase().startsWith(targetLower.slice(0, 5)));

            return {
              query: queryTerm,
              confidence: isHighConfidence ? 'high' : 'ambiguous',
              matchedTitle,
              candidates,
            };
          }
        }
      } catch (e) {
        console.warn('Fallback resolveTitle failed:', e);
      }
      return {
        query: clean || params.rawTitle,
        confidence: 'low',
        matchedTitle: null,
        candidates: [],
      };
    }
  }

  async getTitleContext(tmdbId: number, mediaType: 'movie' | 'tv'): Promise<TitleContext> {
    try {
      return await this.request<TitleContext>(
        `/api/extension/title-context?tmdbId=${tmdbId}&mediaType=${mediaType}`
      );
    } catch (err) {
      // Fallback: check journal_entries in Supabase directly
      const token = await getValidAccessToken();
      if (!token) {
        return {
          alreadyLogged: false,
          journalEntry: null,
          hasPendingRecommendation: false,
          pendingRecommendations: [],
        };
      }

      try {
        const userRes = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
          headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${token}` },
        });
        if (!userRes.ok) {
          return {
            alreadyLogged: false,
            journalEntry: null,
            hasPendingRecommendation: false,
            pendingRecommendations: [],
          };
        }
        const user = await userRes.json();

        const journalRes = await fetch(
          `${SUPABASE_URL}/rest/v1/journal_entries?user_id=eq.${user.id}&tmdb_id=eq.${tmdbId}&select=*`,
          {
            headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${token}` },
          }
        );

        if (journalRes.ok) {
          const entries = await journalRes.json();
          if (Array.isArray(entries) && entries.length > 0) {
            const entry = entries[0];
            return {
              alreadyLogged: true,
              journalEntry: {
                id: entry.id,
                userId: entry.user_id,
                tmdbId: entry.tmdb_id,
                mediaType: entry.media_type,
                title: entry.title,
                rating: entry.rating,
                stamp: entry.stamp,
                shortVerdict: entry.short_verdict,
                createdAt: entry.created_at,
              },
              hasPendingRecommendation: false,
              pendingRecommendations: [],
            };
          }
        }
      } catch (e) {
        console.warn('Fallback titleContext error:', e);
      }

      return {
        alreadyLogged: false,
        journalEntry: null,
        hasPendingRecommendation: false,
        pendingRecommendations: [],
      };
    }
  }

  async logToJournal(entry: {
    tmdbId: number;
    mediaType: 'movie' | 'tv';
    title: string;
    posterPath?: string;
    backdropPath?: string;
    releaseYear?: number;
    genres?: string[];
    watchedDate?: string;
    rating: number;
    stamp?: string;
    shortVerdict?: string;
    visibility?: 'public' | 'private' | 'crew';
    platform?: string;
    sourceType?: 'self' | 'recommended';
    recommendationId?: string;
  }): Promise<{ success: boolean; entry?: JournalEntry; message: string }> {
    try {
      return await this.request('/api/extension/journal', {
        method: 'POST',
        body: JSON.stringify(entry),
      });
    } catch (err: any) {
      // Resilient fallback: write directly to Supabase journal_entries
      const token = await getValidAccessToken();
      if (!token) throw new Error('UNAUTHORIZED');

      const userRes = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
        headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${token}` },
      });
      if (!userRes.ok) throw new Error('UNAUTHORIZED');
      const user = await userRes.json();

      const upsertRes = await fetch(
        `${SUPABASE_URL}/rest/v1/journal_entries?on_conflict=user_id,tmdb_id,media_type`,
        {
          method: 'POST',
          headers: {
            apikey: SUPABASE_ANON_KEY,
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
            Prefer: 'resolution=merge-duplicates,return=representation',
          },
          body: JSON.stringify({
            user_id: user.id,
            tmdb_id: entry.tmdbId,
            media_type: entry.mediaType,
            title: entry.title,
            rating: entry.rating,
            stamp: entry.stamp || null,
            short_verdict: entry.shortVerdict || null,
            visibility: entry.visibility || 'public',
            platform: entry.platform || 'extension',
            watched_date: entry.watchedDate || new Date().toISOString(),
          }),
        }
      );

      if (!upsertRes.ok) {
        const errText = await upsertRes.text();
        throw new Error(`Failed to save verdict: ${errText}`);
      }

      const rows = await upsertRes.json();
      const saved = rows?.[0] || {};

      return {
        success: true,
        entry: {
          id: saved.id || 'direct',
          userId: user.id,
          tmdbId: entry.tmdbId,
          mediaType: entry.mediaType,
          title: entry.title,
          rating: entry.rating,
          stamp: entry.stamp,
          shortVerdict: entry.shortVerdict,
          createdAt: saved.created_at || new Date().toISOString(),
        },
        message: 'Logged to Verdict Journal successfully!',
      };
    }
  }

  /**
   * Search for people on Rec'd Club by display name or @username.
   * Direct resilient Supabase query + API fallback.
   */
  async searchPeople(query: string): Promise<CrewMember[]> {
    if (!query || query.trim().length < 1) return [];
    const clean = query.trim().replace(/^@/, '');
    const token = await getValidAccessToken();

    // 1. Direct Supabase query (instant, resilient, always accessible)
    try {
      const searchPattern = `*${clean}*`;
      const res = await fetch(
        `${SUPABASE_URL}/rest/v1/profiles?or=(username.ilike.${encodeURIComponent(searchPattern)},display_name.ilike.${encodeURIComponent(searchPattern)})&select=id,username,display_name,avatar_url,taste_archetype,taste_score&limit=15`,
        {
          headers: {
            apikey: SUPABASE_ANON_KEY,
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        }
      );
      if (res.ok) {
        const list = await res.json();
        if (Array.isArray(list) && list.length > 0) {
          return list.map((p: any) => ({
            id: p.id,
            username: p.username || 'user',
            displayName: p.display_name || p.username || 'User',
            avatarUrl: p.avatar_url || '',
            tasteArchetype: p.taste_archetype || '',
            tasteScore: p.taste_score ?? 50,
          }));
        }
      }
    } catch (e) {
      console.warn('Direct Supabase people search error:', e);
    }

    // 2. Fallback to API route
    try {
      const res = await fetch(`https://recdclub.in/api/people/search?q=${encodeURIComponent(clean)}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.results)) {
          return data.results;
        }
      }
    } catch (e) {
      console.warn('API people search fallback error:', e);
    }

    return [];
  }

  async sendRecommendation(rec: {
    title: Title;
    recipientUserId?: string;
    groupId?: string;
    reason: string;
    confidenceScore: number;
    moodTags?: string[];
    primaryStamp?: StampType;
  }): Promise<{ success: boolean; message: string }> {
    try {
      return await this.request('/api/extension/recommend', {
        method: 'POST',
        body: JSON.stringify(rec),
      });
    } catch (err: any) {
      if (err.message === 'UNAUTHORIZED') throw err;

      // Resilient fallback: write directly to Supabase
      const token = await getValidAccessToken();
      if (!token) throw new Error('UNAUTHORIZED');

      // Fetch user info
      const userRes = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
        headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${token}` },
      });
      if (!userRes.ok) throw new Error('UNAUTHORIZED');
      const user = await userRes.json();

      // Upsert title to ensure foreign key resolution
      try {
        await fetch(`${SUPABASE_URL}/rest/v1/titles`, {
          method: 'POST',
          headers: {
            apikey: SUPABASE_ANON_KEY,
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
            Prefer: 'resolution=ignore-duplicates',
          },
          body: JSON.stringify({
            id: rec.title.id,
            title: rec.title.title,
            type: rec.title.type || 'movie',
            poster_url: rec.title.posterUrl || null,
            backdrop_url: rec.title.backdropUrl || null,
            poster_gradient: rec.title.posterGradient || 1,
            release_year: rec.title.releaseYear || null,
            genres: rec.title.genres || [],
            overview: rec.title.overview || '',
            external_rating: rec.title.externalRating || 0,
            format: rec.title.format || (rec.title.type === 'series' ? 'Series' : 'Movie'),
          }),
        });
      } catch (e) {
        console.warn('Title upsert fallback warning:', e);
      }

      // Insert recommendation
      const recRes = await fetch(`${SUPABASE_URL}/rest/v1/recommendations`, {
        method: 'POST',
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
          Prefer: 'return=representation',
        },
        body: JSON.stringify({
          title_id: rec.title.id,
          group_id: rec.groupId || null,
          recommended_by: user.id,
          recommended_to_group: Boolean(rec.groupId),
          reason: rec.reason.trim().slice(0, 200),
          confidence_score: Math.min(100, Math.max(0, rec.confidenceScore)),
          mood_tags: Array.isArray(rec.moodTags) ? rec.moodTags.slice(0, 3) : [],
          primary_stamp: rec.primaryStamp || null,
          status: 'verdict_pending',
        }),
      });

      if (!recRes.ok) {
        const errText = await recRes.text();
        throw new Error(`Failed to send recommendation: ${errText}`);
      }

      const rows = await recRes.json();
      const createdRec = rows?.[0];

      if (createdRec?.id && rec.recipientUserId) {
        // Link target user
        await fetch(`${SUPABASE_URL}/rest/v1/recommendation_targets`, {
          method: 'POST',
          headers: {
            apikey: SUPABASE_ANON_KEY,
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            recommendation_id: createdRec.id,
            user_id: rec.recipientUserId,
          }),
        });

        // Insert notification
        try {
          await fetch(`${SUPABASE_URL}/rest/v1/notifications`, {
            method: 'POST',
            headers: {
              apikey: SUPABASE_ANON_KEY,
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              user_id: rec.recipientUserId,
              type: 'recommendation',
              actor_id: user.id,
              data: { recommendation_id: createdRec.id, title_id: rec.title.id },
              title: 'New recommendation',
              message: `A pick for "${rec.title.title}" was sent to you!`,
              is_read: false,
            }),
          });
        } catch { }
      }

      return {
        success: true,
        message: 'Recommendation sent to crew!',
      };
    }
  }

  async submitVerdict(verdict: {
    recommendationId: string;
    contentRating: number;
    recommendationResult: RecAccuracy;
    stamp?: StampType;
    comment?: string;
    addToJournal?: boolean;
  }): Promise<{ success: boolean; message: string }> {
    return this.request('/api/extension/verdict', {
      method: 'POST',
      body: JSON.stringify(verdict),
    });
  }
}

export const api = new ExtensionApiClient();
