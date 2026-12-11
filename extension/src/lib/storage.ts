import { UserProfile } from './types';

const KEYS = {
  ACCESS_TOKEN: 'recd_access_token',
  REFRESH_TOKEN: 'recd_refresh_token',
  EXPIRES_AT: 'recd_token_expires_at',
  PROFILE: 'recd_user_profile',
  DRAFTS: 'recd_drafts',
  LAST_DETECTED_TITLE: 'recd_last_detected_title',
};

export interface AuthTokens {
  accessToken: string;
  refreshToken?: string;
  expiresAt?: number;
}

export interface FormDraft {
  titleId: string;
  rating?: number;
  stamp?: string;
  shortVerdict?: string;
  visibility?: 'public' | 'private' | 'crew';
  recipientUserId?: string;
  groupId?: string;
  reason?: string;
  confidenceScore?: number;
  moodTags?: string[];
  timestamp: number;
}

export async function getStoredTokens(): Promise<AuthTokens | null> {
  const data = await chrome.storage.local.get([
    KEYS.ACCESS_TOKEN,
    KEYS.REFRESH_TOKEN,
    KEYS.EXPIRES_AT,
  ]);

  if (!data[KEYS.ACCESS_TOKEN]) return null;

  return {
    accessToken: data[KEYS.ACCESS_TOKEN],
    refreshToken: data[KEYS.REFRESH_TOKEN],
    expiresAt: data[KEYS.EXPIRES_AT],
  };
}

export async function setStoredTokens(tokens: AuthTokens): Promise<void> {
  await chrome.storage.local.set({
    [KEYS.ACCESS_TOKEN]: tokens.accessToken,
    [KEYS.REFRESH_TOKEN]: tokens.refreshToken,
    [KEYS.EXPIRES_AT]: tokens.expiresAt,
  });
}

export async function clearStoredTokens(): Promise<void> {
  await chrome.storage.local.remove([
    KEYS.ACCESS_TOKEN,
    KEYS.REFRESH_TOKEN,
    KEYS.EXPIRES_AT,
    KEYS.PROFILE,
  ]);
}

export async function getCachedProfile(): Promise<UserProfile | null> {
  const data = await chrome.storage.local.get(KEYS.PROFILE);
  return data[KEYS.PROFILE] || null;
}

export async function setCachedProfile(profile: UserProfile): Promise<void> {
  await chrome.storage.local.set({ [KEYS.PROFILE]: profile });
}

export async function saveDraft(titleId: string, draft: Partial<FormDraft>): Promise<void> {
  const data = await chrome.storage.local.get(KEYS.DRAFTS);
  const drafts: Record<string, FormDraft> = data[KEYS.DRAFTS] || {};
  
  drafts[titleId] = {
    ...drafts[titleId],
    ...draft,
    titleId,
    timestamp: Date.now(),
  };

  await chrome.storage.local.set({ [KEYS.DRAFTS]: drafts });
}

export async function getDraft(titleId: string): Promise<FormDraft | null> {
  const data = await chrome.storage.local.get(KEYS.DRAFTS);
  const drafts: Record<string, FormDraft> = data[KEYS.DRAFTS] || {};
  const draft = drafts[titleId];
  if (!draft) return null;

  // Expire drafts older than 48 hours
  if (Date.now() - draft.timestamp > 48 * 60 * 60 * 1000) {
    delete drafts[titleId];
    await chrome.storage.local.set({ [KEYS.DRAFTS]: drafts });
    return null;
  }

  return draft;
}

export async function clearDraft(titleId: string): Promise<void> {
  const data = await chrome.storage.local.get(KEYS.DRAFTS);
  const drafts: Record<string, FormDraft> = data[KEYS.DRAFTS] || {};
  delete drafts[titleId];
  await chrome.storage.local.set({ [KEYS.DRAFTS]: drafts });
}
