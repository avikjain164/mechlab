import type { SupabaseClient } from '@supabase/supabase-js';
import { friendlyError } from '@/services/supabase/client';
import {
  AuthRequiredError,
  type ActivityResult,
  type ChallengeAnswer,
  type ChallengeProgressItem,
  type ChallengeSubmission,
  type Repository,
  type RevealedSolution,
  type SavedCalculation,
  type SavedCalculationDraft,
  type SavedSimulation,
  type SavedSimulationDraft,
  type UnlockedAchievement,
  type UsageItem,
  type UserStats,
} from './types';

const KIND = { calculators: 'calculator', simulations: 'simulation', articles: 'article' } as const;

function check<T>(result: { data: T | null; error: unknown }): T {
  if (result.error) throw new Error(friendlyError(result.error));
  return result.data as T;
}

const answerArgs = (challengeId: string, answer: ChallengeAnswer) => ({
  p_challenge_id: challengeId,
  p_option: 'optionId' in answer ? answer.optionId : null,
  p_value: 'value' in answer ? answer.value : null,
});

interface GradeRow {
  correct: boolean;
  feedback: string | null;
  explanation: string | null;
  correct_answer: string | null;
  points_awarded?: number;
  already_completed?: boolean;
  new_achievements?: string[];
}

const toSubmission = (r: GradeRow): ChallengeSubmission => ({
  correct: r.correct,
  pointsAwarded: r.points_awarded ?? 0,
  alreadyCompleted: r.already_completed ?? false,
  feedback: r.feedback,
  explanation: r.explanation,
  correctAnswer: r.correct_answer,
  newAchievements: r.new_achievements ?? [],
});

/** Signed-in account. Points, progress and achievements change only through database functions. */
export class SupabaseRepository implements Repository {
  readonly mode = 'account' as const;
  readonly persistent = true;
  readonly scope: string;
  private readonly db: SupabaseClient;

  constructor(db: SupabaseClient, userId: string) {
    this.db = db;
    this.scope = userId;
  }

  async getStats(): Promise<UserStats> {
    const [stats, calcs, sims] = await Promise.all([
      this.db.rpc('get_my_stats'),
      this.db.from('saved_calculations').select('id', { count: 'exact', head: true }),
      this.db.from('saved_simulations').select('id', { count: 'exact', head: true }),
    ]);
    const s = check(stats) as Omit<UserStats, 'savedCalculations' | 'savedSimulations'>;
    return { ...s, savedCalculations: calcs.count ?? 0, savedSimulations: sims.count ?? 0 };
  }

  async getRecent(kind: keyof typeof KIND, limit = 6): Promise<UsageItem[]> {
    const rows = check(
      await this.db
        .from('activity')
        .select('slug, count, last_used_at')
        .eq('kind', KIND[kind])
        .order('last_used_at', { ascending: false })
        .limit(limit),
    ) as { slug: string; count: number; last_used_at: string }[];
    return rows.map((r) => ({ slug: r.slug, count: r.count, lastUsedAt: r.last_used_at }));
  }

  async getAchievements(): Promise<UnlockedAchievement[]> {
    const rows = check(
      await this.db.from('user_achievements').select('achievement_id, unlocked_at'),
    ) as {
      achievement_id: string;
      unlocked_at: string;
    }[];
    return rows.map((r) => ({ id: r.achievement_id, unlockedAt: r.unlocked_at }));
  }

  private async record(kind: string, slug: string): Promise<ActivityResult> {
    const r = check(await this.db.rpc('record_activity', { p_kind: kind, p_slug: slug })) as {
      new_achievements: string[];
    };
    return { newAchievements: r.new_achievements ?? [] };
  }
  recordCalculation(slug: string) {
    return this.record('calculator', slug);
  }
  recordSimulationRun(slug: string) {
    return this.record('simulation', slug);
  }
  recordArticleView(slug: string) {
    return this.record('article', slug);
  }

  async listSavedCalculations(): Promise<SavedCalculation[]> {
    const rows = check(
      await this.db
        .from('saved_calculations')
        .select('*')
        .order('created_at', { ascending: false }),
    ) as Record<string, unknown>[];
    return rows.map((r) => ({
      id: r.id as string,
      calculatorSlug: r.calculator_slug as string,
      modeId: r.mode_id as string,
      title: r.title as string,
      inputs: r.inputs as SavedCalculation['inputs'],
      results: r.results as SavedCalculation['results'],
      createdAt: r.created_at as string,
    }));
  }

  async saveCalculation(d: SavedCalculationDraft): Promise<SavedCalculation> {
    const r = check(
      await this.db
        .from('saved_calculations')
        .insert({
          calculator_slug: d.calculatorSlug,
          mode_id: d.modeId,
          title: d.title,
          inputs: d.inputs,
          results: d.results,
        })
        .select('id, created_at')
        .single(),
    ) as { id: string; created_at: string };
    return { ...d, id: r.id, createdAt: r.created_at };
  }

  async deleteSavedCalculation(id: string) {
    check(await this.db.from('saved_calculations').delete().eq('id', id));
  }

  async listSavedSimulations(): Promise<SavedSimulation[]> {
    const rows = check(
      await this.db.from('saved_simulations').select('*').order('created_at', { ascending: false }),
    ) as Record<string, unknown>[];
    return rows.map((r) => ({
      id: r.id as string,
      simulationSlug: r.simulation_slug as string,
      title: r.title as string,
      params: r.params as SavedSimulation['params'],
      createdAt: r.created_at as string,
    }));
  }

  async saveSimulation(d: SavedSimulationDraft): Promise<SavedSimulation> {
    const r = check(
      await this.db
        .from('saved_simulations')
        .insert({ simulation_slug: d.simulationSlug, title: d.title, params: d.params })
        .select('id, created_at')
        .single(),
    ) as { id: string; created_at: string };
    return { ...d, id: r.id, createdAt: r.created_at };
  }

  async deleteSavedSimulation(id: string) {
    check(await this.db.from('saved_simulations').delete().eq('id', id));
  }

  async getChallengeProgress(): Promise<ChallengeProgressItem[]> {
    const rows = check(await this.db.from('challenge_progress').select('*')) as Record<
      string,
      unknown
    >[];
    return rows.map((r) => ({
      challengeId: r.challenge_id as string,
      completed: r.completed as boolean,
      attempts: r.attempts as number,
      pointsAwarded: r.points_awarded as number,
      revealed: r.revealed as boolean,
      completedAt: (r.completed_at as string | null) ?? null,
    }));
  }

  async submitChallengeAnswer(challengeId: string, answer: ChallengeAnswer) {
    return toSubmission(
      check(
        await this.db.rpc('submit_challenge_attempt', answerArgs(challengeId, answer)),
      ) as GradeRow,
    );
  }

  async revealSolution(challengeId: string): Promise<RevealedSolution> {
    const r = check(
      await this.db.rpc('reveal_challenge_solution', { p_challenge_id: challengeId }),
    ) as {
      explanation: string;
      correct_answer: string;
    };
    return { explanation: r.explanation, correctAnswer: r.correct_answer };
  }
}

/**
 * Supabase configured, signed out. Every tool works; nothing is recorded. Answers can be checked
 * (graded in the database) but earn nothing; saving and revealing solutions need an account.
 */
export class GuestRepository implements Repository {
  readonly mode = 'guest' as const;
  readonly scope = 'guest';
  readonly persistent = false;
  private readonly db: SupabaseClient;

  constructor(db: SupabaseClient) {
    this.db = db;
  }

  async getStats(): Promise<UserStats> {
    return {
      calculations: 0,
      distinctCalculators: 0,
      simulationRuns: 0,
      distinctSimulations: 0,
      articlesRead: 0,
      challengesCompleted: 0,
      advancedCompleted: 0,
      points: 0,
      savedCalculations: 0,
      savedSimulations: 0,
    };
  }
  async getRecent() {
    return [];
  }
  async getAchievements() {
    return [];
  }
  async recordCalculation() {
    return { newAchievements: [] };
  }
  async recordSimulationRun() {
    return { newAchievements: [] };
  }
  async recordArticleView() {
    return { newAchievements: [] };
  }
  async listSavedCalculations() {
    return [];
  }
  async saveCalculation(): Promise<SavedCalculation> {
    throw new AuthRequiredError('Saving calculations');
  }
  async deleteSavedCalculation() {}
  async listSavedSimulations() {
    return [];
  }
  async saveSimulation(): Promise<SavedSimulation> {
    throw new AuthRequiredError('Saving simulations');
  }
  async deleteSavedSimulation() {}
  async getChallengeProgress() {
    return [];
  }
  async submitChallengeAnswer(challengeId: string, answer: ChallengeAnswer) {
    return toSubmission(
      check(
        await this.db.rpc('check_challenge_answer', answerArgs(challengeId, answer)),
      ) as GradeRow,
    );
  }
  async revealSolution(): Promise<RevealedSolution> {
    throw new AuthRequiredError('Revealing solutions');
  }
}
