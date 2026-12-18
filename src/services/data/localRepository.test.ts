import { describe, expect, it } from 'vitest';
import { ACHIEVEMENTS, achievementProgress, meetsRequirements } from '@/content/achievements';
import { LOCAL_STORAGE_KEY, LocalRepository, type KeyValueStorage } from './localRepository';
import type { ChallengeGrader } from './types';

class MemoryStorage implements KeyValueStorage {
  data = new Map<string, string>();
  getItem(k: string) {
    return this.data.get(k) ?? null;
  }
  setItem(k: string, v: string) {
    this.data.set(k, v);
  }
  removeItem(k: string) {
    this.data.delete(k);
  }
}

const fakeGrader: ChallengeGrader = {
  async grade(id, answer) {
    const correct =
      'optionId' in answer ? answer.optionId === 'a' : Math.abs(answer.value - 300) < 1;
    return {
      correct,
      feedback: correct ? null : 'Check the ratio.',
      explanation: 'Worked solution.',
      correctAnswer: '300 rpm',
      points: id.startsWith('adv') ? 30 : 10,
      difficulty: id.startsWith('adv') ? 'advanced' : 'beginner',
    };
  },
  async solution(id) {
    return {
      explanation: 'Worked solution.',
      correctAnswer: '300 rpm',
      difficulty: id.startsWith('adv') ? 'advanced' : 'beginner',
    };
  },
};

function makeRepo(storage: KeyValueStorage | undefined = new MemoryStorage()) {
  let t = Date.parse('2026-12-17T10:00:00Z');
  return new LocalRepository({
    storage,
    now: () => new Date((t += 1000)),
    loadGrader: async () => fakeGrader,
  });
}

describe('LocalRepository: activity and achievements', () => {
  it('counts calculations and unlocks "First Calculation" exactly once', async () => {
    const repo = makeRepo();
    expect((await repo.recordCalculation('torque')).newAchievements).toEqual(['first-calculation']);
    expect((await repo.recordCalculation('torque')).newAchievements).toEqual([]);
    const stats = await repo.getStats();
    expect(stats.calculations).toBe(2);
    expect(stats.distinctCalculators).toBe(1);
  });

  it('orders recent items by last use', async () => {
    const repo = makeRepo();
    await repo.recordCalculation('torque');
    await repo.recordCalculation('gear-ratio');
    await repo.recordCalculation('torque');
    expect((await repo.getRecent('calculators')).map((r) => r.slug)).toEqual([
      'torque',
      'gear-ratio',
    ]);
  });

  it('unlocks Engineering Explorer only after all four areas', async () => {
    const repo = makeRepo();
    await repo.recordCalculation('torque');
    await repo.recordSimulationRun('gears');
    await repo.recordArticleView('newtons-laws');
    const result = await repo.submitChallengeAnswer('gear-1', { optionId: 'a' });
    expect(result.newAchievements).toContain('engineering-explorer');
  });
});

describe('LocalRepository: challenges', () => {
  it('awards points once; re-solving a completed challenge earns nothing', async () => {
    const repo = makeRepo();
    const wrong = await repo.submitChallengeAnswer('gear-1', { optionId: 'b' });
    expect(wrong).toMatchObject({
      correct: false,
      pointsAwarded: 0,
      feedback: 'Check the ratio.',
      explanation: null,
    });
    const right = await repo.submitChallengeAnswer('gear-1', { optionId: 'a' });
    expect(right).toMatchObject({ correct: true, pointsAwarded: 10, alreadyCompleted: false });
    const again = await repo.submitChallengeAnswer('gear-1', { optionId: 'a' });
    expect(again).toMatchObject({ correct: true, pointsAwarded: 0, alreadyCompleted: true });
    expect((await repo.getStats()).points).toBe(10);
    const [progress] = await repo.getChallengeProgress();
    expect(progress).toMatchObject({
      challengeId: 'gear-1',
      attempts: 3,
      completed: true,
      pointsAwarded: 10,
    });
  });

  it('revealing the solution forfeits the points', async () => {
    const repo = makeRepo();
    const solution = await repo.revealSolution('gear-2');
    expect(solution.correctAnswer).toBe('300 rpm');
    const result = await repo.submitChallengeAnswer('gear-2', { value: 300 });
    expect(result).toMatchObject({ correct: true, pointsAwarded: 0 });
    expect((await repo.getStats()).challengesCompleted).toBe(1);
  });

  it('tracks advanced completions for the Advanced Solver achievement', async () => {
    const repo = makeRepo();
    const result = await repo.submitChallengeAnswer('adv-1', { value: 300.4 });
    expect(result.pointsAwarded).toBe(30);
    expect(result.newAchievements).toContain('advanced-solver');
  });
});

describe('LocalRepository: saved work', () => {
  it('saves, lists newest first and deletes calculations', async () => {
    const repo = makeRepo();
    const a = await repo.saveCalculation({
      calculatorSlug: 'torque',
      modeId: 'main',
      title: 'A',
      inputs: {},
      results: [],
    });
    const b = await repo.saveCalculation({
      calculatorSlug: 'torque',
      modeId: 'main',
      title: 'B',
      inputs: {},
      results: [],
    });
    expect((await repo.listSavedCalculations()).map((s) => s.title)).toEqual(['B', 'A']);
    await repo.deleteSavedCalculation(a.id);
    expect((await repo.listSavedCalculations()).map((s) => s.id)).toEqual([b.id]);
    expect((await repo.getStats()).savedCalculations).toBe(1);
  });
});

describe('LocalRepository: storage robustness', () => {
  it('works in memory when storage is unavailable, and says so', async () => {
    const broken: KeyValueStorage = {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('blocked');
      },
      removeItem: () => {},
    };
    const repo = makeRepo(broken);
    expect(repo.persistent).toBe(false);
    await repo.recordCalculation('torque');
    expect((await repo.getStats()).calculations).toBe(1);
  });

  it('recovers from corrupted data instead of crashing', async () => {
    const storage = new MemoryStorage();
    storage.setItem(LOCAL_STORAGE_KEY, '{not json');
    const repo = makeRepo(storage);
    expect((await repo.getStats()).calculations).toBe(0);
    await repo.recordCalculation('torque');
    expect((await repo.getStats()).calculations).toBe(1);
  });

  it('clears all local data', async () => {
    const storage = new MemoryStorage();
    const repo = makeRepo(storage);
    await repo.recordCalculation('torque');
    await repo.clearLocalData();
    expect(storage.getItem(LOCAL_STORAGE_KEY)).toBeNull();
    expect((await repo.getStats()).calculations).toBe(0);
  });
});

describe('achievement rules', () => {
  const zero = {
    calculations: 0,
    distinctCalculators: 0,
    simulationRuns: 0,
    distinctSimulations: 0,
    articlesRead: 0,
    challengesCompleted: 0,
    advancedCompleted: 0,
    points: 0,
  };

  it('has unique ids and non-empty requirements', () => {
    expect(new Set(ACHIEVEMENTS.map((a) => a.id)).size).toBe(ACHIEVEMENTS.length);
    for (const a of ACHIEVEMENTS) expect(Object.keys(a.requires).length).toBeGreaterThan(0);
  });

  it('requires every listed statistic', () => {
    const explorer = ACHIEVEMENTS.find((a) => a.id === 'engineering-explorer')!;
    expect(
      meetsRequirements(
        { ...zero, distinctCalculators: 1, distinctSimulations: 1, articlesRead: 1 },
        explorer.requires,
      ),
    ).toBe(false);
    expect(
      achievementProgress(
        { ...zero, distinctCalculators: 1, distinctSimulations: 1, articlesRead: 1 },
        explorer,
      ),
    ).toBe(0);
    const fifty = ACHIEVEMENTS.find((a) => a.id === 'fifty-calculations')!;
    expect(achievementProgress({ ...zero, calculations: 25 }, fifty)).toBe(0.5);
  });
});
