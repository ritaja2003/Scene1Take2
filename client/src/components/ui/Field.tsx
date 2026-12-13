import { forwardRef, useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import clsx from 'clsx';

export const controlClass = (error?: string) =>
  clsx(
    'w-full rounded-xl border bg-ink-800/80 px-4 text-[0.95rem] text-bone-50 placeholder:text-bone-500 transition-all duration-200',
    'focus:outline-none focus:ring-4 focus:bg-ink-800',
    error
      ? 'border-ember-400/70 focus:border-ember-400 focus:ring-ember-500/15'
      : 'border-white/[0.08] hover:border-white/15 focus:border-gold-400/70 focus:ring-gold-400/10',
  );

interface FieldProps {
  label?: string;
  hint?: ReactNode;
  error?: string;
  optional?: boolean;
  id: string;
  children: ReactNode;
  className?: string;
}

export function Field({ label, hint, error, optional, id, children, className }: FieldProps) {
  return (
    <div className={clsx('space-y-1.5', className)}>
      {label && (
        <label htmlFor={id} className="flex items-baseline justify-between text-[0.8rem] font-medium text-bone-300">
          <span>{label}</span>
          {optional && <span className="text-[0.7rem] font-normal text-bone-500">Optional</span>}
        </label>
      )}
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-[0.78rem] text-ember-300" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="text-[0.75rem] text-bone-500">{hint}</p>
      ) : null}
    </div>
  );
}

type InputProps = InputHTMLAttributes<HTMLInputElement> & { label?: string; hint?: ReactNode; error?: string; optional?: boolean; trailing?: ReactNode };

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, hint, error, optional, trailing, className, id, ...rest },
  ref,
) {
  const autoId = useId();
  const fid = id ?? autoId;
  return (
    <Field label={label} hint={hint} error={error} optional={optional} id={fid} className={className}>
      <div className="relative">
        <input
          ref={ref}
          id={fid}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={error ? `${fid}-error` : undefined}
          className={clsx(controlClass(error), 'h-12', trailing && 'pr-12')}
          {...rest}
        />
        {trailing && <div className="absolute inset-y-0 right-2 flex items-center">{trailing}</div>}
      </div>
    </Field>
  );
});

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string; hint?: ReactNode; error?: string; optional?: boolean };

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, hint, error, optional, className, id, maxLength, value, ...rest },
  ref,
) {
  const autoId = useId();
  const fid = id ?? autoId;
  const count = typeof value === 'string' ? value.length : 0;
  return (
    <Field
      label={label}
      error={error}
      optional={optional}
      id={fid}
      className={className}
      hint={
        maxLength ? (
          <span className="flex justify-between gap-4">
            <span>{hint}</span>
            <span className={clsx(count > maxLength * 0.9 && 'text-gold-400')}>
              {count}/{maxLength}
            </span>
          </span>
        ) : (
          hint
        )
      }
    >
      <textarea
        ref={ref}
        id={fid}
        value={value}
        maxLength={maxLength}
        aria-invalid={Boolean(error) || undefined}
        className={clsx(controlClass(error), 'min-h-28 resize-y py-3 leading-relaxed')}
        {...rest}
      />
    </Field>
  );
});

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & { label?: string; hint?: ReactNode; error?: string; optional?: boolean };

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { label, hint, error, optional, className, id, children, ...rest },
  ref,
) {
  const autoId = useId();
  const fid = id ?? autoId;
  return (
    <Field label={label} hint={hint} error={error} optional={optional} id={fid} className={className}>
      <div className="relative">
        <select
          ref={ref}
          id={fid}
          aria-invalid={Boolean(error) || undefined}
          className={clsx(controlClass(error), 'h-12 appearance-none pr-10 [&>option]:bg-ink-800')}
          {...rest}
        >
          {children}
        </select>
        <svg className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-bone-400" viewBox="0 0 20 20" fill="currentColor" aria-hidden>
          <path d="M5.23 7.21a.75.75 0 011.06.02L10 11.06l3.71-3.83a.75.75 0 111.08 1.04l-4.25 4.39a.75.75 0 01-1.08 0L5.21 8.27a.75.75 0 01.02-1.06z" />
        </svg>
      </div>
    </Field>
  );
});
