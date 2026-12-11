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
      recommendationId,
      contentRating,
      recommendationResult,
      stamp,
      comment,
      addToJournal = true,
    } = body;

    if (!recommendationId) {
      return jsonWithCors({ error: 'Parameter "recommendationId" is required' }, request, { status: 400 });
    }

    if (!contentRating || contentRating < 1 || contentRating > 5) {
      return jsonWithCors({ error: 'Content rating must be between 1 and 5 stars' }, request, { status: 400 });
    }

    if (!recommendationResult) {
      return jsonWithCors({ error: 'Recommendation accuracy (Nailed it / Pretty close / Not for me) is required' }, request, { status: 400 });
    }

    // 1. Fetch original recommendation
    const { data: rec, error: recFetchError } = await supabase
      .from('recommendations')
      .select('*, titles:title_id (*)')
      .eq('id', recommendationId)
      .single();

    if (recFetchError || !rec) {
      return jsonWithCors({ error: 'Recommendation not found' }, request, { status: 404 });
    }

    // 2. Insert or update rating in ratings table
    const { data: ratingData, error: ratingError } = await supabase
      .from('ratings')
      .upsert({
        recommendation_id: recommendationId,
        rated_by: user.id,
        content_rating: contentRating,
        recommendation_result: recommendationResult,
        stamp: stamp || null,
        comment: comment?.trim() || null,
      }, { onConflict: 'recommendation_id,rated_by' })
      .select()
      .single();

    if (ratingError) {
      console.error('[Rec\'d Extension Verdict] Rating error:', ratingError);
      return jsonWithCors({ error: 'Failed to record verdict', details: ratingError.message }, request, { status: 500 });
    }

    // 3. Mark recommendation status as verdict_given
    await supabase
      .from('recommendations')
      .update({ status: 'verdict_given' })
      .eq('id', recommendationId);

    // 4. Notify the recommender
    if (rec.recommended_by !== user.id) {
      const { data: reviewerProfile } = await supabase
        .from('profiles')
        .select('display_name')
        .eq('id', user.id)
        .single();

      const reviewerName = reviewerProfile?.display_name || 'A crew member';

      await supabase.from('notifications').insert({
        user_id: rec.recommended_by,
        actor_id: user.id,
        type: 'verdict_received',
        title: 'New Verdict Received',
        body: `${reviewerName} gave a verdict on your recommendation!`,
        resource_id: recommendationId,
      });
    }

    // 5. Optionally sync with receiver's Journal
    if (addToJournal && rec.titles) {
      const titleObj = rec.titles;
      const tmdbId = titleObj.id.startsWith('tmdb-')
        ? parseInt(titleObj.id.replace('tmdb-', ''), 10)
        : parseInt(titleObj.id, 10) || 0;

      const mediaType = titleObj.type === 'series' ? 'tv' : 'movie';

      if (tmdbId) {
        await supabase
          .from('journal_entries')
          .upsert({
            user_id: user.id,
            tmdb_id: tmdbId,
            media_type: mediaType,
            title: titleObj.title,
            poster_path: titleObj.poster_url || null,
            backdrop_path: titleObj.backdrop_url || null,
            release_year: titleObj.release_year || null,
            genres: titleObj.genres || [],
            watched_date: new Date().toISOString().split('T')[0],
            rating: contentRating,
            stamp: stamp || null,
            short_verdict: comment?.trim().slice(0, 280) || null,
            source_type: 'recommended',
            recommended_by_user_id: rec.recommended_by,
            recommendation_id: rec.id,
            visibility: 'public',
            updated_at: new Date().toISOString(),
          }, { onConflict: 'user_id,tmdb_id,media_type' });
      }
    }

    return jsonWithCors({
      success: true,
      message: 'Verdict submitted. Your crew taste score has been updated.',
      rating: ratingData,
    }, request);
  } catch (error: any) {
    console.error('[Rec\'d Extension Verdict] Exception:', error);
    return jsonWithCors({ error: 'Internal Server Error', message: error?.message }, request, { status: 500 });
  }
}
