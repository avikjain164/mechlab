import { createContext, use } from 'react';

export type EducationLevel =
  'high-school' | 'ap-physics' | 'college-intro' | 'college-advanced' | 'other';

export const EDUCATION_LEVELS: { id: EducationLevel; label: string }[] = [
  { id: 'high-school', label: 'High school' },
  { id: 'ap-physics', label: 'AP Physics' },
  { id: 'college-intro', label: 'Intro college engineering' },
  { id: 'college-advanced', label: 'Advanced college' },
  { id: 'other', label: 'Other' },
];

export interface Profile {
  id: string;
  username: string;
  displayName: string;
  educationLevel: EducationLevel | null;
  showOnLeaderboard: boolean;
  createdAt: string;
}

export interface SignUpInput {
  email: string;
  password: string;
  username: string;
  displayName: string;
  educationLevel: EducationLevel | null;
}

export type ProfilePatch = Partial<
  Pick<Profile, 'username' | 'displayName' | 'educationLevel' | 'showOnLeaderboard'>
>;

/**
 * `disabled`: no backend configured (local mode). `loading`: restoring a session.
 * `signed-out` / `signed-in`: Supabase configured.
 */
export type AuthStatus = 'disabled' | 'loading' | 'signed-out' | 'signed-in';

export interface AuthApi {
  status: AuthStatus;
  userId: string | null;
  profile: Profile | null;
  /** True after following a password-reset link, until a new password is set. */
  recovering: boolean;
  signIn(email: string, password: string): Promise<void>;
  signUp(input: SignUpInput): Promise<{ needsConfirmation: boolean }>;
  signOut(): Promise<void>;
  requestPasswordReset(email: string): Promise<void>;
  updatePassword(password: string): Promise<void>;
  updateProfile(patch: ProfilePatch): Promise<void>;
  isUsernameAvailable(username: string): Promise<boolean>;
}

const unavailable = async (): Promise<never> => {
  throw new Error('Accounts are not configured on this deployment.');
};

export const DISABLED_AUTH: AuthApi = {
  status: 'disabled',
  userId: null,
  profile: null,
  recovering: false,
  signIn: unavailable,
  signUp: unavailable,
  signOut: unavailable,
  requestPasswordReset: unavailable,
  updatePassword: unavailable,
  updateProfile: unavailable,
  isUsernameAvailable: unavailable,
};

export const AuthContext = createContext<AuthApi>(DISABLED_AUTH);
export const useAuth = () => use(AuthContext);
