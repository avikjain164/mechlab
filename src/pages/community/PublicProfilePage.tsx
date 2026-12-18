import { useQuery } from '@tanstack/react-query';
import { User } from 'lucide-react';
import { useParams } from 'react-router';
import { AchievementGrid } from '@/components/achievements/AchievementGrid';
import { PageTitle } from '@/components/layout/PageTitle';
import { Callout } from '@/components/ui/Callout';
import { PageHero } from '@/components/ui/PageHero';
import { Panel, PanelBody, PanelHeader } from '@/components/ui/Panel';
import { Skeleton } from '@/components/ui/States';
import { useAuth } from '@/contexts/auth-context';
import { NotFoundContent } from '@/pages/NotFoundPage';

/** Public profile: approved fields only, and only for users who opted in. */
export function PublicProfilePage() {
  const { username = '' } = useParams();
  const auth = useAuth();
  const enabled = auth.status !== 'disabled' && auth.status !== 'loading';
  const q = useQuery({
    queryKey: ['public-profile', username],
    enabled,
    queryFn: async () =>
      (await import('@/services/supabase/publicData')).fetchPublicProfile(username),
  });
  if (auth.status === 'disabled') return <NotFoundContent />;
  if (q.isPending)
    return (
      <div className="container-app py-8">
        <Skeleton className="h-48" />
      </div>
    );
  if (q.isError)
    return (
      <div className="container-app py-8">
        <Callout variant="danger">{(q.error as Error).message}</Callout>
      </div>
    );
  if (!q.data) return <NotFoundContent />;
  const p = q.data;
  return (
    <div className="container-app flex flex-col gap-6 py-6 sm:py-8">
      <PageTitle title={p.displayName} />
      <PageHero
        eyebrow={`@${p.username}`}
        icon={User}
        tone="violet"
        title={p.displayName}
        description={`Member since ${new Date(p.memberSince).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}`}
        facts={[
          { label: 'Points', value: p.points },
          { label: 'Challenges solved', value: p.challengesCompleted },
          { label: 'Achievements', value: p.achievements.length },
        ]}
      />
      <Panel aria-labelledby="public-achievements">
        <PanelHeader id="public-achievements" title="Achievements" />
        <PanelBody className="pt-4">
          {p.achievements.length ? (
            <AchievementGrid unlocked={p.achievements} showLocked={false} />
          ) : (
            <p className="text-sm text-fg-muted">No achievements yet.</p>
          )}
        </PanelBody>
      </Panel>
    </div>
  );
}
