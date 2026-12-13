import { NextRequest } from 'next/server';
import { handleCorsPreflight, jsonWithCors } from '../_lib/cors';
import { authenticateExtensionRequest } from '../_lib/auth';

export async function OPTIONS(request: NextRequest) {
  return handleCorsPreflight(request);
}

export async function POST(request: NextRequest) {
  const auth = await authenticateExtensionRequest(request);
  if (!auth) {
    return jsonWithCors({ error: 'Unauthorized: Missing or invalid token' }, request, { status: 401 });
  }

  const { user, supabase } = auth;

  try {
    const body = await request.json();
    const {
      tmdbId,
      mediaType = 'movie',
      title,
      posterPath,
      backdropPath,
      releaseYear,
      genres = [],
      watchedDate,
      rating,
      stamp,
      shortVerdict,
      visibility = 'public',
      platform,
      sourceType = 'self',
      recommendationId,
      recommendedByUserId,
    } = body;

    if (!tmdbId || !title) {
      return jsonWithCors({ error: 'Parameters "tmdbId" and "title" are required' }, request, { status: 400 });
    }

    if (rating === undefined || rating === null || rating < 0 || rating > 5) {
      return jsonWithCors({ error: 'Rating must be between 0 and 5' }, request, { status: 400 });
    }

    const normMediaType = mediaType === 'series' ? 'tv' : mediaType;
    const titleId = `tmdb-${tmdbId}`;

    // 1. Ensure title exists in titles table
    try {
      await supabase.from('titles').upsert({
        id: titleId,
        title,
        type: normMediaType === 'tv' ? 'series' : 'movie',
        poster_url: posterPath || null,
        backdrop_url: backdropPath || null,
        release_year: releaseYear || null,
        genres: Array.isArray(genres) ? genres : [],
        format: normMediaType === 'tv' ? 'Series' : 'Movie',
      }, { onConflict: 'id', ignoreDuplicates: true });
    } catch (e) {
      console.warn('[Rec\'d Extension Journal] Title cache notice:', e);
    }

    // 2. Upsert journal entry idempotently
    const { data: entry, error: journalError } = await supabase
      .from('journal_entries')
      .upsert({
        user_id: user.id,
        tmdb_id: tmdbId,
        media_type: normMediaType,
        title,
        poster_path: posterPath || null,
        backdrop_path: backdropPath || null,
        release_year: releaseYear || null,
        genres: Array.isArray(genres) ? genres : [],
        watched_date: watchedDate || new Date().toISOString().split('T')[0],
        rating,
        stamp: stamp || null,
        short_verdict: shortVerdict ? shortVerdict.trim().slice(0, 280) : null,
        visibility,
        platform: platform || null,
        source_type: sourceType,
        recommendation_id: recommendationId || null,
        recommended_by_user_id: recommendedByUserId || null,
        updated_at: new Date().toISOString(),
      }, {
        onConflict: 'user_id,tmdb_id,media_type'
      })
      .select()
      .single();

    if (journalError) {
      console.error('[Rec\'d Extension Journal] Upsert error:', journalError);
      return jsonWithCors({ error: 'Failed to save to journal', details: journalError.message }, request, { status: 500 });
    }

    return jsonWithCors({
      success: true,
      message: 'Logged to Verdict Journal',
      entry: entry
        ? {
            id: entry.id,
            userId: entry.user_id,
            tmdbId: entry.tmdb_id,
            mediaType: entry.media_type,
            title: entry.title,
            rating: entry.rating,
            stamp: entry.stamp,
            shortVerdict: entry.short_verdict,
            watchedDate: entry.watched_date,
            visibility: entry.visibility,
            sourceType: entry.source_type,
            createdAt: entry.created_at,
          }
        : null,
    }, request);
  } catch (error: any) {
    console.error('[Rec\'d Extension Journal] Exception:', error);
    return jsonWithCors({ error: 'Internal Server Error', message: error?.message }, request, { status: 500 });
  }
}
