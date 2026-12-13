import { NextRequest } from 'next/server';
import { handleCorsPreflight, jsonWithCors } from '../_lib/cors';
import { authenticateExtensionRequest } from '../_lib/auth';

export async function OPTIONS(request: NextRequest) {
  return handleCorsPreflight(request);
}

export async function GET(request: NextRequest) {
  const auth = await authenticateExtensionRequest(request);
  if (!auth) {
    return jsonWithCors({ error: 'Unauthorized: Missing or invalid token' }, request, { status: 401 });
  }

  const { user, supabase } = auth;
  const { searchParams } = new URL(request.url);
  const tmdbIdParam = searchParams.get('tmdbId');
  const mediaTypeParam = searchParams.get('mediaType'); // 'movie' | 'tv' | 'series'

  if (!tmdbIdParam) {
    return jsonWithCors({ error: 'Parameter "tmdbId" is required' }, request, { status: 400 });
  }

  const tmdbId = parseInt(tmdbIdParam, 10);
  const mediaType = mediaTypeParam === 'series' ? 'tv' : (mediaTypeParam || 'movie');
  const titleId = `tmdb-${tmdbId}`;

  try {
    // 1. Check if user already has an entry in journal_entries
    const { data: journalEntry } = await supabase
      .from('journal_entries')
      .select('*')
      .eq('user_id', user.id)
      .eq('tmdb_id', tmdbId)
      .eq('media_type', mediaType)
      .maybeSingle();

    // 2. Check for pending recommendations targeted to this user
    // Query recommendation_targets joined with recommendations
    const { data: targetRows } = await supabase
      .from('recommendation_targets')
      .select(`
        recommendation_id,
        recommendations:recommendation_id (
          id,
          title_id,
          recommended_by,
          reason,
          confidence_score,
          mood_tags,
          primary_stamp,
          status,
          created_at,
          profiles:recommended_by (
            id,
            username,
            display_name,
            avatar_url,
            taste_archetype
          )
        )
      `)
      .eq('user_id', user.id);

    // Filter to those matching this title and status = 'verdict_pending'
    const pendingRecommendations: any[] = [];

    (targetRows || []).forEach((row: any) => {
      const rec = row.recommendations;
      if (rec && rec.status === 'verdict_pending') {
        const matchesTitle = rec.title_id === titleId || rec.title_id === String(tmdbId);
        if (matchesTitle) {
          const rp = rec.profiles;
          pendingRecommendations.push({
            id: rec.id,
            recommender: rp
              ? {
                  id: rp.id || rec.recommended_by,
                  displayName: rp.display_name || rp.username || 'Crew Member',
                  username: rp.username || 'crew',
                  avatarUrl: rp.avatar_url || null,
                }
              : {
                  id: rec.recommended_by,
                  displayName: 'Crew Member',
                  username: 'crew',
                  avatarUrl: null,
                },
            reason: rec.reason,
            confidenceScore: rec.confidence_score,
            moodTags: rec.mood_tags || [],
            primaryStamp: rec.primary_stamp,
            createdAt: rec.created_at,
          });
        }
      }
    });

    return jsonWithCors({
      alreadyLogged: !!journalEntry,
      journalEntry: journalEntry ? {
        id: journalEntry.id,
        rating: journalEntry.rating,
        stamp: journalEntry.stamp,
        shortVerdict: journalEntry.short_verdict,
        watchedDate: journalEntry.watched_date,
        visibility: journalEntry.visibility,
        sourceType: journalEntry.source_type,
        createdAt: journalEntry.created_at,
      } : null,
      hasPendingRecommendation: pendingRecommendations.length > 0,
      pendingRecommendations,
    }, request);
  } catch (error: any) {
    console.error('[Rec\'d Extension Title Context] Error:', error);
    return jsonWithCors({ error: 'Internal Server Error', message: error?.message }, request, { status: 500 });
  }
}
