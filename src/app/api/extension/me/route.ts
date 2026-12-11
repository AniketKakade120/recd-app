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

  try {
    // 1. Fetch user profile
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('id, username, display_name, avatar_url, bio, taste_archetype, taste_score, onboarding_completed, created_at')
      .eq('id', user.id)
      .single();

    if (profileError && profileError.code !== 'PGRST116') {
      console.error('[Rec\'d Extension Me] Profile fetch error:', profileError);
    }

    // 2. Fetch crew connections (accepted)
    const { data: crewData } = await supabase
      .from('crew_connections')
      .select('crew_member_id, profiles:crew_member_id (id, username, display_name, avatar_url, taste_archetype)')
      .eq('user_id', user.id)
      .eq('status', 'accepted');

    const crew = (crewData || []).map((c: any) => c.profiles).filter(Boolean);

    // 3. Fetch groups user belongs to
    const { data: groupMemberships } = await supabase
      .from('group_members')
      .select('group_id, groups:group_id (id, name, vibe, avatar_gradient)')
      .eq('user_id', user.id);

    const groups = (groupMemberships || []).map((gm: any) => gm.groups).filter(Boolean);

    // 4. Fetch pending recommendations count
    const { count: pendingRecsCount } = await supabase
      .from('recommendation_targets')
      .select('recommendation_id, recommendations!inner(id, status)', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .eq('recommendations.status', 'verdict_pending');

    return jsonWithCors({
      user: {
        id: user.id,
        email: user.email,
      },
      profile: profile || {
        id: user.id,
        username: user.email?.split('@')[0] || 'movie_fan',
        display_name: user.user_metadata?.full_name || 'Movie Lover',
        avatar_url: user.user_metadata?.avatar_url || null,
        taste_score: 50,
        onboarding_completed: true,
      },
      crew,
      groups,
      pendingCount: pendingRecsCount || 0,
    }, request);
  } catch (error: any) {
    console.error('[Rec\'d Extension Me] Exception:', error);
    return jsonWithCors({ error: 'Internal Server Error', message: error?.message }, request, { status: 500 });
  }
}
