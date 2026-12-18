import type { LucideIcon } from 'lucide-react';
import { createElement, type CSSProperties, type ReactNode } from 'react';
import { toneVar, type Tone } from '@/content/tones';
import { cn } from '@/lib/cn';

const SIZES = {
  sm: { box: 'size-8 rounded-md', icon: 'size-4' },
  md: { box: 'size-10 rounded-lg', icon: 'size-5' },
  lg: { box: 'size-12 rounded-xl', icon: 'size-6' },
} as const;

/** Decorative icon on a tinted tile in a category hue. */
export function ToneIcon({
  icon,
  tone,
  size = 'md',
  className,
}: {
  icon: LucideIcon;
  tone: Tone;
  size?: keyof typeof SIZES;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      style={{ '--tone': toneVar(tone) } as CSSProperties}
      className={cn(
        'flex shrink-0 items-center justify-center tone-tile',
        SIZES[size].box,
        className,
      )}
    >
      {createElement(icon, { className: SIZES[size].icon })}
    </span>
  );
}

/** Small colored subject/category tag: dot + name. The name carries meaning, never color alone. */
export function ToneTag({
  tone,
  children,
  className,
}: {
  tone: Tone;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      style={{ '--tone': toneVar(tone) } as CSSProperties}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border border-(--tone)/30 bg-(--tone)/10 px-2 py-0.5 text-xs font-medium text-(--tone)',
        className,
      )}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-(--tone)" />
      {children}
    </span>
  );
}
