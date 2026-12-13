import { useEffect, useState } from 'react';
import { CalendarCheck, Compass } from 'lucide-react';
import clsx from 'clsx';
import { ProfileSection } from './Section';
import { SeekingFields } from './SeekingFields';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { api, ApiError } from '../../lib/api';
import { AVAILABILITY_LABEL, AVAILABILITY_TONE, labelize } from '../../lib/format';
import { PROFESSIONS } from '../../lib/professions';
import { useToast } from '../../context/ToastContext';
import type { Profession, Seeking } from '../../lib/types';

const EMPTY: Seeking = { categories: [], description: '', availability: 'available' };

export function SeekingSection({ seeking, profession, isOwner, onChanged, formOpen, setFormOpen }: { seeking: Seeking | null; profession: Profession; isOwner: boolean; onChanged: () => void; formOpen: boolean; setFormOpen: (o: boolean) => void }) {
  const toast = useToast();
  const config = PROFESSIONS[profession];
  const [draft, setDraft] = useState<Seeking>(seeking ?? EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (formOpen) setDraft(seeking ?? EMPTY);
  }, [formOpen, seeking]);

  const s = seeking ?? EMPTY;
  if (!isOwner && !s.categories.length && !s.description) return null;

  const save = async () => {
    setSaving(true);
    setError('');
    try {
      await api.put('/me/seeking', { categories: draft.categories, description: draft.description, availability: draft.availability });
      toast('Availability updated');
      setFormOpen(false);
      onChanged();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not save');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ProfileSection id="seeking" eyebrow="Open to" title={config.seekingTitle} action={isOwner ? <Button size="sm" variant="secondary" icon={<CalendarCheck className="size-4" />} onClick={() => setFormOpen(true)}>Update Availability</Button> : undefined}>
      <div className="relative overflow-hidden rounded-3xl border border-white/[0.07] bg-ink-850 p-7 sm:p-10">
        <div className="pointer-events-none absolute -right-20 -top-20 size-72 rounded-full bg-gold-400/[0.06] blur-3xl" />
        <div className="relative flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-ink-900 px-4 py-2 text-sm text-bone-100">
            <span className={clsx('relative flex size-2.5', s.availability !== 'busy' && 'animate-pulse')}>
              <span className={clsx('size-2.5 rounded-full', AVAILABILITY_TONE[s.availability])} />
            </span>
            {AVAILABILITY_LABEL[s.availability]}
          </span>
        </div>
        {s.categories.length > 0 ? (
          <ul className="relative mt-6 flex flex-wrap gap-2.5">
            {s.categories.map((c) => (
              <li key={c} className="rounded-full border border-gold-400/30 bg-gold-400/[0.08] px-4 py-2 text-sm text-gold-100">{labelize(c)}</li>
            ))}
          </ul>
        ) : (
          <p className="relative mt-6 flex items-center gap-2 text-sm text-bone-500"><Compass className="size-4" /> {isOwner ? 'Select the opportunities you’re open to so the right people can find you.' : 'Not specified.'}</p>
        )}
        {s.description && <p className="relative mt-6 max-w-3xl whitespace-pre-line leading-relaxed text-bone-300">{s.description}</p>}
      </div>
      {isOwner && (
        <Modal open={formOpen} onClose={() => setFormOpen(false)} title="Update availability" subtitle={config.seekingPrompt} size="lg" footer={<><Button variant="ghost" onClick={() => setFormOpen(false)}>Cancel</Button><Button onClick={save} loading={saving}>Save</Button></>}>
          {error && <p className="mb-4 text-sm text-ember-300">{error}</p>}
          <SeekingFields profession={profession} value={draft} onChange={setDraft} />
        </Modal>
      )}
    </ProfileSection>
  );
}
