import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useEffect, useState, type ReactNode } from 'react';
import { Spinner } from '@/components/ui/Spinner';
import { useAuth } from './auth-context';
import { LOCAL_STORAGE_KEY, LocalRepository } from '@/services/data/localRepository';
import type { ChallengeGrader, Repository } from '@/services/data/types';
import { RepositoryContext } from './repository-context';

/** One cache per provider instance: cached data must never outlive the session that owns it. */
const createQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: { staleTime: 30_000, retry: 1, refetchOnWindowFocus: false },
    },
  });

function browserStorage(): Storage | undefined {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}

/**
 * Answers are loaded only in local mode, and only when a challenge is graded. When the build has a
 * Supabase URL, Vite inlines it and this branch (and the answers chunk) is removed from the bundle:
 * account deployments never ship answers to browsers. (Verified by scripts/check-bundle.mjs.)
 */
const loadLocalGrader = async (): Promise<ChallengeGrader> => {
  if (import.meta.env.VITE_SUPABASE_URL)
    throw new Error('Local grading is disabled in account mode.');
  const { localGrader } = await import('@/content/challenges/localGrader');
  return localGrader;
};

function createLocalRepository(): Repository {
  return new LocalRepository({ storage: browserStorage(), loadGrader: loadLocalGrader });
}

/**
 * Provides the data repository and query cache to the workspace, chosen from configuration and
 * session: local (no backend), guest (signed out) or account (signed in). Each identity gets its
 * own query cache, so one user's data can never appear in another's session.
 */
export function DataProvider({ children }: { children: ReactNode }) {
  const auth = useAuth();
  const key = auth.status === 'signed-in' ? auth.userId : auth.status;
  const [state, setState] = useState<{
    key: string | null;
    repo: Repository | null;
    client: QueryClient;
  }>(
    // Local mode needs no network, so it starts ready (no loading flash).
    () =>
      auth.status === 'disabled'
        ? { key, repo: createLocalRepository(), client: createQueryClient() }
        : { key: null, repo: null, client: createQueryClient() },
  );

  useEffect(() => {
    if (auth.status === 'loading' || state.key === key) return;
    let cancelled = false;
    void (async () => {
      let repo: Repository;
      if (auth.status === 'disabled') repo = createLocalRepository();
      else {
        const [{ getSupabase }, { SupabaseRepository, GuestRepository }] = await Promise.all([
          import('@/services/supabase/client'),
          import('@/services/data/supabaseRepository'),
        ]);
        repo = auth.userId
          ? new SupabaseRepository(getSupabase(), auth.userId)
          : new GuestRepository(getSupabase());
      }
      if (!cancelled) setState({ key, repo, client: createQueryClient() });
    })();
    return () => {
      cancelled = true;
    };
  }, [auth.status, auth.userId, key, state.key]);

  const { repo, client } = state;

  // Keep tabs in sync: another tab writing local data invalidates our cached queries.
  useEffect(() => {
    if (repo?.mode !== 'local') return;
    const onStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === LOCAL_STORAGE_KEY) void client.invalidateQueries();
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [client, repo]);

  if (!repo || state.key !== key) {
    return (
      <div
        className="flex min-h-[50dvh] items-center justify-center"
        role="status"
        aria-label="Loading your workspace"
      >
        <Spinner size={24} />
      </div>
    );
  }

  return (
    <QueryClientProvider client={client}>
      <RepositoryContext value={repo}>{children}</RepositoryContext>
    </QueryClientProvider>
  );
}
