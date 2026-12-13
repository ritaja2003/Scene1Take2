import { useRef, type ClipboardEvent, type KeyboardEvent } from 'react';
import clsx from 'clsx';

interface Props {
  value: string;
  onChange: (value: string) => void;
  onComplete?: (value: string) => void;
  error?: boolean;
  disabled?: boolean;
  autoFocus?: boolean;
}

/** Six-box one-time-code input with paste, arrow-key and backspace support. */
export function OtpInput({ value, onChange, onComplete, error, disabled, autoFocus }: Props) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const digits = Array.from({ length: 6 }, (_, i) => value[i] ?? '');

  const setAt = (index: number, digit: string) => {
    const next = digits.slice();
    next[index] = digit;
    const joined = next.join('').slice(0, 6);
    onChange(joined);
    if (joined.length === 6 && !joined.includes('') && /^\d{6}$/.test(joined)) onComplete?.(joined);
  };

  const handleChange = (index: number, raw: string) => {
    const digit = raw.replace(/\D/g, '').slice(-1);
    if (!digit) return;
    setAt(index, digit);
    if (index < 5) refs.current[index + 1]?.focus();
  };

  const handleKey = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      e.preventDefault();
      if (digits[index]) setAt(index, '');
      else if (index > 0) {
        refs.current[index - 1]?.focus();
        setAt(index - 1, '');
      }
    } else if (e.key === 'ArrowLeft' && index > 0) refs.current[index - 1]?.focus();
    else if (e.key === 'ArrowRight' && index < 5) refs.current[index + 1]?.focus();
  };

  const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    e.preventDefault();
    onChange(pasted);
    refs.current[Math.min(pasted.length, 5)]?.focus();
    if (pasted.length === 6) onComplete?.(pasted);
  };

  return (
    <div className="flex justify-between gap-2 sm:gap-3" role="group" aria-label="6-digit verification code">
      {digits.map((d, i) => (
        <input
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          value={d}
          inputMode="numeric"
          autoComplete={i === 0 ? 'one-time-code' : 'off'}
          pattern="\d*"
          maxLength={1}
          disabled={disabled}
          autoFocus={autoFocus && i === 0}
          aria-label={`Digit ${i + 1}`}
          onChange={(e) => handleChange(i, e.target.value)}
          onKeyDown={(e) => handleKey(i, e)}
          onPaste={handlePaste}
          onFocus={(e) => e.target.select()}
          className={clsx(
            'h-14 w-full min-w-0 rounded-xl border bg-ink-800/80 text-center font-display text-3xl text-bone-50 transition-all focus:outline-none focus:ring-4 sm:h-16',
            error ? 'border-ember-400/70 focus:ring-ember-500/15' : d ? 'border-gold-400/50 focus:ring-gold-400/10' : 'border-white/10 focus:border-gold-400/70 focus:ring-gold-400/10',
            i === 2 && 'mr-2 sm:mr-3',
          )}
        />
      ))}
    </div>
  );
}
