import type { ChallengeAnswer } from '@/services/data/types';
import type { Challenge, ChallengeSolution } from './types';

/** Default relative tolerance for numeric answers: accepts values rounded to 3 s.f. */
export const DEFAULT_TOLERANCE = 0.01;

/** True when `value` is within the relative tolerance of `expected`. */
export function withinTolerance(value: number, expected: number, tolerance = DEFAULT_TOLERANCE) {
  if (!Number.isFinite(value)) return false;
  const allowed = Math.max(Math.abs(expected) * tolerance, 1e-9);
  return Math.abs(value - expected) <= allowed;
}

export interface GradeResult {
  correct: boolean;
  feedback: string | null;
}

/**
 * Pure grading rule shared by the local grader and mirrored by the database function
 * `submit_challenge_attempt` (supabase/migrations). Keep the two in step.
 */
export function gradeAnswer(
  challenge: Challenge,
  solution: ChallengeSolution,
  answer: ChallengeAnswer,
): GradeResult {
  if ('option' in solution.answer) {
    if (challenge.type !== 'multiple-choice' || !('optionId' in answer)) {
      throw new Error('This challenge expects one of its options.');
    }
    if (!challenge.options.some((o) => o.id === answer.optionId)) {
      throw new Error('Unknown option.');
    }
    const correct = answer.optionId === solution.answer.option;
    return {
      correct,
      feedback: correct ? null : (solution.optionFeedback?.[answer.optionId] ?? null),
    };
  }

  if (challenge.type !== 'numeric' || !('value' in answer)) {
    throw new Error('This challenge expects a number.');
  }
  const { value, tolerance } = solution.answer;
  if (withinTolerance(answer.value, value, tolerance)) return { correct: true, feedback: null };
  const mistake = solution.mistakes?.find((m) => withinTolerance(answer.value, m.value, tolerance));
  return { correct: false, feedback: mistake?.feedback ?? null };
}
