import { createClient, SupabaseClient, User } from '@supabase/supabase-js';

export interface AuthenticatedContext {
  user: User;
  supabase: SupabaseClient;
}

/**
 * Validates the incoming Bearer JWT token against Supabase Auth.
 * Returns an authenticated Supabase client scoped to the user's RLS permissions.
 */
export async function authenticateExtensionRequest(request: Request): Promise<AuthenticatedContext | null> {
  const authHeader = request.headers.get('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }

  const token = authHeader.replace('Bearer ', '').trim();
  if (!token) return null;

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    console.error('[Rec\'d Extension Auth] Supabase environment variables missing');
    return null;
  }

  // Create client with caller's JWT attached
  const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
    global: {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  });

  try {
    const { data: { user }, error } = await supabase.auth.getUser(token);
    if (error || !user) {
      console.warn('[Rec\'d Extension Auth] Invalid or expired token:', error?.message);
      return null;
    }

    return { user, supabase };
  } catch (err) {
    console.error('[Rec\'d Extension Auth] Exception during auth check:', err);
    return null;
  }
}
