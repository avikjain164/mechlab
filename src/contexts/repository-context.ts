import { createContext, use } from 'react';
import type { Repository } from '@/services/data/types';

export const RepositoryContext = createContext<Repository | null>(null);

export function useRepository(): Repository {
  const repository = use(RepositoryContext);
  if (!repository) throw new Error('useRepository must be used inside <DataProvider>');
  return repository;
}
