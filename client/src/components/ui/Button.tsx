import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Link } from 'react-router';
import clsx from 'clsx';
import { Spinner } from './Spinner';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'glass';
type Size = 'sm' | 'md' | 'lg';

const base =
  'relative inline-flex items-center justify-center gap-2 rounded-full font-medium tracking-wide transition-all duration-300 ease-[var(--ease-cinematic)] disabled:cursor-not-allowed disabled:opacity-50 select-none whitespace-nowrap';

const variants: Record<Variant, string> = {
  primary:
    'bg-gradient-to-b from-gold-300 to-gold-500 text-ink-950 shadow-[0_8px_30px_-8px_rgb(214_173_101/0.55)] hover:from-gold-200 hover:to-gold-400 hover:shadow-[0_10px_40px_-6px_rgb(214_173_101/0.7)] active:scale-[0.98]',
  secondary: 'border border-bone-200/25 text-bone-100 hover:border-gold-400/70 hover:text-gold-200 hover:bg-white/[0.03] active:scale-[0.98]',
  ghost: 'text-bone-300 hover:text-bone-50 hover:bg-white/[0.05]',
  danger: 'border border-ember-400/40 text-ember-300 hover:bg-ember-500/15 hover:border-ember-400',
  glass: 'border border-white/15 bg-white/[0.06] text-bone-50 backdrop-blur-md hover:bg-white/[0.12] hover:border-white/30',
};

const sizes: Record<Size, string> = {
  sm: 'h-9 px-4 text-[0.8rem]',
  md: 'h-11 px-6 text-sm',
  lg: 'h-14 px-8 text-[0.95rem]',
};

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  to?: string;
  icon?: ReactNode;
  block?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, Props>(function Button(
  { variant = 'primary', size = 'md', loading, to, icon, block, className, children, disabled, type = 'button', ...rest },
  ref,
) {
  const cls = clsx(base, variants[variant], sizes[size], block && 'w-full', className);
  const content = (
    <>
      {loading ? <Spinner className="size-4" /> : icon}
      <span>{children}</span>
    </>
  );
  if (to) {
    return (
      <Link to={to} className={cls}>
        {content}
      </Link>
    );
  }
  return (
    <button ref={ref} type={type} className={cls} disabled={disabled || loading} aria-busy={loading || undefined} {...rest}>
      {content}
    </button>
  );
});

export function IconButton({ className, label, children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={clsx(
        'inline-flex size-9 items-center justify-center rounded-full border border-white/10 bg-ink-900/60 text-bone-300 backdrop-blur transition hover:border-gold-400/60 hover:text-gold-200',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}
