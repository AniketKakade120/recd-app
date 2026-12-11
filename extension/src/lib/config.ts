/**
 * Global configuration for Rec'd Club Companion extension.
 */

// Production domain is https://recdclub.in
export const APP_BASE_URL = 'https://recdclub.in';

// In development, you can switch or override via chrome.storage.local key 'recd_api_base_override'
export const DEV_APP_BASE_URL = 'http://localhost:3000';

// Supabase project credentials for OAuth PKCE flow
export const SUPABASE_URL = 'https://jhophllmyiucnsecgeky.supabase.co';
export const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Impob3BobGxteWl1Y25zZWNnZWt5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzgxMTkxNjYsImV4cCI6MjA5MzY5NTE2Nn0.qSqHvbHnDT1vgKbPnvJAmnA1ejCCAXQt4NVUXTwlm3Q';

export async function getApiBaseUrl(): Promise<string> {
  if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
    const data = await chrome.storage.local.get('recd_api_base_override');
    if (data.recd_api_base_override) {
      return data.recd_api_base_override;
    }
  }
  return APP_BASE_URL;
}
