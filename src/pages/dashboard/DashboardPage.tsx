import { Calculator, LayoutDashboard, Target } from 'lucide-react';
import {
  ActivityPanel,
  DailyChallengePanel,
  LearningProgressPanel,
  RecommendedPanel,
} from '@/components/dashboard/DashboardPanels';
import { StartHere } from '@/components/dashboard/StartHere';
import { StatStrip } from '@/components/dashboard/StatStrip';
import { PageTitle } from '@/components/layout/PageTitle';
import { ButtonLink } from '@/components/ui/Button';
import { Callout } from '@/components/ui/Callout';
import { PageHero } from '@/components/ui/PageHero';
import { useAuth } from '@/contexts/auth-context';
import { Reveal } from '@/components/ui/Reveal';
import { useRepository } from '@/contexts/repository-context';
import { useStats } from '@/hooks/useData';

/**
 * Dashboard (workspace override). Every number comes from the repository: browser storage in
 * local mode, the user's account when signed in. Empty states guide new users.
 */
export function DashboardPage() {
  const repo = useRepository();
  const stats = useStats();
  const { profile } = useAuth();
  const name = profile?.displayName?.split(' ')[0];
  return (
    <div className="container-app flex flex-col gap-6 py-6 sm:py-8">
      <PageTitle title="Dashboard" />
      <PageHero
        eyebrow="Workspace"
        icon={LayoutDashboard}
        tone="blue"
        title={name ? `Welcome back, ${name}` : 'Welcome to MechLab'}
        description="Your engineering workspace. Run a calculation, explore a simulation or test what you know."
        actions={
          <>
            <ButtonLink
              to="/challenges"
              variant="secondary"
              leadingIcon={<Target aria-hidden="true" />}
            >
              Challenges
            </ButtonLink>
            <ButtonLink to="/calculators" leadingIcon={<Calculator aria-hidden="true" />}>
              Open calculators
            </ButtonLink>
          </>
        }
      />

      {repo.mode === 'local' ? (
        <Callout title="You’re in local mode">
          Your activity, saved work and points are kept in this browser only. They aren’t synced to
          an account, and clearing this browser’s data erases them.
          {repo.persistent
            ? null
            : ' This browser is blocking storage, so everything resets when you reload.'}
        </Callout>
      ) : null}

      <Reveal>
        <StatStrip stats={stats.data} mode={repo.mode} loading={stats.isPending} />
      </Reveal>

      <div className="grid gap-6 xl:grid-cols-12">
        <div className="flex min-w-0 flex-col gap-6 xl:col-span-8">
          <Reveal delay={60}>
            <StartHere stats={stats.data} />
          </Reveal>
          <Reveal delay={120}>
            <ActivityPanel />
          </Reveal>
        </div>
        <div className="grid min-w-0 content-start gap-6 md:grid-cols-2 xl:col-span-4 xl:grid-cols-1">
          <Reveal delay={90}>
            <DailyChallengePanel />
          </Reveal>
          <Reveal delay={150}>
            <LearningProgressPanel />
          </Reveal>
          <Reveal delay={210} className="md:col-span-2 xl:col-span-1">
            <RecommendedPanel />
          </Reveal>
        </div>
      </div>
    </div>
  );
}
