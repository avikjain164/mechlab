import { useQuery } from '@tanstack/react-query';
import { Crown, LogIn, Medal, Trophy } from 'lucide-react';
import { Link } from 'react-router';
import { PageTitle } from '@/components/layout/PageTitle';
import { ButtonLink } from '@/components/ui/Button';
import { Callout } from '@/components/ui/Callout';
import { PageHero } from '@/components/ui/PageHero';
import { EmptyState, Skeleton } from '@/components/ui/States';
import { useAuth } from '@/contexts/auth-context';
import { useStats } from '@/hooks/useData';
import { cn } from '@/lib/cn';

const MEDAL = ['text-hue-amber', 'text-fg-muted', 'text-hue-orange'];

export function LeaderboardPage() {
  const auth = useAuth();
  const enabled = auth.status !== 'disabled' && auth.status !== 'loading';
  const board = useQuery({
    queryKey: ['leaderboard'],
    enabled,
    queryFn: async () => (await import('@/services/supabase/publicData')).fetchLeaderboard(50),
  });
  const stats = useStats();

  return (
    <div className="container-app flex flex-col gap-6 py-6 sm:py-8">
      <PageTitle title="Leaderboard" />
      <PageHero
        eyebrow="Community"
        icon={Trophy}
        tone="amber"
        title="Leaderboard"
        description="Top challenge points. Only people who opted in appear, by username and display name; nobody’s email or private details are shown."
        actions={
          auth.status === 'signed-out' ? (
            <ButtonLink to="/login?next=/leaderboard" leadingIcon={<LogIn aria-hidden="true" />}>
              Sign in to compete
            </ButtonLink>
          ) : auth.status === 'signed-in' ? (
            <ButtonLink to="/settings" variant="ghost">
              {auth.profile?.showOnLeaderboard ? 'Leaderboard privacy' : 'Join the leaderboard'}
            </ButtonLink>
          ) : null
        }
      />

      {auth.status === 'disabled' ? (
        <Callout title="The leaderboard needs accounts">
          This deployment runs in local mode, so there are no accounts to rank. Your own points (
          {stats.data?.points ?? 0}) are on your profile.
        </Callout>
      ) : board.isPending ? (
        <Skeleton className="h-64" />
      ) : board.isError ? (
        <Callout variant="danger" title="Couldn’t load the leaderboard">
          {(board.error as Error).message}
        </Callout>
      ) : board.data.length === 0 ? (
        <EmptyState
          icon={<Medal />}
          title="No points on the board yet"
          description="Solve a challenge to be the first."
          action={
            <ButtonLink to="/challenges" size="sm">
              Browse challenges
            </ButtonLink>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-line surface-panel">
          <table className="w-full text-sm">
            <caption className="sr-only">Leaderboard by challenge points</caption>
            <thead className="border-b border-line bg-well/50 text-left text-xs text-fg-subtle">
              <tr>
                <th scope="col" className="w-16 px-4 py-3 font-medium sm:px-5">
                  Rank
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Student
                </th>
                <th scope="col" className="hidden px-4 py-3 text-right font-medium sm:table-cell">
                  Solved
                </th>
                <th scope="col" className="px-4 py-3 text-right font-medium sm:px-5">
                  Points
                </th>
              </tr>
            </thead>
            <tbody>
              {board.data.map((row) => {
                const me = row.username === auth.profile?.username;
                return (
                  <tr
                    key={row.username}
                    className={cn('border-b border-line last:border-b-0', me && 'bg-primary/8')}
                  >
                    <td className="px-4 py-3 font-mono tabular-nums sm:px-5">
                      <span className="flex items-center gap-1.5">
                        {row.rank <= 3 ? (
                          <Crown aria-hidden="true" className={cn('size-4', MEDAL[row.rank - 1])} />
                        ) : null}
                        {row.rank}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <Link to={`/u/${row.username}`} className="group inline-flex flex-col">
                        <span className="font-medium text-fg group-hover:text-primary-fg">
                          {row.displayName}
                          {me ? (
                            <span className="ml-2 text-xs font-normal text-primary-fg">You</span>
                          ) : null}
                        </span>
                        <span className="text-xs text-fg-subtle">@{row.username}</span>
                      </Link>
                    </td>
                    <td className="hidden px-4 py-3 text-right font-mono text-fg-muted tabular-nums sm:table-cell">
                      {row.challengesCompleted}
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-semibold text-fg tabular-nums sm:px-5">
                      {row.points}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
