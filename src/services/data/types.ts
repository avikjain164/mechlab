import type { StatSnapshot } from '@/content/achievements';

/**
 * Data access contract. Pages and hooks depend on this interface only, never on a backend.
 *
 * Implementations
 *  - LocalRepository:    browser storage ("this browser only, not synced"); used when Supabase
 *                        is not configured.
 *  - GuestRepository:    Supabase configured but signed out: tools work, nothing is recorded.
 *  - SupabaseRepository: signed-in account; points and achievements validated server-side.
 */

export type DataMode = 'local' | 'guest' | 'account';

export interface UsageItem {
  slug: string;
  count: number;
  lastUsedAt: string;
}

export interface SavedInput {
  value: string;
  unit: string;
}

export interface SavedResultLine {
  label: string;
  value: number;
  unit: string;
}

export interface SavedCalculation {
  id: string;
  calculatorSlug: string;
  modeId: string;
  title: string;
  inputs: Record<string, SavedInput>;
  results: SavedResultLine[];
  createdAt: string;
}

export type SavedCalculationDraft = Omit<SavedCalculation, 'id' | 'createdAt'>;

export interface SavedSimulation {
  id: string;
  simulationSlug: string;
  title: string;
  params: Record<string, number | string>;
  createdAt: string;
}

export type SavedSimulationDraft = Omit<SavedSimulation, 'id' | 'createdAt'>;

export interface UserStats extends StatSnapshot {
  savedCalculations: number;
  savedSimulations: number;
}

export interface UnlockedAchievement {
  id: string;
  unlockedAt: string;
}

/** Returned by every activity-recording call so the UI can celebrate new achievements. */
export interface ActivityResult {
  newAchievements: string[];
}

export type ChallengeAnswer = { optionId: string } | { value: number };

export interface ChallengeProgressItem {
  challengeId: string;
  completed: boolean;
  attempts: number;
  pointsAwarded: number;
  revealed: boolean;
  completedAt: string | null;
}

export interface ChallengeSubmission {
  correct: boolean;
  /** 0 when already completed, after the solution was revealed, or when wrong. */
  pointsAwarded: number;
  alreadyCompleted: boolean;
  /** Feedback specific to the chosen wrong option, if any. */
  feedback: string | null;
  /** Revealed only when correct (or via revealSolution). */
  explanation: string | null;
  correctAnswer: string | null;
  newAchievements: string[];
}

export interface RevealedSolution {
  explanation: string;
  correctAnswer: string;
}

export interface Repository {
  readonly mode: DataMode;
  /** Identifies whose data this is ('local', 'guest' or a user id); part of every cache key. */
  readonly scope: string;
  /** False when browser storage is unavailable and data lasts only for this page session. */
  readonly persistent: boolean;

  getStats(): Promise<UserStats>;
  getRecent(kind: 'calculators' | 'simulations' | 'articles', limit?: number): Promise<UsageItem[]>;
  getAchievements(): Promise<UnlockedAchievement[]>;

  recordCalculation(calculatorSlug: string): Promise<ActivityResult>;
  recordSimulationRun(simulationSlug: string): Promise<ActivityResult>;
  recordArticleView(articleSlug: string): Promise<ActivityResult>;

  listSavedCalculations(): Promise<SavedCalculation[]>;
  saveCalculation(draft: SavedCalculationDraft): Promise<SavedCalculation>;
  deleteSavedCalculation(id: string): Promise<void>;

  listSavedSimulations(): Promise<SavedSimulation[]>;
  saveSimulation(draft: SavedSimulationDraft): Promise<SavedSimulation>;
  deleteSavedSimulation(id: string): Promise<void>;

  getChallengeProgress(): Promise<ChallengeProgressItem[]>;
  submitChallengeAnswer(challengeId: string, answer: ChallengeAnswer): Promise<ChallengeSubmission>;
  revealSolution(challengeId: string): Promise<RevealedSolution>;

  /** Local mode only: erase everything stored in this browser. */
  clearLocalData?(): Promise<void>;
}

/** Thrown by GuestRepository for actions that need an account. */
export class AuthRequiredError extends Error {
  constructor(action = 'This action') {
    super(`${action} requires signing in.`);
    this.name = 'AuthRequiredError';
  }
}

/** Grades a challenge answer. Local mode loads it lazily; accounts grade on the server. */
export interface ChallengeGrader {
  grade(
    challengeId: string,
    answer: ChallengeAnswer,
  ): Promise<{
    correct: boolean;
    feedback: string | null;
    explanation: string;
    correctAnswer: string;
    points: number;
    difficulty: 'beginner' | 'intermediate' | 'advanced';
  }>;
  solution(
    challengeId: string,
  ): Promise<RevealedSolution & { difficulty: 'beginner' | 'intermediate' | 'advanced' }>;
}
