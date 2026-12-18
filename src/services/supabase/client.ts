import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { appConfig } from '@/config/env';

let client: SupabaseClient | null = null;

/** The browser Supabase client (publishable key only). Loaded lazily, so local mode never ships it. */
export function getSupabase(): SupabaseClient {
  if (!appConfig.supabase) throw new Error('Supabase is not configured.');
  client ??= createClient(appConfig.supabase.url, appConfig.supabase.publishableKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      flowType: 'pkce',
    },
  });
  return client;
}

/** Turn Supabase/PostgREST errors into sentences people can act on. Never echoes raw internals. */
export function friendlyError(error: unknown): string {
  const message =
    typeof error === 'object' && error && 'message' in error
      ? String((error as { message: unknown }).message)
      : '';
  const code =
    typeof error === 'object' && error && 'code' in error
      ? String((error as { code: unknown }).code)
      : '';
  if (/invalid login credentials/i.test(message))
    return 'That email and password don’t match an account.';
  if (/email not confirmed/i.test(message))
    return 'Confirm your email address first: check your inbox for the link.';
  if (/user already registered/i.test(message))
    return 'An account with that email already exists. Try signing in.';
  if (/password should be|weak password/i.test(message))
    return 'Choose a stronger password: at least 8 characters, mixing letters and numbers.';
  if (/rate limit|too many/i.test(message))
    return 'Too many attempts. Wait a moment and try again.';
  if (/duplicate key|profiles_username_key/i.test(message) || code === '23505')
    return 'That username is taken.';
  if (/limit reached/i.test(message)) return message;
  if (/failed to fetch|network/i.test(message))
    return 'Can’t reach the server. Check your connection and try again.';
  if (/sign in required|jwt|not authenticated/i.test(message))
    return 'Your session has ended. Sign in again.';
  return 'Something went wrong. Please try again.';
}
