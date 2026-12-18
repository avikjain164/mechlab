/**
 * Runtime configuration derived from Vite environment variables.
 *
 * MechLab runs in one of two modes:
 *  - `local`:     no backend configured. Every tool works; nothing is stored or synced.
 *  - `connected`: Supabase URL + publishable key present and valid.
 *
 * Security: every `VITE_*` variable is embedded in the public JavaScript bundle. Only the
 * Supabase *publishable* (anon) key may ever be provided here. A service-role / secret key
 * is detected and rejected so the app refuses to use it, and the problem is logged loudly.
 */

export type AppMode = 'local' | 'connected';

export interface SupabaseConfig {
  url: string;
  publishableKey: string;
}

export interface AppConfig {
  mode: AppMode;
  supabase: SupabaseConfig | null;
  /** Human-readable reasons the configuration was rejected (empty when fine or absent). */
  problems: string[];
}

interface RawEnv {
  VITE_SUPABASE_URL?: string | undefined;
  VITE_SUPABASE_PUBLISHABLE_KEY?: string | undefined;
}

const isLocalHost = (host: string) => host === 'localhost' || host === '127.0.0.1';

function decodeJwtRole(token: string): string | null {
  const parts = token.split('.');
  if (parts.length !== 3 || !parts[1]) return null;
  try {
    const json = atob(parts[1].replace(/-/g, '+').replace(/_/g, '/'));
    const payload = JSON.parse(json) as { role?: unknown };
    return typeof payload.role === 'string' ? payload.role : null;
  } catch {
    return null;
  }
}

/** Returns a problem description when `key` must not be shipped to browsers. */
export function detectPrivilegedKey(key: string): string | null {
  if (key.startsWith('sb_secret_')) {
    return 'VITE_SUPABASE_PUBLISHABLE_KEY contains a Supabase SECRET key. Remove it immediately and rotate it in the Supabase dashboard.';
  }
  if (decodeJwtRole(key) === 'service_role') {
    return 'VITE_SUPABASE_PUBLISHABLE_KEY contains the service_role key. Remove it immediately and rotate it in the Supabase dashboard.';
  }
  return null;
}

export function resolveAppConfig(env: RawEnv): AppConfig {
  const url = env.VITE_SUPABASE_URL?.trim() ?? '';
  const key = env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() ?? '';

  if (!url && !key) return { mode: 'local', supabase: null, problems: [] };

  const problems: string[] = [];
  if (!url) problems.push('VITE_SUPABASE_URL is missing.');
  if (!key) problems.push('VITE_SUPABASE_PUBLISHABLE_KEY is missing.');

  if (url) {
    try {
      const parsed = new URL(url);
      const secure = parsed.protocol === 'https:';
      const localDev = parsed.protocol === 'http:' && isLocalHost(parsed.hostname);
      if (!secure && !localDev) problems.push('VITE_SUPABASE_URL must use https.');
    } catch {
      problems.push('VITE_SUPABASE_URL is not a valid URL.');
    }
  }

  if (key) {
    const privileged = detectPrivilegedKey(key);
    if (privileged) problems.push(privileged);
  }

  if (problems.length > 0) return { mode: 'local', supabase: null, problems };
  return { mode: 'connected', supabase: { url, publishableKey: key }, problems: [] };
}

export const appConfig: AppConfig = resolveAppConfig(import.meta.env);

if (appConfig.problems.length > 0) {
  // Surfaced in the console for developers; the UI shows local mode.
  console.error(`[MechLab] Supabase configuration ignored:\n- ${appConfig.problems.join('\n- ')}`);
}
