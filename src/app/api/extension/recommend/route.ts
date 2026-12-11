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
      title,
      recipientUserId,
      groupId,
      reason,
      confidenceScore = 75,
      moodTags = [],
      primaryStamp,
    } = body;

    if (!title || !title.id || !title.title) {
      return jsonWithCors({ error: 'Valid "title" object is required' }, request, { status: 400 });
    }

    if (!recipientUserId && !groupId) {
      return jsonWithCors({ error: 'Recipient user ID or group ID is required' }, request, { status: 400 });
    }

    if (recipientUserId && recipientUserId === user.id) {
      return jsonWithCors({ error: 'You cannot recommend a title to yourself' }, request, { status: 400 });
    }

    if (!reason || !reason.trim()) {
      return jsonWithCors({ error: 'A recommendation reason/note is required' }, request, { status: 400 });
    }

    // 1. Ensure title exists in titles table
    await supabase.from('titles').upsert({
      id: title.id,
      title: title.title,
      type: title.type || 'movie',
      poster_url: title.posterUrl || null,
      backdrop_url: title.backdropUrl || null,
      poster_gradient: title.posterGradient || 1,
      release_year: title.releaseYear || null,
      genres: title.genres || [],
      overview: title.overview || '',
      external_rating: title.externalRating || 0,
      format: title.format || (title.type === 'series' ? 'Series' : 'Movie'),
    }, { onConflict: 'id', ignoreDuplicates: true });

    // 2. Insert recommendation
    const isGroup = !!groupId;
    const { data: recData, error: recError } = await supabase
      .from('recommendations')
      .insert({
        title_id: title.id,
        group_id: groupId || null,
        recommended_by: user.id,
        recommended_to_group: isGroup,
        reason: reason.trim().slice(0, 200),
        confidence_score: Math.min(100, Math.max(0, confidenceScore)),
        mood_tags: Array.isArray(moodTags) ? moodTags.slice(0, 3) : [],
        primary_stamp: primaryStamp || null,
        status: 'verdict_pending',
      })
      .select()
      .single();

    if (recError) {
      console.error('[Rec\'d Extension Recommend] Insert error:', recError);
      return jsonWithCors({ error: 'Failed to create recommendation', details: recError.message }, request, { status: 500 });
    }

    // 3. Link targets if personal recommendation
    if (recipientUserId) {
      await supabase.from('recommendation_targets').insert({
        recommendation_id: recData.id,
        user_id: recipientUserId,
      });

      // Notification
      const { data: senderProfile } = await supabase
        .from('profiles')
        .select('display_name')
        .eq('id', user.id)
        .single();

      const senderName = senderProfile?.display_name || 'Someone in your crew';

      await supabase.from('notifications').insert({
        user_id: recipientUserId,
        actor_id: user.id,
        type: 'recommendation_received',
        title: 'New Recommendation',
        body: `${senderName} recommended ${title.title} to you!`,
        resource_id: recData.id,
      });
    }

    return jsonWithCors({
      success: true,
      message: 'Your pick is on its way.',
      recommendation: recData,
    }, request);
  } catch (error: any) {
    console.error('[Rec\'d Extension Recommend] Exception:', error);
    return jsonWithCors({ error: 'Internal Server Error', message: error?.message }, request, { status: 500 });
  }
}
