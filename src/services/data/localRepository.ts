import { newlyEarned, type StatSnapshot } from '@/content/achievements';
import type {
  ActivityResult,
  ChallengeAnswer,
  ChallengeGrader,
  ChallengeProgressItem,
  ChallengeSubmission,
  Repository,
  RevealedSolution,
  SavedCalculation,
  SavedCalculationDraft,
  SavedSimulation,
  SavedSimulationDraft,
  UnlockedAchievement,
  UsageItem,
  UserStats,
} from './types';

/**
 * Local mode: everything lives in this browser's localStorage, never synced.
 * Grading happens in the browser, which is acceptable only because local mode is a
 * development/demo mode; production builds with Supabase grade on the server.
 */

export const LOCAL_STORAGE_KEY = 'mechlab:local:v1';
const MAX_SAVED = 200;

interface Usage {
  count: number;
  lastUsedAt: string;
}

interface LocalChallenge {
  attempts: number;
  completed: boolean;
  completedAt: string | null;
  pointsAwarded: number;
  revealed: boolean;
  difficulty: 'beginner' | 'intermediate' | 'advanced' | null;
}

interface LocalState {
  version: 1;
  calculators: Record<string, Usage>;
  simulations: Record<string, Usage>;
  articles: Record<string, Usage>;
  savedCalculations: SavedCalculation[];
  savedSimulations: SavedSimulation[];
  challenges: Record<string, LocalChallenge>;
  achievements: Record<string, string>;
}

const emptyState = (): LocalState => ({
  version: 1,
  calculators: {},
  simulations: {},
  articles: {},
  savedCalculations: [],
  savedSimulations: [],
  challenges: {},
  achievements: {},
});

/** Minimal storage surface so tests can inject a fake. */
export interface KeyValueStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function probe(storage: KeyValueStorage | undefined): storage is KeyValueStorage {
  if (!storage) return false;
  try {
    const key = '__mechlab_probe__';
    storage.setItem(key, '1');
    storage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

const sum = (record: Record<string, Usage>) =>
  Object.values(record).reduce((n, u) => n + u.count, 0);

const newId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;

export class LocalRepository implements Repository {
  readonly mode = 'local' as const;
  readonly scope = 'local';
  readonly persistent: boolean;
  private memory: LocalState | null = null;
  private readonly storage: KeyValueStorage | undefined;
  private readonly now: () => Date;
  private readonly loadGrader: () => Promise<ChallengeGrader>;

  constructor(options: {
    storage?: KeyValueStorage | undefined;
    now?: () => Date;
    loadGrader: () => Promise<ChallengeGrader>;
  }) {
    this.persistent = probe(options.storage);
    this.storage = this.persistent ? options.storage : undefined;
    this.now = options.now ?? (() => new Date());
    this.loadGrader = options.loadGrader;
  }

  // ---------- storage ----------

  private read(): LocalState {
    if (!this.storage) return (this.memory ??= emptyState());
    try {
      const raw = this.storage.getItem(LOCAL_STORAGE_KEY);
      if (!raw) return emptyState();
      const parsed = JSON.parse(raw) as Partial<LocalState>;
      if (parsed.version !== 1) return emptyState();
      return { ...emptyState(), ...parsed } as LocalState;
    } catch {
      return emptyState(); // corrupted data: start fresh rather than crash
    }
  }

  private write(state: LocalState): void {
    if (!this.storage) {
      this.memory = state;
      return;
    }
    try {
      this.storage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state));
    } catch {
      this.memory = state; // quota exceeded etc.: keep working for this session
    }
  }

  private iso(): string {
    return this.now().toISOString();
  }

  // ---------- stats & achievements ----------

  private snapshot(state: LocalState): StatSnapshot {
    const completed = Object.values(state.challenges).filter((c) => c.completed);
    return {
      calculations: sum(state.calculators),
      distinctCalculators: Object.keys(state.calculators).length,
      simulationRuns: sum(state.simulations),
      distinctSimulations: Object.keys(state.simulations).length,
      articlesRead: Object.keys(state.articles).length,
      challengesCompleted: completed.length,
      advancedCompleted: completed.filter((c) => c.difficulty === 'advanced').length,
      points: completed.reduce((n, c) => n + c.pointsAwarded, 0),
    };
  }

  /** Mutates `state` with newly earned achievements and returns their ids. */
  private unlock(state: LocalState): string[] {
    const earned = newlyEarned(this.snapshot(state), new Set(Object.keys(state.achievements)));
    for (const a of earned) state.achievements[a.id] = this.iso();
    return earned.map((a) => a.id);
  }

  async getStats(): Promise<UserStats> {
    const state = this.read();
    return {
      ...this.snapshot(state),
      savedCalculations: state.savedCalculations.length,
      savedSimulations: state.savedSimulations.length,
    };
  }

  async getAchievements(): Promise<UnlockedAchievement[]> {
    return Object.entries(this.read().achievements).map(([id, unlockedAt]) => ({ id, unlockedAt }));
  }

  async getRecent(
    kind: 'calculators' | 'simulations' | 'articles',
    limit = 6,
  ): Promise<UsageItem[]> {
    return Object.entries(this.read()[kind])
      .map(([slug, u]) => ({ slug, ...u }))
      .sort((a, b) => b.lastUsedAt.localeCompare(a.lastUsedAt))
      .slice(0, limit);
  }

  // ---------- activity ----------

  private record(kind: 'calculators' | 'simulations' | 'articles', slug: string): ActivityResult {
    const state = this.read();
    const prev = state[kind][slug];
    state[kind][slug] = { count: (prev?.count ?? 0) + 1, lastUsedAt: this.iso() };
    const newAchievements = this.unlock(state);
    this.write(state);
    return { newAchievements };
  }

  async recordCalculation(slug: string) {
    return this.record('calculators', slug);
  }
  async recordSimulationRun(slug: string) {
    return this.record('simulations', slug);
  }
  async recordArticleView(slug: string) {
    return this.record('articles', slug);
  }

  // ---------- saved work ----------

  async listSavedCalculations(): Promise<SavedCalculation[]> {
    return [...this.read().savedCalculations].sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt),
    );
  }

  async saveCalculation(draft: SavedCalculationDraft): Promise<SavedCalculation> {
    const state = this.read();
    if (state.savedCalculations.length >= MAX_SAVED) {
      throw new Error(
        `You can keep up to ${MAX_SAVED} saved calculations in this browser. Delete some to save more.`,
      );
    }
    const saved: SavedCalculation = { ...draft, id: newId(), createdAt: this.iso() };
    state.savedCalculations.push(saved);
    this.write(state);
    return saved;
  }

  async deleteSavedCalculation(id: string): Promise<void> {
    const state = this.read();
    state.savedCalculations = state.savedCalculations.filter((s) => s.id !== id);
    this.write(state);
  }

  async listSavedSimulations(): Promise<SavedSimulation[]> {
    return [...this.read().savedSimulations].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async saveSimulation(draft: SavedSimulationDraft): Promise<SavedSimulation> {
    const state = this.read();
    if (state.savedSimulations.length >= MAX_SAVED) {
      throw new Error(
        `You can keep up to ${MAX_SAVED} saved simulations in this browser. Delete some to save more.`,
      );
    }
    const saved: SavedSimulation = { ...draft, id: newId(), createdAt: this.iso() };
    state.savedSimulations.push(saved);
    this.write(state);
    return saved;
  }

  async deleteSavedSimulation(id: string): Promise<void> {
    const state = this.read();
    state.savedSimulations = state.savedSimulations.filter((s) => s.id !== id);
    this.write(state);
  }

  // ---------- challenges ----------

  async getChallengeProgress(): Promise<ChallengeProgressItem[]> {
    return Object.entries(this.read().challenges).map(([challengeId, c]) => ({
      challengeId,
      completed: c.completed,
      attempts: c.attempts,
      pointsAwarded: c.pointsAwarded,
      revealed: c.revealed,
      completedAt: c.completedAt,
    }));
  }

  async submitChallengeAnswer(
    challengeId: string,
    answer: ChallengeAnswer,
  ): Promise<ChallengeSubmission> {
    const grader = await this.loadGrader();
    const graded = await grader.grade(challengeId, answer);
    const state = this.read();
    const entry: LocalChallenge = state.challenges[challengeId] ?? {
      attempts: 0,
      completed: false,
      completedAt: null,
      pointsAwarded: 0,
      revealed: false,
      difficulty: graded.difficulty,
    };
    const alreadyCompleted = entry.completed;
    entry.attempts += 1;
    entry.difficulty = graded.difficulty;
    let pointsAwarded = 0;
    if (graded.correct && !alreadyCompleted) {
      entry.completed = true;
      entry.completedAt = this.iso();
      // Points only once, and never after the solution was revealed (no farming, no peeking).
      pointsAwarded = entry.revealed ? 0 : graded.points;
      entry.pointsAwarded = pointsAwarded;
    }
    state.challenges[challengeId] = entry;
    const newAchievements = this.unlock(state);
    this.write(state);
    return {
      correct: graded.correct,
      pointsAwarded,
      alreadyCompleted,
      feedback: graded.correct ? null : graded.feedback,
      explanation: graded.correct ? graded.explanation : null,
      correctAnswer: graded.correct ? graded.correctAnswer : null,
      newAchievements,
    };
  }

  async revealSolution(challengeId: string): Promise<RevealedSolution> {
    const grader = await this.loadGrader();
    const solution = await grader.solution(challengeId);
    const state = this.read();
    const entry = state.challenges[challengeId] ?? {
      attempts: 0,
      completed: false,
      completedAt: null,
      pointsAwarded: 0,
      revealed: false,
      difficulty: solution.difficulty,
    };
    entry.revealed = true;
    state.challenges[challengeId] = entry;
    this.write(state);
    return { explanation: solution.explanation, correctAnswer: solution.correctAnswer };
  }

  async clearLocalData(): Promise<void> {
    this.memory = null;
    try {
      this.storage?.removeItem(LOCAL_STORAGE_KEY);
    } catch {
      // nothing else to clear
    }
  }
}
