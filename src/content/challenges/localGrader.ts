import type { ChallengeGrader } from '@/services/data/types';
import { findChallenge } from './catalog';
import { gradeAnswer } from './grading';
import { SOLUTIONS } from './solutions';
import { POINTS } from './types';

/**
 * Local-mode grader. Loaded lazily (its own chunk, which contains the answers) only when the
 * app runs without Supabase. Account mode grades in the database and never loads this module.
 */
function lookup(challengeId: string) {
  const challenge = findChallenge(challengeId);
  const solution = SOLUTIONS.find((s) => s.id === challengeId);
  if (!challenge || !solution) throw new Error('Challenge not found.');
  return { challenge, solution };
}

export const localGrader: ChallengeGrader = {
  async grade(challengeId, answer) {
    const { challenge, solution } = lookup(challengeId);
    const { correct, feedback } = gradeAnswer(challenge, solution, answer);
    return {
      correct,
      feedback,
      explanation: solution.steps.join('\n'),
      correctAnswer: solution.answerText,
      points: POINTS[challenge.difficulty],
      difficulty: challenge.difficulty,
    };
  },
  async solution(challengeId) {
    const { challenge, solution } = lookup(challengeId);
    return {
      explanation: solution.steps.join('\n'),
      correctAnswer: solution.answerText,
      difficulty: challenge.difficulty,
    };
  },
};
