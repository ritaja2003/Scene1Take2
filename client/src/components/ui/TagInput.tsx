import { useId, useState, type KeyboardEvent } from 'react';
import { X, Plus } from 'lucide-react';
import clsx from 'clsx';
import { Field, controlClass } from './Field';

interface Props {
  label?: string;
  value: string[];
  onChange: (next: string[]) => void;
  suggestions?: string[];
  placeholder?: string;
  max?: number;
  hint?: string;
  error?: string;
}

/** Free-form tags with quick-add suggestion chips. */
export function TagInput({ label, value, onChange, suggestions = [], placeholder = 'Type and press Enter', max = 30, hint, error }: Props) {
  const id = useId();
  const [draft, setDraft] = useState('');

  const add = (raw: string) => {
    const tag = raw.trim().replace(/\s+/g, ' ').slice(0, 60);
    if (!tag || value.some((v) => v.toLowerCase() === tag.toLowerCase()) || value.length >= max) return;
    onChange([...value, tag]);
    setDraft('');
  };

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      add(draft);
    } else if (e.key === 'Backspace' && !draft && value.length) {
      onChange(value.slice(0, -1));
    }
  };

  const remaining = suggestions.filter((s) => !value.some((v) => v.toLowerCase() === s.toLowerCase()));

  return (
    <Field label={label} hint={hint ?? `${value.length}/${max}`} error={error} id={id}>
      <div className={clsx(controlClass(error), 'flex min-h-12 flex-wrap items-center gap-2 px-2 py-2')}>
        {value.map((tag) => (
          <span key={tag} className="inline-flex items-center gap-1.5 rounded-full border border-gold-400/30 bg-gold-400/10 py-1 pl-3 pr-1.5 text-[0.8rem] text-gold-100">
            {tag}
            <button type="button" onClick={() => onChange(value.filter((v) => v !== tag))} className="rounded-full p-0.5 text-gold-300/70 hover:bg-gold-400/20 hover:text-gold-100" aria-label={`Remove ${tag}`}>
              <X className="size-3" />
            </button>
          </span>
        ))}
        <input
          id={id}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={onKey}
          onBlur={() => draft && add(draft)}
          placeholder={value.length ? '' : placeholder}
          className="h-8 min-w-[8rem] flex-1 bg-transparent px-2 text-[0.95rem] text-bone-50 placeholder:text-bone-500 focus:outline-none"
        />
      </div>
      {remaining.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-1">
          {remaining.slice(0, 14).map((s) => (
            <button
              type="button"
              key={s}
              onClick={() => add(s)}
              className="inline-flex items-center gap-1 rounded-full border border-white/[0.08] px-2.5 py-1 text-[0.75rem] text-bone-400 transition hover:border-gold-400/50 hover:text-gold-200"
            >
              <Plus className="size-3" />
              {s}
            </button>
          ))}
        </div>
      )}
    </Field>
  );
}
