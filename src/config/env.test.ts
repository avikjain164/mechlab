import { describe, expect, it } from 'vitest';
import { detectPrivilegedKey, resolveAppConfig } from './env';

const jwt = (payload: object) =>
  ['eyJhbGciOiJIUzI1NiJ9', btoa(JSON.stringify(payload)).replace(/=+$/, ''), 'signature'].join('.');

describe('resolveAppConfig', () => {
  it('runs in local mode when nothing is configured', () => {
    expect(resolveAppConfig({})).toEqual({ mode: 'local', supabase: null, problems: [] });
  });

  it('connects with an https URL and a publishable key', () => {
    const config = resolveAppConfig({
      VITE_SUPABASE_URL: ' https://abc.supabase.co ',
      VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_123',
    });
    expect(config.mode).toBe('connected');
    expect(config.supabase).toEqual({
      url: 'https://abc.supabase.co',
      publishableKey: 'sb_publishable_123',
    });
  });

  it('accepts a legacy anon JWT', () => {
    const config = resolveAppConfig({
      VITE_SUPABASE_URL: 'https://abc.supabase.co',
      VITE_SUPABASE_PUBLISHABLE_KEY: jwt({ role: 'anon' }),
    });
    expect(config.mode).toBe('connected');
  });

  it('allows http only for a local Supabase stack', () => {
    expect(
      resolveAppConfig({
        VITE_SUPABASE_URL: 'http://127.0.0.1:54321',
        VITE_SUPABASE_PUBLISHABLE_KEY: 'k',
      }).mode,
    ).toBe('connected');
    const remote = resolveAppConfig({
      VITE_SUPABASE_URL: 'http://abc.supabase.co',
      VITE_SUPABASE_PUBLISHABLE_KEY: 'k',
    });
    expect(remote.mode).toBe('local');
    expect(remote.problems).toContain('VITE_SUPABASE_URL must use https.');
  });

  it('falls back to local mode when half-configured', () => {
    const config = resolveAppConfig({ VITE_SUPABASE_URL: 'https://abc.supabase.co' });
    expect(config.mode).toBe('local');
    expect(config.problems).toEqual(['VITE_SUPABASE_PUBLISHABLE_KEY is missing.']);
  });

  it('refuses service_role and secret keys', () => {
    for (const key of [jwt({ role: 'service_role' }), 'sb_secret_abc']) {
      const config = resolveAppConfig({
        VITE_SUPABASE_URL: 'https://abc.supabase.co',
        VITE_SUPABASE_PUBLISHABLE_KEY: key,
      });
      expect(config.mode).toBe('local');
      expect(config.supabase).toBeNull();
      expect(config.problems.join(' ')).toMatch(/rotate it/);
    }
  });
});

describe('detectPrivilegedKey', () => {
  it('ignores malformed tokens', () => {
    expect(detectPrivilegedKey('not.a.jwt')).toBeNull();
    expect(detectPrivilegedKey('plain')).toBeNull();
  });
});
