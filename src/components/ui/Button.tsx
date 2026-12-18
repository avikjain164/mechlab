import type { ComponentPropsWithRef, ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router';
import { buttonStyles, type ButtonSize, type ButtonVariant } from './buttonStyles';
import { Spinner } from './Spinner';

interface CommonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Icon shown before the label (decorative; hidden from assistive tech). */
  leadingIcon?: ReactNode;
  /** Icon shown after the label. */
  trailingIcon?: ReactNode;
}

export interface ButtonProps extends ComponentPropsWithRef<'button'>, CommonProps {
  /** Shows a spinner, blocks interaction and sets aria-busy. Keeps the label (no width jump). */
  loading?: boolean;
}

export function Button({
  variant,
  size,
  leadingIcon,
  trailingIcon,
  loading = false,
  disabled,
  className,
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonStyles({ variant, size, className })}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? <Spinner size={size === 'lg' ? 20 : 16} /> : leadingIcon}
      {children}
      {trailingIcon}
    </button>
  );
}

export interface ButtonLinkProps extends LinkProps, CommonProps {}

/** A navigation link that looks like a button. Use for actions that change the URL. */
export function ButtonLink({
  variant,
  size,
  leadingIcon,
  trailingIcon,
  className,
  children,
  ...props
}: ButtonLinkProps) {
  return (
    <Link className={buttonStyles({ variant, size, className })} {...props}>
      {leadingIcon}
      {children}
      {trailingIcon}
    </Link>
  );
}
