import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useMemo } from 'react';
import { useToast } from '@/components/ui/toast-context';
import { ACHIEVEMENTS } from '@/content/achievements';
import { useRepository } from '@/contexts/repository-context';
import type {
  ChallengeAnswer,
  SavedCalculationDraft,
  SavedSimulationDraft,
} from '@/services/data/types';

/** Query hooks over the repository. Cache keys include the repository scope (whose data). */

export function useStats() {
  const repo = useRepository();
  return useQuery({ queryKey: ['stats', repo.scope], queryFn: () => repo.getStats() });
}

export function useRecent(kind: 'calculators' | 'simulations' | 'articles', limit = 6) {
  const repo = useRepository();
  return useQuery({
    queryKey: ['recent', repo.scope, kind, limit],
    queryFn: () => repo.getRecent(kind, limit),
  });
}

export function useAchievements() {
  const repo = useRepository();
  return useQuery({
    queryKey: ['achievements', repo.scope],
    queryFn: () => repo.getAchievements(),
  });
}

export function useSavedCalculations() {
  const repo = useRepository();
  return useQuery({
    queryKey: ['saved-calculations', repo.scope],
    queryFn: () => repo.listSavedCalculations(),
  });
}

export function useSavedSimulations() {
  const repo = useRepository();
  return useQuery({
    queryKey: ['saved-simulations', repo.scope],
    queryFn: () => repo.listSavedSimulations(),
  });
}

export function useChallengeProgress() {
  const repo = useRepository();
  return useQuery({
    queryKey: ['challenge-progress', repo.scope],
    queryFn: () => repo.getChallengeProgress(),
  });
}

/** Toasts for newly unlocked achievements. */
export function useAnnounceAchievements() {
  const { notify } = useToast();
  return useCallback(
    (ids: string[]) => {
      for (const id of ids) {
        const def = ACHIEVEMENTS.find((a) => a.id === id);
        if (def)
          notify({
            title: `Achievement unlocked: ${def.title}`,
            description: def.description,
            variant: 'success',
          });
      }
    },
    [notify],
  );
}

/**
 * Records activity. Failures never interrupt the tool being used: recording is best-effort,
 * and the tool's own result is what matters to the user at that moment.
 */
export function useActivity() {
  const repo = useRepository();
  const queryClient = useQueryClient();
  const announce = useAnnounceAchievements();

  return useMemo(() => {
    const run = async (task: () => Promise<{ newAchievements: string[] }>) => {
      try {
        const { newAchievements } = await task();
        announce(newAchievements);
        await queryClient.invalidateQueries({ predicate: (q) => q.queryKey[1] === repo.scope });
      } catch (error) {
        console.warn('[MechLab] Activity was not recorded:', error);
      }
    };
    return {
      calculation: (slug: string) => run(() => repo.recordCalculation(slug)),
      simulationRun: (slug: string) => run(() => repo.recordSimulationRun(slug)),
      articleView: (slug: string) => run(() => repo.recordArticleView(slug)),
    };
  }, [repo, queryClient, announce]);
}

export function useSaveCalculation() {
  const repo = useRepository();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (draft: SavedCalculationDraft) => repo.saveCalculation(draft),
    onSuccess: () =>
      queryClient.invalidateQueries({ predicate: (q) => q.queryKey[1] === repo.scope }),
  });
}

export function useDeleteSavedCalculation() {
  const repo = useRepository();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => repo.deleteSavedCalculation(id),
    onSuccess: () =>
      queryClient.invalidateQueries({ predicate: (q) => q.queryKey[1] === repo.scope }),
  });
}

export function useSaveSimulation() {
  const repo = useRepository();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (draft: SavedSimulationDraft) => repo.saveSimulation(draft),
    onSuccess: () =>
      queryClient.invalidateQueries({ predicate: (q) => q.queryKey[1] === repo.scope }),
  });
}

export function useDeleteSavedSimulation() {
  const repo = useRepository();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => repo.deleteSavedSimulation(id),
    onSuccess: () =>
      queryClient.invalidateQueries({ predicate: (q) => q.queryKey[1] === repo.scope }),
  });
}

/** Submit an answer; refreshes progress and stats, and announces new achievements. */
export function useSubmitChallenge() {
  const repo = useRepository();
  const queryClient = useQueryClient();
  const announce = useAnnounceAchievements();
  return useMutation({
    mutationFn: ({ id, answer }: { id: string; answer: ChallengeAnswer }) =>
      repo.submitChallengeAnswer(id, answer),
    onSuccess: async (result) => {
      announce(result.newAchievements);
      await queryClient.invalidateQueries({ predicate: (q) => q.queryKey[1] === repo.scope });
    },
  });
}

export function useRevealSolution() {
  const repo = useRepository();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => repo.revealSolution(id),
    onSuccess: () =>
      queryClient.invalidateQueries({ predicate: (q) => q.queryKey[1] === repo.scope }),
  });
}
