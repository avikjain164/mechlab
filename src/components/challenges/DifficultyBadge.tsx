import { DIFFICULTIES, DIFFICULTY_LABELS, type Difficulty } from '@/content/challenges/types';
import { cn } from '@/lib/cn';

const DIFFICULTY_CLASS: Record<Difficulty, string> = {
  beginner: 'border-success/30 bg-success/10 text-success',
  intermediate: 'border-warning/30 bg-warning/10 text-warning',
  advanced: 'border-danger/30 bg-danger/10 text-danger',
};

export function DifficultyBadge({ difficulty }: { difficulty: Difficulty }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium',
        DIFFICULTY_CLASS[difficulty],
      )}
    >
      <span aria-hidden="true" className="flex gap-0.5">
        {DIFFICULTIES.map((d, i) => (
          <span
            key={d}
            className={cn(
              'h-2.5 w-1 rounded-full bg-current',
              i > DIFFICULTIES.indexOf(difficulty) && 'opacity-25',
            )}
          />
        ))}
      </span>
      {DIFFICULTY_LABELS[difficulty]}
    </span>
  );
}
