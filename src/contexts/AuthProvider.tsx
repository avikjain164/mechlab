import type { Session, SupabaseClient } from '@supabase/supabase-js';
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { appConfig } from '@/config/env';
import {
  AuthContext,
  DISABLED_AUTH,
  type AuthApi,
  type EducationLevel,
  type Profile,
} from './auth-context';

interface ProfileRow {
  id: string;
  username: string;
  display_name: string;
  education_level: EducationLevel | null;
  show_on_leaderboard: boolean;
  created_at: string;
}

const toProfile = (r: ProfileRow): Profile => ({
  id: r.id,
  username: r.username,
  displayName: r.display_name,
  educationLevel: r.education_level,
  showOnLeaderboard: r.show_on_leaderboard,
  createdAt: r.created_at,
});

async function loadClient(): Promise<{
  client: SupabaseClient;
  friendlyError: (e: unknown) => string;
}> {
  const mod = await import('@/services/supabase/client');
  return { client: mod.getSupabase(), friendlyError: mod.friendlyError };
}

/** Session + profile for the whole app. In local mode it provides a static "disabled" value. */
export function AuthProvider({ children }: { children: ReactNode }) {
  if (appConfig.mode !== 'connected') {
    return <AuthContext value={DISABLED_AUTH}>{children}</AuthContext>;
  }
  return <SupabaseAuthProvider>{children}</SupabaseAuthProvider>;
}

function SupabaseAuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [recovering, setRecovering] = useState(false);

  const fetchProfile = useCallback(async (userId: string) => {
    const { client } = await loadClient();
    const { data } = await client
      .from('profiles')
      .select('id, username, display_name, education_level, show_on_leaderboard, created_at')
      .eq('id', userId)
      .maybeSingle<ProfileRow>();
    setProfile(data ? toProfile(data) : null);
  }, []);

  useEffect(() => {
    let cancelled = false;
    let unsubscribe = () => {};
    void loadClient().then(({ client }) => {
      if (cancelled) return;
      const { data } = client.auth.onAuthStateChange((event, next) => {
        if (event === 'PASSWORD_RECOVERY') setRecovering(true);
        setSession(next);
        // Defer Supabase calls out of the auth callback (supabase-js deadlock guidance).
        if (next) setTimeout(() => void fetchProfile(next.user.id), 0);
        else setProfile(null);
      });
      unsubscribe = () => data.subscription.unsubscribe();
    });
    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [fetchProfile]);

  const value = useMemo<AuthApi>(() => {
    const run = async <T = unknown,>(
      task: (c: SupabaseClient) => PromiseLike<{ data?: unknown; error: unknown }>,
    ): Promise<T> => {
      const { client, friendlyError } = await loadClient();
      const { data, error } = await task(client);
      if (error) throw new Error(friendlyError(error));
      return data as T;
    };
    const userId = session?.user.id ?? null;
    return {
      status: session === undefined ? 'loading' : session ? 'signed-in' : 'signed-out',
      userId,
      profile,
      recovering,
      async signIn(email, password) {
        await run((c) => c.auth.signInWithPassword({ email: email.trim(), password }));
      },
      async signUp({ email, password, username, displayName, educationLevel }) {
        const data = await run<{ session: Session | null }>((c) =>
          c.auth.signUp({
            email: email.trim(),
            password,
            options: {
              emailRedirectTo: `${window.location.origin}/dashboard`,
              data: {
                username: username.toLowerCase(),
                display_name: displayName.trim(),
                education_level: educationLevel,
              },
            },
          }),
        );
        return { needsConfirmation: !data.session };
      },
      async signOut() {
        await run((c) => c.auth.signOut());
      },
      async requestPasswordReset(email) {
        await run((c) =>
          c.auth.resetPasswordForEmail(email.trim(), {
            redirectTo: `${window.location.origin}/update-password`,
          }),
        );
      },
      async updatePassword(password) {
        await run((c) => c.auth.updateUser({ password }));
        setRecovering(false);
      },
      async updateProfile(patch) {
        if (!userId) throw new Error('Sign in to change your profile.');
        const row: Partial<ProfileRow> = {};
        if (patch.username !== undefined) row.username = patch.username.toLowerCase();
        if (patch.displayName !== undefined) row.display_name = patch.displayName.trim();
        if (patch.educationLevel !== undefined) row.education_level = patch.educationLevel;
        if (patch.showOnLeaderboard !== undefined)
          row.show_on_leaderboard = patch.showOnLeaderboard;
        await run((c) => c.from('profiles').update(row).eq('id', userId));
        await fetchProfile(userId);
      },
      async isUsernameAvailable(username) {
        return run<boolean>((c) => c.rpc('is_username_available', { p_username: username }));
      },
    };
  }, [session, profile, recovering, fetchProfile]);

  return <AuthContext value={value}>{children}</AuthContext>;
}
