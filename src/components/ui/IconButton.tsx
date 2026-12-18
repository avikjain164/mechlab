import type { ComponentPropsWithRef, ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { Tooltip } from './Tooltip';

type IconButtonVariant = 'ghost' | 'secondary';
type IconButtonSize = 'sm' | 'md';

export interface IconButtonProps extends Omit<ComponentPropsWithRef<'button'>, 'aria-label'> {
  /** Required accessible name; also shown as the tooltip (Master §11). */
  label: string;
  icon: ReactNode;
  variant?: IconButtonVariant;
  size?: IconButtonSize;
  /** Show the label as a tooltip on hover/focus. Default true. */
  tooltip?: boolean;
  tooltipSide?: 'top' | 'right' | 'bottom' | 'left';
}

const VARIANTS: Record<IconButtonVariant, string> = {
  ghost: 'text-fg-muted not-disabled:hover:bg-raised not-disabled:hover:text-fg',
  secondary:
    'border border-line-strong bg-raised text-fg not-disabled:hover:border-control not-disabled:hover:bg-raised-hover',
};

const SIZES: Record<IconButtonSize, string> = {
  sm: 'size-8 [&_svg]:size-4',
  md: 'size-10 [&_svg]:size-5',
};

export function IconButton({
  label,
  icon,
  variant = 'ghost',
  size = 'md',
  tooltip = true,
  tooltipSide = 'bottom',
  className,
  type = 'button',
  ...props
}: IconButtonProps) {
  return (
    <Tooltip content={label} side={tooltipSide} enabled={tooltip}>
      <button
        type={type}
        aria-label={label}
        className={cn(
          'touch-target inline-flex shrink-0 items-center justify-center rounded-md transition-ui',
          'disabled:cursor-not-allowed disabled:opacity-45 [&_svg]:shrink-0',
          VARIANTS[variant],
          SIZES[size],
          className,
        )}
        {...props}
      >
        {icon}
      </button>
    </Tooltip>
  );
}
