import { cn } from '@/lib/cn';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

const BASE =
  'touch-target inline-flex shrink-0 select-none items-center justify-center gap-2 whitespace-nowrap rounded-md font-medium ' +
  'transition-[color,background-color,border-color,box-shadow,transform] duration-150 ease-[var(--ease-standard)] not-disabled:active:scale-[0.98] ' +
  'disabled:cursor-not-allowed disabled:opacity-45 aria-disabled:cursor-not-allowed aria-disabled:opacity-45 ' +
  '[&_svg]:shrink-0';

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    'bg-primary-fill text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.16),0_1px_2px_rgb(0_0_0/0.4)] not-disabled:hover:bg-primary-fill-hover not-disabled:hover:shadow-[inset_0_1px_0_rgb(255_255_255/0.18),0_8px_24px_-8px_rgb(37_99_235/0.7)] not-disabled:active:bg-primary-fill-active',
  secondary:
    'border border-line-strong bg-raised text-fg shadow-[inset_0_1px_0_rgb(255_255_255/0.05)] not-disabled:hover:border-control not-disabled:hover:bg-raised-hover',
  ghost: 'text-fg-muted not-disabled:hover:bg-raised not-disabled:hover:text-fg',
  danger: 'bg-danger-fill text-white not-disabled:hover:bg-danger-fill-hover',
};

const SIZES: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-sm [&_svg]:size-4',
  md: 'h-10 px-4 text-sm [&_svg]:size-4',
  lg: 'h-12 px-5 text-base [&_svg]:size-5',
};

export function buttonStyles({
  variant = 'primary',
  size = 'md',
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string | undefined;
} = {}): string {
  return cn(BASE, VARIANTS[variant], SIZES[size], className);
}
