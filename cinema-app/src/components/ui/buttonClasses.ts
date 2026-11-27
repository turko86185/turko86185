import { cn } from '../../lib/cn';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'md' | 'lg';

const base =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 select-none';

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-on-accent hover:bg-accent-strong',
  secondary: 'bg-surface-2 text-text border border-border hover:bg-border',
  ghost: 'text-text hover:bg-surface-2',
  danger: 'bg-danger text-bg hover:opacity-90',
};

const sizes: Record<ButtonSize, string> = {
  md: 'text-sm',
  lg: 'min-h-12 px-6 text-base',
};

/** Classi condivise da Button e ButtonLink, per un aspetto identico tra azioni e link. */
export function buttonClasses(variant: ButtonVariant = 'primary', size: ButtonSize = 'md', className?: string): string {
  return cn(base, variants[variant], sizes[size], className);
}
