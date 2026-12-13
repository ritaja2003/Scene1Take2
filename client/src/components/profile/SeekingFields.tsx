import clsx from 'clsx';
import { ChipGroup } from '../ui/ChipGroup';
import { Textarea } from '../ui/Field';
import { useMeta } from '../../context/MetaContext';
import { AVAILABILITY_LABEL, AVAILABILITY_TONE } from '../../lib/format';
import { PROFESSIONS } from '../../lib/professions';
import type { Availability, Profession, Seeking } from '../../lib/types';

const AVAILABILITY: Availability[] = ['available', 'open-to-offers', 'busy'];

export function SeekingFields({ profession, value, onChange }: { profession: Profession; value: Seeking; onChange: (s: Seeking) => void }) {
  const meta = useMeta();
  return (
    <div className="space-y-7">
      <fieldset>
        <legend className="mb-3 text-[0.8rem] font-medium text-bone-300">Availability</legend>
        <div className="grid gap-3 sm:grid-cols-3">
          {AVAILABILITY.map((a) => (
            <button
              type="button"
              key={a}
              onClick={() => onChange({ ...value, availability: a })}
              aria-pressed={value.availability === a}
              className={clsx(
                'flex items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition',
                value.availability === a ? 'border-gold-400/60 bg-gold-400/10 text-bone-50' : 'border-white/10 text-bone-300 hover:border-white/25',
              )}
            >
              <span className={clsx('size-2.5 rounded-full', AVAILABILITY_TONE[a])} />
              {AVAILABILITY_LABEL[a]}
            </button>
          ))}
        </div>
      </fieldset>
      <ChipGroup label={PROFESSIONS[profession].seekingPrompt} options={meta?.seekingOptions[profession] ?? []} value={value.categories} onChange={(categories) => onChange({ ...value, categories })} />
      <Textarea
        label="Tell people more"
        optional
        value={value.description}
        onChange={(e) => onChange({ ...value, description: e.target.value })}
        maxLength={1000}
        rows={3}
        placeholder="e.g. Available for shoots in Europe from March. Especially keen on character-driven drama."
      />
    </div>
  );
}
