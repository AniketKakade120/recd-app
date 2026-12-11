import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config';
import { getStoredTokens, setStoredTokens, clearStoredTokens, AuthTokens } from './storage';

export async function loginWithGoogle(): Promise<AuthTokens> {
  // Use Chrome's identity redirect URL: https://<extension-id>.chromiumapp.org/
  const redirectUrl = chrome.identity.getRedirectURL();

  const authUrl = new URL(`${SUPABASE_URL}/auth/v1/authorize`);
  authUrl.searchParams.set('provider', 'google');
  authUrl.searchParams.set('redirect_to', redirectUrl);
  authUrl.searchParams.set('prompt', 'select_account');
  authUrl.searchParams.set('apikey', SUPABASE_ANON_KEY);

  return new Promise((resolve, reject) => {
    chrome.identity.launchWebAuthFlow(
      {
        url: authUrl.toString(),
        interactive: true,
      },
      async (responseUrl) => {
        if (chrome.runtime.lastError || !responseUrl) {
          const rawErr = chrome.runtime.lastError?.message || 'Authentication cancelled by user';
          if (rawErr.includes('Only one web auth flow is allowed')) {
            return reject(new Error('A sign-in window is already active in Chrome. Please approve the prompt at the top of your browser or reload the extension.'));
          }
          return reject(new Error(rawErr));
        }

        try {
          // Parse hash or query parameters from callback URL
          const parsedUrl = new URL(responseUrl);
          const hashParams = new URLSearchParams(parsedUrl.hash.replace(/^#/, ''));
          const queryParams = parsedUrl.searchParams;

          const accessToken = hashParams.get('access_token') || queryParams.get('access_token');
          const refreshToken = hashParams.get('refresh_token') || queryParams.get('refresh_token');
          const expiresIn = hashParams.get('expires_in') || queryParams.get('expires_in');

          if (accessToken) {
            const expiresAt = expiresIn ? Date.now() + parseInt(expiresIn, 10) * 1000 : Date.now() + 3600 * 1000;
            const tokens: AuthTokens = {
              accessToken,
              refreshToken: refreshToken || undefined,
              expiresAt,
            };
            await setStoredTokens(tokens);
            return resolve(tokens);
          }

          // If auth code returned instead (PKCE)
          const code = queryParams.get('code') || hashParams.get('code');
          if (code) {
            const tokenRes = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=pkce`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                apikey: SUPABASE_ANON_KEY,
              },
              body: JSON.stringify({ auth_code: code }),
            });

            if (tokenRes.ok) {
              const data = await tokenRes.json();
              const tokens: AuthTokens = {
                accessToken: data.access_token,
                refreshToken: data.refresh_token,
                expiresAt: Date.now() + (data.expires_in || 3600) * 1000,
              };
              await setStoredTokens(tokens);
              return resolve(tokens);
            }
          }

          reject(new Error('Failed to retrieve authentication tokens from callback'));
        } catch (err) {
          reject(err);
        }
      }
    );
  });
}

export async function refreshSession(): Promise<string | null> {
  const currentTokens = await getStoredTokens();
  if (!currentTokens?.refreshToken) return null;

  try {
    const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: SUPABASE_ANON_KEY,
      },
      body: JSON.stringify({ refresh_token: currentTokens.refreshToken }),
    });

    if (!res.ok) {
      console.warn('[Rec\'d Extension Auth] Token refresh failed:', res.status);
      await clearStoredTokens();
      return null;
    }

    const data = await res.json();
    const updated: AuthTokens = {
      accessToken: data.access_token,
      refreshToken: data.refresh_token || currentTokens.refreshToken,
      expiresAt: Date.now() + (data.expires_in || 3600) * 1000,
    };

    await setStoredTokens(updated);
    return updated.accessToken;
  } catch (e) {
    console.error('[Rec\'d Extension Auth] Error refreshing token:', e);
    return null;
  }
}

export async function getValidAccessToken(): Promise<string | null> {
  const tokens = await getStoredTokens();
  if (!tokens?.accessToken) return null;

  // If token expires in less than 5 minutes, refresh it now
  if (tokens.expiresAt && tokens.expiresAt - Date.now() < 5 * 60 * 1000) {
    const refreshed = await refreshSession();
    return refreshed || tokens.accessToken;
  }

  return tokens.accessToken;
}

export async function logout(): Promise<void> {
  await clearStoredTokens();
}

/**
 * Attempts to read an existing Supabase session directly from an open Rec'd Club web tab
 * or cookies (either https://recdclub.in or http://localhost:3000).
 */
export async function syncSessionFromWebTab(): Promise<AuthTokens | null> {
  if (typeof chrome === 'undefined') {
    return null;
  }

  // Strategy 1: Read session directly from chrome.cookies via URL matching host_permissions
  if (chrome.cookies) {
    const targetUrls = [
      'https://recdclub.in',
      'https://recdclub.in/home',
      'https://www.recdclub.in',
      'http://localhost:3000',
    ];

    for (const targetUrl of targetUrls) {
      try {
        const cookies = await chrome.cookies.getAll({ url: targetUrl });
        const authCookies = cookies
          .filter(c => c.name.includes('auth-token') || (c.name.startsWith('sb-') && c.name.includes('token')))
          .sort((a, b) => {
            const aM = a.name.match(/\.(\d+)$/);
            const bM = b.name.match(/\.(\d+)$/);
            if (aM && bM) return parseInt(aM[1], 10) - parseInt(bM[1], 10);
            return a.name.localeCompare(b.name);
          });

        if (authCookies.length > 0) {
          let combined = authCookies.map(c => c.value).join('');
          if (combined.startsWith('base64-')) {
            try {
              combined = atob(combined.replace('base64-', ''));
            } catch (_) {}
          } else {
            try {
              combined = decodeURIComponent(combined);
            } catch (_) {}
          }

          try {
            const parsed = JSON.parse(combined);
            const accessToken = Array.isArray(parsed)
              ? parsed[0]
              : (parsed.access_token || parsed.token || parsed?.currentSession?.access_token);
            const refreshToken = Array.isArray(parsed)
              ? parsed[1]
              : (parsed.refresh_token || parsed?.currentSession?.refresh_token);

            if (accessToken) {
              const tokens: AuthTokens = {
                accessToken,
                refreshToken: refreshToken || undefined,
                expiresAt: parsed.expires_at ? parsed.expires_at * 1000 : Date.now() + 3600 * 1000,
              };
              await setStoredTokens(tokens);
              console.log('[Rec\'d Extension Auth] Synced tokens from cookies successfully.');
              return tokens;
            }
          } catch (_) {}
        }
      } catch (cookieErr) {
        console.warn('[Rec\'d Extension Auth] Cookie check error for URL', targetUrl, cookieErr);
      }
    }
  }

  // Strategy 2: Query tabs and inspect document.cookie + localStorage
  if (chrome.tabs && chrome.scripting) {
    try {
      const tabs = await chrome.tabs.query({});
      const targetTabs = tabs.filter(
        t => t.id && t.url && (t.url.includes('recdclub.in') || t.url.includes('localhost:3000'))
      );

      for (const tab of targetTabs) {
        if (!tab.id) continue;
        try {
          const results = await chrome.scripting.executeScript({
            target: { tabId: tab.id },
            func: () => {
              // A. Check document.cookie
              try {
                const cookieString = document.cookie || '';
                const parts = cookieString.split(';').map(c => c.trim());
                const authParts = parts
                  .filter(c => c.includes('auth-token') || (c.startsWith('sb-') && c.includes('token')))
                  .sort((a, b) => {
                    const aName = a.split('=')[0];
                    const bName = b.split('=')[0];
                    const aM = aName.match(/\.(\d+)$/);
                    const bM = bName.match(/\.(\d+)$/);
                    if (aM && bM) return parseInt(aM[1], 10) - parseInt(bM[1], 10);
                    return aName.localeCompare(bName);
                  });

                if (authParts.length > 0) {
                  let full = authParts.map(c => {
                    const eq = c.indexOf('=');
                    return eq !== -1 ? c.substring(eq + 1) : '';
                  }).join('');

                  if (full.startsWith('base64-')) {
                    try { full = atob(full.replace('base64-', '')); } catch (_) {}
                  } else {
                    try { full = decodeURIComponent(full); } catch (_) {}
                  }

                  try {
                    const obj = JSON.parse(full);
                    if (obj) return obj;
                  } catch (_) {}
                }
              } catch (_) {}

              // B. Check localStorage
              try {
                for (let i = 0; i < localStorage.length; i++) {
                  const key = localStorage.key(i);
                  if (key && (key.includes('auth-token') || key.includes('supabase.auth.token') || key.startsWith('sb-'))) {
                    try {
                      const raw = localStorage.getItem(key);
                      if (raw) return JSON.parse(raw);
                    } catch (_) {}
                  }
                }
              } catch (_) {}

              return null;
            }
          });

          const session = results?.[0]?.result;
          if (session) {
            const accessToken = Array.isArray(session)
              ? session[0]
              : (session.access_token || session.token || session?.currentSession?.access_token);
            const refreshToken = Array.isArray(session)
              ? session[1]
              : (session.refresh_token || session?.currentSession?.refresh_token);

            if (accessToken) {
              const tokens: AuthTokens = {
                accessToken,
                refreshToken: refreshToken || undefined,
                expiresAt: session.expires_at ? session.expires_at * 1000 : Date.now() + 3600 * 1000,
              };
              await setStoredTokens(tokens);
              console.log('[Rec\'d Extension Auth] Synced tokens from web tab successfully.');
              return tokens;
            }
          }
        } catch (tabErr) {
          console.warn('[Rec\'d Extension Auth] Tab script execution failed for tab', tab.id, tabErr);
        }
      }
    } catch (tabQueryErr) {
      console.warn('[Rec\'d Extension Auth] Tab query error:', tabQueryErr);
    }
  }

  return null;
}
