import { CircleCheck, HardDrive, KeyRound, LogIn, MailCheck, UserPlus } from 'lucide-react';
import { useState, type FormEvent, type ReactNode } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router';
import { PageTitle } from '@/components/layout/PageTitle';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Callout } from '@/components/ui/Callout';
import { Field, Input } from '@/components/ui/Field';
import { ToneIcon } from '@/components/ui/ToneIcon';
import { EDUCATION_LEVELS, useAuth, type EducationLevel } from '@/contexts/auth-context';

import { EMAIL_RULE, USERNAME_RULE, validatePassword } from './validation';

/** Only internal paths are accepted as a post-login destination (no open redirects). */
function safeNext(next: string | null): string {
  return next && next.startsWith('/') && !next.startsWith('//') ? next : '/dashboard';
}

/* ---------------- layout ---------------- */

function AuthLayout({
  title,
  heading,
  description,
  icon,
  children,
  footer,
}: {
  title: string;
  heading: string;
  description: ReactNode;
  icon: typeof LogIn;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="container-page grid items-center gap-12 py-12 sm:py-16 lg:grid-cols-[1fr_28rem] lg:py-20">
      <PageTitle title={title} />
      <aside className="hidden lg:block" aria-label="Why create an account">
        <p className="eyebrow">Your MechLab account</p>
        <h2 className="mt-3 max-w-md text-3xl leading-tight font-semibold tracking-[-0.02em] text-balance text-fg">
          Keep your progress, wherever you study.
        </h2>
        <ul className="mt-8 flex max-w-md flex-col gap-5">
          {[
            {
              tone: 'orange' as const,
              icon: CircleCheck,
              t: 'Points verified on the server',
              d: 'Challenges are graded in the database, and points are awarded once.',
            },
            {
              tone: 'pink' as const,
              icon: KeyRound,
              t: 'Saved work that follows you',
              d: 'Calculations and simulation setups sync to your account.',
            },
            {
              tone: 'amber' as const,
              icon: UserPlus,
              t: 'Leaderboard on your terms',
              d: 'Appear by username only, or opt out at any time in settings.',
            },
          ].map((item) => (
            <li key={item.t} className="flex gap-4">
              <ToneIcon icon={item.icon} tone={item.tone} />
              <div>
                <p className="text-sm font-semibold text-fg">{item.t}</p>
                <p className="mt-0.5 text-sm text-fg-muted">{item.d}</p>
              </div>
            </li>
          ))}
        </ul>
      </aside>
      <div className="rounded-2xl w-full border border-line-strong surface-raised p-6 sm:p-8">
        <ToneIcon icon={icon} tone="blue" />
        <h1 className="mt-4 text-xl font-semibold tracking-[-0.01em] text-fg">{heading}</h1>
        <p className="mt-1.5 text-sm text-fg-muted">{description}</p>
        <div className="mt-6">{children}</div>
        {footer ? (
          <div className="mt-6 border-t border-line pt-5 text-sm text-fg-muted">{footer}</div>
        ) : null}
      </div>
    </div>
  );
}

/** Shown on auth routes when the deployment has no backend configured. */
function AccountsUnavailable({ title }: { title: string }) {
  return (
    <AuthLayout
      title={title}
      heading="Accounts aren’t enabled here"
      icon={HardDrive}
      description="This copy of MechLab runs in local mode: every tool works and your progress is kept in this browser only."
    >
      <div className="flex flex-col gap-2 sm:flex-row">
        <ButtonLink to="/dashboard" className="sm:flex-1">
          Continue in local mode
        </ButtonLink>
        <ButtonLink to="/" variant="ghost">
          Home
        </ButtonLink>
      </div>
    </AuthLayout>
  );
}

const inputClass = 'w-full';

/* ---------------- sign in ---------------- */

export function LoginPage() {
  const auth = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (auth.status === 'disabled') return <AccountsUnavailable title="Sign in" />;
  if (auth.status === 'signed-in') return <Navigate to={safeNext(params.get('next'))} replace />;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!EMAIL_RULE.test(email.trim()) || !password) {
      setError('Enter your email address and password.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await auth.signIn(email, password);
      navigate(safeNext(params.get('next')), { replace: true });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout
      title="Sign in"
      heading="Sign in to MechLab"
      icon={LogIn}
      description="Welcome back. Pick up where you left off."
      footer={
        <>
          New to MechLab?{' '}
          <Link to="/register" className="font-medium text-primary-fg hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        {error ? (
          <Callout variant="danger" live>
            {error}
          </Callout>
        ) : null}
        <Field label="Email" required>
          {(c) => (
            <Input
              {...c}
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.currentTarget.value)}
              className={inputClass}
            />
          )}
        </Field>
        <Field label="Password" required>
          {(c) => (
            <Input
              {...c}
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.currentTarget.value)}
              className={inputClass}
            />
          )}
        </Field>
        <div className="-mt-1 text-right">
          <Link to="/reset-password" className="text-sm text-primary-fg hover:underline">
            Forgot your password?
          </Link>
        </div>
        <Button type="submit" loading={busy} className="w-full">
          Sign in
        </Button>
      </form>
    </AuthLayout>
  );
}

/* ---------------- register ---------------- */

interface RegisterErrors {
  displayName?: string;
  username?: string;
  email?: string;
  password?: string;
  form?: string;
}

export function RegisterPage() {
  const auth = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    displayName: '',
    username: '',
    email: '',
    password: '',
    level: '',
  });
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [busy, setBusy] = useState(false);
  const [sentTo, setSentTo] = useState(false);

  if (auth.status === 'disabled') return <AccountsUnavailable title="Create account" />;
  if (auth.status === 'signed-in' && !sentTo) return <Navigate to="/dashboard" replace />;

  // Read the value during the event: React clears currentTarget before a state updater runs.
  const set = (key: keyof typeof form) => (e: { currentTarget: { value: string } }) => {
    const value = e.currentTarget.value;
    setForm((f) => ({ ...f, [key]: value }));
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const username = form.username.trim().toLowerCase();
    const next: RegisterErrors = {};
    if (!form.displayName.trim() || form.displayName.trim().length > 50)
      next.displayName = 'Enter a display name of up to 50 characters.';
    if (!USERNAME_RULE.test(username))
      next.username = 'Use 3–24 lowercase letters, numbers or underscores.';
    if (!EMAIL_RULE.test(form.email.trim())) next.email = 'Enter a valid email address.';
    const pw = validatePassword(form.password);
    if (pw) next.password = pw;
    setErrors(next);
    if (Object.keys(next).length) return;

    setBusy(true);
    try {
      if (!(await auth.isUsernameAvailable(username))) {
        setErrors({ username: 'That username is taken. Try another.' });
        return;
      }
      const { needsConfirmation } = await auth.signUp({
        email: form.email,
        password: form.password,
        username,
        displayName: form.displayName,
        educationLevel: (form.level || null) as EducationLevel | null,
      });
      if (needsConfirmation) setSentTo(true);
      else navigate('/dashboard', { replace: true });
    } catch (err) {
      setErrors({ form: (err as Error).message });
    } finally {
      setBusy(false);
    }
  };

  if (sentTo) {
    return (
      <AuthLayout
        title="Check your email"
        heading="Check your email"
        icon={MailCheck}
        description="We sent a confirmation link. Open it on this device to finish creating your account."
      >
        <ButtonLink to="/login" variant="secondary" className="w-full">
          Back to sign in
        </ButtonLink>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Create account"
      heading="Create your account"
      icon={UserPlus}
      description="Free. Your email stays private and is never shown to other users."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-primary-fg hover:underline">
            Sign in
          </Link>
        </>
      }
    >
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
              autoComplete="name"
              maxLength={50}
              value={form.displayName}
              onChange={set('displayName')}
              className={inputClass}
            />
          )}
        </Field>
        <Field
          label="Username"
          required
          error={errors.username}
          hint="Shown on the leaderboard. Lowercase letters, numbers and underscores."
        >
          {(c) => (
            <Input
              {...c}
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              maxLength={24}
              value={form.username}
              onChange={set('username')}
              className={inputClass}
            />
          )}
        </Field>
        <Field label="Email" required error={errors.email}>
          {(c) => (
            <Input
              {...c}
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={set('email')}
              className={inputClass}
            />
          )}
        </Field>
        <Field
          label="Password"
          required
          error={errors.password}
          hint="At least 8 characters, with a letter and a number."
        >
          {(c) => (
            <Input
              {...c}
              type="password"
              autoComplete="new-password"
              value={form.password}
              onChange={set('password')}
              className={inputClass}
            />
          )}
        </Field>
        <Field label="Education level" hint="Optional. Helps us suggest where to start.">
          {(c) => (
            <select
              {...c}
              value={form.level}
              onChange={set('level')}
              className="h-10 w-full rounded-md border border-control bg-well px-3 text-sm text-fg transition-ui outline-none hover:border-control-hover focus-visible:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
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
        <Button type="submit" loading={busy} className="w-full">
          Create account
        </Button>
      </form>
    </AuthLayout>
  );
}

/* ---------------- request reset ---------------- */

export function ResetPasswordPage() {
  const auth = useAuth();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  if (auth.status === 'disabled') return <AccountsUnavailable title="Reset password" />;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!EMAIL_RULE.test(email.trim())) {
      setError('Enter a valid email address.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await auth.requestPasswordReset(email);
      setSent(true);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout
      title="Reset password"
      heading="Reset your password"
      icon={KeyRound}
      description="Enter your account’s email and we’ll send a link to choose a new password."
      footer={
        <Link to="/login" className="font-medium text-primary-fg hover:underline">
          Back to sign in
        </Link>
      }
    >
      {sent ? (
        // Same message whether or not the address has an account (no account enumeration).
        <Callout variant="success" title="Check your email" live>
          If an account exists for that address, a reset link is on its way.
        </Callout>
      ) : (
        <form onSubmit={submit} noValidate className="flex flex-col gap-4">
          <Field label="Email" required error={error}>
            {(c) => (
              <Input
                {...c}
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.currentTarget.value)}
                className={inputClass}
              />
            )}
          </Field>
          <Button type="submit" loading={busy} className="w-full">
            Send reset link
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}

/* ---------------- set new password (from the email link) ---------------- */

export function UpdatePasswordPage() {
  const auth = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (auth.status === 'disabled') return <AccountsUnavailable title="Choose a new password" />;
  if (auth.status === 'signed-out') {
    return (
      <AuthLayout
        title="Link expired"
        heading="This reset link has expired"
        icon={KeyRound}
        description="Reset links work once and expire after a short time. Request a new one."
      >
        <ButtonLink to="/reset-password" className="w-full">
          Request a new link
        </ButtonLink>
      </AuthLayout>
    );
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const problem =
      validatePassword(password) ?? (password !== confirm ? 'The passwords don’t match.' : null);
    setError(problem);
    if (problem) return;
    setBusy(true);
    try {
      await auth.updatePassword(password);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout
      title="Choose a new password"
      heading="Choose a new password"
      icon={KeyRound}
      description="You’ll stay signed in on this device."
    >
      <form onSubmit={submit} noValidate className="flex flex-col gap-4">
        <Field
          label="New password"
          required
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
              className={inputClass}
            />
          )}
        </Field>
        <Field label="Confirm new password" required>
          {(c) => (
            <Input
              {...c}
              type="password"
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.currentTarget.value)}
              className={inputClass}
            />
          )}
        </Field>
        <Button
          type="submit"
          loading={busy}
          disabled={auth.status === 'loading'}
          className="w-full"
        >
          Update password
        </Button>
      </form>
    </AuthLayout>
  );
}
