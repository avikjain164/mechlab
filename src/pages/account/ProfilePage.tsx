import { CalendarDays, ExternalLink, GraduationCap, LogIn, Settings, User } from 'lucide-react';
import { AchievementGrid } from '@/components/achievements/AchievementGrid';
import { PageTitle } from '@/components/layout/PageTitle';
import { ButtonLink } from '@/components/ui/Button';
import { PageHero } from '@/components/ui/PageHero';
import { Panel, PanelBody, PanelHeader } from '@/components/ui/Panel';
import { Skeleton } from '@/components/ui/States';
import { ACHIEVEMENTS } from '@/content/achievements';
import { EDUCATION_LEVELS, useAuth } from '@/contexts/auth-context';
import { useRepository } from '@/contexts/repository-context';
import { useAchievements, useStats } from '@/hooks/useData';

export function ProfilePage() {
  const auth = useAuth();
  const repo = useRepository();
  const stats = useStats();
  const achievements = useAchievements();
  const profile = auth.profile;
  const s = stats.data;

  const title = profile ? profile.displayName : repo.mode === 'local' ? 'Your progress' : 'Profile';
  const level = EDUCATION_LEVELS.find((l) => l.id === profile?.educationLevel)?.label;

  return (
    <div className="container-app flex flex-col gap-6 py-6 sm:py-8">
      <PageTitle title="Profile" />
      <PageHero
        eyebrow={profile ? `@${profile.username}` : 'You'}
        icon={User}
        tone="violet"
        title={title}
        description={
          profile
            ? undefined
            : repo.mode === 'local'
              ? 'Local mode: progress and achievements are stored in this browser only.'
              : 'Sign in to build a profile with points, solved challenges and achievements.'
        }
        facts={
          repo.mode === 'guest' || !s
            ? undefined
            : [
                { label: 'Points', value: s.points },
                { label: 'Challenges solved', value: s.challengesCompleted },
                { label: 'Articles opened', value: s.articlesRead },
                {
                  label: 'Achievements',
                  value: `${achievements.data?.length ?? 0} / ${ACHIEVEMENTS.length}`,
                },
              ]
        }
        actions={
          repo.mode === 'guest' ? (
            <ButtonLink to="/login?next=/profile" leadingIcon={<LogIn aria-hidden="true" />}>
              Sign in
            </ButtonLink>
          ) : profile ? (
            <>
              {profile.showOnLeaderboard ? (
                <ButtonLink
                  to={`/u/${profile.username}`}
                  variant="ghost"
                  leadingIcon={<ExternalLink aria-hidden="true" />}
                >
                  Public profile
                </ButtonLink>
              ) : null}
              <ButtonLink
                to="/settings"
                variant="secondary"
                leadingIcon={<Settings aria-hidden="true" />}
              >
                Edit profile
              </ButtonLink>
            </>
          ) : null
        }
      >
        {profile ? (
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm text-fg-muted">
            {level ? (
              <span className="flex items-center gap-1.5">
                <GraduationCap aria-hidden="true" className="size-4" /> {level}
              </span>
            ) : null}
            <span className="flex items-center gap-1.5">
              <CalendarDays aria-hidden="true" className="size-4" /> Member since{' '}
              {new Date(profile.createdAt).toLocaleDateString(undefined, {
                month: 'long',
                year: 'numeric',
              })}
            </span>
          </div>
        ) : null}
      </PageHero>

      {repo.mode === 'guest' ? null : (
        <Panel aria-labelledby="achievements-heading">
          <PanelHeader
            id="achievements-heading"
            title="Achievements"
            description="Earned automatically as you use MechLab."
          />
          <PanelBody className="pt-4">
            {achievements.isPending || !s ? (
              <Skeleton className="h-32" />
            ) : (
              <AchievementGrid unlocked={achievements.data ?? []} stats={s} />
            )}
          </PanelBody>
        </Panel>
      )}
    </div>
  );
}
