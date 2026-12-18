import { HardDrive, KeyRound, LogIn, Settings, ShieldCheck, Trash2, UserRound } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { PageTitle } from '@/components/layout/PageTitle';
import { Toggle } from '@/components/simulations/controls';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Callout } from '@/components/ui/Callout';
import { Dialog, DialogClose, DialogContent, DialogHeader } from '@/components/ui/Dialog';
import { Field, Input } from '@/components/ui/Field';
import { PageHero } from '@/components/ui/PageHero';
import { Panel, PanelBody, PanelHeader } from '@/components/ui/Panel';
import { useToast } from '@/components/ui/toast-context';
import {
  EDUCATION_LEVELS,
  useAuth,
  type EducationLevel,
  type Profile,
} from '@/contexts/auth-context';
import { useRepository } from '@/contexts/repository-context';
import { USERNAME_RULE, validatePassword } from '@/pages/auth/validation';

export function SettingsPage() {
  const auth = useAuth();
  const repo = useRepository();
  return (
    <div className="container-app flex flex-col gap-6 py-6 sm:py-8">
      <PageTitle title="Settings" />
      <PageHero
        eyebrow="You"
        icon={Settings}
        tone="blue"
        title="Settings"
        description="Your profile, privacy and account security."
      />
      {auth.status === 'signed-in' && auth.profile ? (
        <div className="grid gap-6 xl:grid-cols-2">
          <ProfileForm
            key={auth.profile.username + auth.profile.displayName}
            profile={auth.profile}
          />
          <div className="flex flex-col gap-6">
            <PrivacyPanel profile={auth.profile} />
            <PasswordPanel />
          </div>
        </div>
      ) : repo.mode === 'local' ? (
        <LocalDataPanel />
      ) : (
        <Panel className="p-6">
          <p className="text-sm text-fg-muted">
            Sign in to manage your profile, privacy and password.
          </p>
          <ButtonLink
            to="/login?next=/settings"
            className="mt-4"
            leadingIcon={<LogIn aria-hidden="true" />}
          >
            Sign in
          </ButtonLink>
        </Panel>
      )}
    </div>
  );
}

function ProfileForm({ profile }: { profile: Profile }) {
  const auth = useAuth();
  const { notify } = useToast();
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [username, setUsername] = useState(profile.username);
  const [level, setLevel] = useState<string>(profile.educationLevel ?? '');
  const [errors, setErrors] = useState<{ displayName?: string; username?: string; form?: string }>(
    {},
  );
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const u = username.trim().toLowerCase();
    const next: typeof errors = {};
    if (!displayName.trim() || displayName.trim().length > 50)
      next.displayName = 'Enter a display name of up to 50 characters.';
    if (!USERNAME_RULE.test(u))
      next.username = 'Use 3–24 lowercase letters, numbers or underscores.';
    setErrors(next);
    if (Object.keys(next).length) return;
    setBusy(true);
    try {
      if (u !== profile.username && !(await auth.isUsernameAvailable(u))) {
        setErrors({ username: 'That username is taken.' });
        return;
      }
      await auth.updateProfile({
        displayName,
        username: u,
        educationLevel: (level || null) as EducationLevel | null,
      });
      notify({ title: 'Profile saved', variant: 'success' });
    } catch (err) {
      setErrors({ form: (err as Error).message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Panel aria-labelledby="profile-settings">
      <PanelHeader
        id="profile-settings"
        title="Profile"
        icon={<UserRound />}
        description="Your username and display name can appear on the leaderboard. Your email never does."
      />
      <PanelBody>
        <form onSubmit={submit} noValidate className="flex flex-col gap-4">
          {errors.form ? (
            <Callout variant="danger" live>
              {errors.form}
            </Callout>
          ) : null}
          <Field label="Display name" required error={errors.displayName}>
            {(c) => (
              <Input
                {...c}
                maxLength={50}
                value={displayName}
                onChange={(e) => setDisplayName(e.currentTarget.value)}
              />
            )}
          </Field>
          <Field label="Username" required error={errors.username}>
            {(c) => (
              <Input
                {...c}
                maxLength={24}
                autoCapitalize="none"
                spellCheck={false}
                value={username}
                onChange={(e) => setUsername(e.currentTarget.value)}
              />
            )}
          </Field>
          <Field label="Education level">
            {(c) => (
              <select
                {...c}
                value={level}
                onChange={(e) => setLevel(e.currentTarget.value)}
                className="h-10 w-full rounded-md border border-control bg-well px-3 text-sm text-fg outline-none hover:border-control-hover focus-visible:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
              >
                <option value="">Prefer not to say</option>
                {EDUCATION_LEVELS.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.label}
                  </option>
                ))}
              </select>
            )}
          </Field>
          <Button type="submit" loading={busy} className="self-start">
            Save profile
          </Button>
        </form>
      </PanelBody>
    </Panel>
  );
}

function PrivacyPanel({ profile }: { profile: Profile }) {
  const auth = useAuth();
  const { notify } = useToast();
  return (
    <Panel aria-labelledby="privacy-settings">
      <PanelHeader id="privacy-settings" title="Privacy" icon={<ShieldCheck />} />
      <PanelBody className="pt-3">
        <Toggle
          label="Show me on the leaderboard"
          description="When on, your username, display name, points and achievements are public. When off, your public profile is hidden too."
          checked={profile.showOnLeaderboard}
          onChange={(checked) =>
            void auth
              .updateProfile({ showOnLeaderboard: checked })
              .then(() =>
                notify({
                  title: checked ? 'You’re on the leaderboard' : 'Hidden from the leaderboard',
                  variant: 'success',
                }),
              )
              .catch((e: Error) =>
                notify({
                  title: 'Couldn’t update privacy',
                  description: e.message,
                  variant: 'error',
                }),
              )
          }
        />
      </PanelBody>
    </Panel>
  );
}

function PasswordPanel() {
  const auth = useAuth();
  const { notify } = useToast();
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const problem = validatePassword(password);
    setError(problem);
    if (problem) return;
    setBusy(true);
    try {
      await auth.updatePassword(password);
      setPassword('');
      notify({ title: 'Password updated', variant: 'success' });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <Panel aria-labelledby="password-settings">
      <PanelHeader id="password-settings" title="Password" icon={<KeyRound />} />
      <PanelBody>
        <form onSubmit={submit} noValidate className="flex flex-col gap-4">
          <Field
            label="New password"
            error={error}
            hint="At least 8 characters, with a letter and a number."
          >
            {(c) => (
              <Input
                {...c}
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.currentTarget.value)}
              />
            )}
          </Field>
          <Button type="submit" variant="secondary" loading={busy} className="self-start">
            Change password
          </Button>
        </form>
      </PanelBody>
    </Panel>
  );
}

function LocalDataPanel() {
  const repo = useRepository();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { notify } = useToast();
  const [open, setOpen] = useState(false);
  return (
    <Panel aria-labelledby="local-data">
      <PanelHeader
        id="local-data"
        title="Data in this browser"
        icon={<HardDrive />}
        description="Accounts aren’t enabled on this deployment, so everything you do is stored in this browser only."
      />
      <PanelBody>
        <Button
          variant="danger"
          leadingIcon={<Trash2 aria-hidden="true" />}
          onClick={() => setOpen(true)}
        >
          Erase local data
        </Button>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent>
            <DialogHeader
              title="Erase all local data?"
              description="This deletes your activity, saved work, challenge progress, points and achievements from this browser. It can’t be undone."
            />
            <div className="flex justify-end gap-2 p-5">
              <DialogClose asChild>
                <Button variant="ghost">Cancel</Button>
              </DialogClose>
              <Button
                variant="danger"
                onClick={() =>
                  void repo.clearLocalData?.().then(async () => {
                    setOpen(false);
                    await queryClient.invalidateQueries();
                    notify({ title: 'Local data erased', variant: 'success' });
                    navigate('/dashboard');
                  })
                }
              >
                Erase everything
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </PanelBody>
    </Panel>
  );
}
