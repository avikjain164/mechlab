/**
 * Challenge content model.
 *
 * Public data (`catalog.ts`) is everything a browser may see: prompt, options, unit, hint.
 * Solutions (`solutions.ts`) hold answers and worked steps. They are imported only by the local
 * grader (lazy chunk) and by the database seed, so an account-mode build grades on the server
 * and never ships answers to the browser.
 */

export type Difficulty = 'beginner' | 'intermediate' | 'advanced';

export const DIFFICULTIES: readonly Difficulty[] = ['beginner', 'intermediate', 'advanced'];

/** Points for a first correct answer without revealing the solution. Awarded once. */
export const POINTS: Record<Difficulty, number> = { beginner: 10, intermediate: 20, advanced: 30 };

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
};

interface ChallengeBase {
  /** Stable id, also the URL segment. Never rename: progress is keyed by it. */
  id: string;
  title: string;
  /** A LIBRARY_SUBJECTS slug. */
  subject: string;
  difficulty: Difficulty;
  /** Problem statement; inline math as $…$. */
  prompt: string;
  /** Optional nudge toward the method, shown on request. Costs nothing. */
  hint?: string;
  related?: { calculators?: string[]; simulations?: string[]; articles?: string[] };
}

export interface MultipleChoiceChallenge extends ChallengeBase {
  type: 'multiple-choice';
  options: { id: string; label: string }[];
}

export interface NumericChallenge extends ChallengeBase {
  type: 'numeric';
  /** Unit the answer must be given in, shown next to the input. */
  unit: string;
}

export type Challenge = MultipleChoiceChallenge | NumericChallenge;

export interface ChallengeSolution {
  id: string;
  answer:
    | { option: string }
    | {
        value: number;
        /** Relative tolerance; default 1 %, enough to accept answers rounded to 3 s.f. */
        tolerance?: number;
      };
  /** Targeted feedback for specific wrong options. */
  optionFeedback?: Record<string, string>;
  /** Targeted feedback when a numeric answer matches a known mistake (same tolerance). */
  mistakes?: { value: number; feedback: string }[];
  /** Worked solution, one step per entry; inline math as $…$. */
  steps: string[];
  /** The correct answer as displayed, e.g. "3.00 m/s²". */
  answerText: string;
}
