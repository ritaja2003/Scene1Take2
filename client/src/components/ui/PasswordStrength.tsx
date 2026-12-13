import clsx from 'clsx';
import { Check } from 'lucide-react';
import { passwordChecks, passwordStrength } from '../../lib/validation';

const TONES = ['bg-ink-600', 'bg-ember-400', 'bg-gold-500', 'bg-gold-300', 'bg-sage-400'];

export function PasswordStrength({ password }: { password: string }) {
  const { score, label } = passwordStrength(password);
  const checks = passwordChecks(password);
  return (
    <div className="space-y-3" aria-live="polite">
      <div className="flex items-center gap-3">
        <div className="flex flex-1 gap-1.5" role="meter" aria-label="Password strength" aria-valuemin={0} aria-valuemax={4} aria-valuenow={score}>
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-1 flex-1 overflow-hidden rounded-full bg-ink-600">
              <div className={clsx('h-full rounded-full transition-all duration-500', i <= score ? TONES[score] : 'w-0')} style={{ width: i <= score ? '100%' : 0 }} />
            </div>
          ))}
        </div>
        <span className={clsx('w-16 text-right text-[0.72rem] font-medium', score >= 3 ? 'text-gold-300' : score ? 'text-bone-400' : 'text-transparent')}>
          {label || '—'}
        </span>
      </div>
      <ul className="grid grid-cols-1 gap-x-4 gap-y-1.5 sm:grid-cols-2">
        {checks.map((c) => (
          <li key={c.id} className={clsx('flex items-center gap-2 text-[0.75rem] transition-colors', c.ok ? 'text-bone-200' : 'text-bone-500')}>
            <span className={clsx('flex size-3.5 items-center justify-center rounded-full border transition-all', c.ok ? 'border-gold-400 bg-gold-400 text-ink-950' : 'border-bone-600')}>
              {c.ok && <Check className="size-2.5" strokeWidth={4} />}
            </span>
            {c.label}
          </li>
        ))}
      </ul>
    </div>
  );
}
