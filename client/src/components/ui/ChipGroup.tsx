import clsx from 'clsx';
import { Check } from 'lucide-react';
import { labelize } from '../../lib/format';

interface Props {
  options: string[];
  value: string[];
  onChange: (next: string[]) => void;
  label?: string;
  format?: (option: string) => string;
}

/** Multi-select pill group (e.g. "Currently seeking"). */
export function ChipGroup({ options, value, onChange, label, format = labelize }: Props) {
  const toggle = (opt: string) => onChange(value.includes(opt) ? value.filter((v) => v !== opt) : [...value, opt]);
  return (
    <fieldset className="space-y-2">
      {label && <legend className="mb-2 text-[0.8rem] font-medium text-bone-300">{label}</legend>}
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => {
          const on = value.includes(opt);
          return (
            <button
              type="button"
              key={opt}
              onClick={() => toggle(opt)}
              aria-pressed={on}
              className={clsx(
                'inline-flex items-center gap-2 rounded-full border px-4 py-2 text-[0.82rem] transition-all duration-200',
                on ? 'border-gold-400/70 bg-gold-400/15 text-gold-100 shadow-[0_0_20px_-6px_rgb(214_173_101/0.5)]' : 'border-white/10 text-bone-300 hover:border-white/25 hover:text-bone-100',
              )}
            >
              <span className={clsx('flex size-4 items-center justify-center rounded-full border transition', on ? 'border-gold-400 bg-gold-400 text-ink-950' : 'border-bone-500')}>
                {on && <Check className="size-2.5" strokeWidth={4} />}
              </span>
              {format(opt)}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
