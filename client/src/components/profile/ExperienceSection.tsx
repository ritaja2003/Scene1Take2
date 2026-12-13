import { useEffect, useState } from 'react';
import { Briefcase, Pencil, Plus, Trash2 } from 'lucide-react';
import { ProfileSection } from './Section';
import { Button, IconButton } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { Input, Textarea } from '../ui/Field';
import { EmptyState } from '../ui/EmptyState';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { FormAlert } from '../ui/FormAlert';
import { api, ApiError } from '../../lib/api';
import { dateRange, toMonthInput } from '../../lib/format';
import { useToast } from '../../context/ToastContext';
import type { ExperienceItem } from '../../lib/types';

type Draft = Omit<ExperienceItem, 'id'>;
const empty: Draft = { project: '', organization: '', director: '', role: '', description: '', startDate: '', endDate: '', current: false };

function ExperienceForm({ open, item, onClose, onSaved, showDirector }: { open: boolean; item: ExperienceItem | null; onClose: () => void; onSaved: () => void; showDirector: boolean }) {
  const toast = useToast();
  const [draft, setDraft] = useState<Draft>(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setDraft(item ? { ...item, startDate: toMonthInput(item.startDate), endDate: toMonthInput(item.endDate) } : empty);
    setErrors({});
    setFormError('');
  }, [open, item]);

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setDraft((d) => ({ ...d, [k]: v }));

  const save = async () => {
    const errs: Record<string, string> = {};
    if (!draft.project.trim()) errs.project = 'Project name is required';
    if (!draft.role.trim()) errs.role = 'Role is required';
    if (draft.startDate && draft.endDate && !draft.current && draft.endDate < draft.startDate) errs.endDate = 'End must be after start';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setSaving(true);
    try {
      const payload = { ...draft, endDate: draft.current ? '' : draft.endDate };
      if (item) await api.put(`/me/experience/${item.id}`, payload);
      else await api.post('/me/experience', payload);
      toast(item ? 'Experience updated' : 'Experience added');
      onSaved();
      onClose();
    } catch (err) {
      if (err instanceof ApiError) {
        setErrors(err.fields);
        setFormError(Object.keys(err.fields).length ? '' : err.message);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={item ? 'Edit experience' : 'Add experience'} footer={<><Button variant="ghost" onClick={onClose}>Cancel</Button><Button onClick={save} loading={saving}>Save</Button></>}>
      <div className="space-y-5">
        <FormAlert message={formError} />
        <Input label="Project name" value={draft.project} onChange={(e) => set('project', e.target.value)} error={errors.project} maxLength={120} placeholder="e.g. Monsoon Letters" />
        <div className="grid gap-5 sm:grid-cols-2">
          <Input label="Role" value={draft.role} onChange={(e) => set('role', e.target.value)} error={errors.role} maxLength={120} placeholder="e.g. Supporting — Meera" />
          <Input label="Production house / company" value={draft.organization} onChange={(e) => set('organization', e.target.value)} maxLength={120} optional />
        </div>
        {showDirector && <Input label="Director" value={draft.director} onChange={(e) => set('director', e.target.value)} maxLength={120} optional />}
        <div className="grid gap-5 sm:grid-cols-2">
          <Input label="Start" type="month" value={draft.startDate ?? ''} onChange={(e) => set('startDate', e.target.value)} optional />
          <Input label="End" type="month" value={draft.current ? '' : (draft.endDate ?? '')} onChange={(e) => set('endDate', e.target.value)} disabled={draft.current} error={errors.endDate} optional />
        </div>
        <label className="flex cursor-pointer items-center gap-3 text-sm text-bone-300">
          <input type="checkbox" checked={draft.current} onChange={(e) => set('current', e.target.checked)} className="size-4 accent-[var(--color-gold-400)]" />
          I’m currently working on this
        </label>
        <Textarea label="Description" value={draft.description} onChange={(e) => set('description', e.target.value)} maxLength={2000} rows={4} optional />
      </div>
    </Modal>
  );
}

export function ExperienceSection({ items, isOwner, onChanged, title, formOpen, setFormOpen, showDirector = true }: { items: ExperienceItem[]; isOwner: boolean; onChanged: () => void; title: string; formOpen: boolean; setFormOpen: (o: boolean) => void; showDirector?: boolean }) {
  const toast = useToast();
  const [editing, setEditing] = useState<ExperienceItem | null>(null);
  const [deleting, setDeleting] = useState<ExperienceItem | null>(null);
  const [busy, setBusy] = useState(false);

  if (!isOwner && items.length === 0) return null;

  const remove = async () => {
    if (!deleting) return;
    setBusy(true);
    try {
      await api.delete(`/me/experience/${deleting.id}`);
      toast('Experience removed');
      setDeleting(null);
      onChanged();
    } finally {
      setBusy(false);
    }
  };

  return (
    <ProfileSection id="experience" eyebrow="Credits" title={title} action={isOwner ? <Button size="sm" variant="secondary" icon={<Plus className="size-4" />} onClick={() => { setEditing(null); setFormOpen(true); }}>Add Experience</Button> : undefined}>
      {items.length === 0 ? (
        <EmptyState icon={<Briefcase className="size-6" />} title="No credits yet" message="List productions, companies and collaborators you’ve worked with." action={<Button onClick={() => setFormOpen(true)}>Add your first credit</Button>} />
      ) : (
        <ol className="relative space-y-1 border-l border-white/[0.08] pl-8">
          {items.map((x) => (
            <li key={x.id} className="group relative rounded-2xl p-5 transition hover:bg-white/[0.02]">
              <span className="absolute -left-[2.35rem] top-7 size-3 rounded-full border-2 border-gold-400 bg-ink-900" />
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-[0.7rem] uppercase tracking-[0.2em] text-gold-300/90">{dateRange(x.startDate, x.endDate, x.current) || '—'}</p>
                  <h3 className="mt-1.5 text-2xl text-bone-50">{x.project}</h3>
                  <p className="mt-1 text-sm text-bone-300">
                    <span className="text-bone-100">{x.role}</span>
                    {x.organization && <> · {x.organization}</>}
                    {x.director && <> · Dir. {x.director}</>}
                  </p>
                </div>
                {isOwner && (
                  <div className="flex gap-1.5 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100">
                    <IconButton label="Edit experience" onClick={() => { setEditing(x); setFormOpen(true); }}><Pencil className="size-3.5" /></IconButton>
                    <IconButton label="Delete experience" onClick={() => setDeleting(x)} className="hover:text-ember-300!"><Trash2 className="size-3.5" /></IconButton>
                  </div>
                )}
              </div>
              {x.description && <p className="mt-3 max-w-3xl whitespace-pre-line text-sm leading-relaxed text-bone-400">{x.description}</p>}
            </li>
          ))}
        </ol>
      )}
      {isOwner && <ExperienceForm open={formOpen} item={editing} onClose={() => { setFormOpen(false); setEditing(null); }} onSaved={onChanged} showDirector={showDirector} />}
      <ConfirmDialog open={Boolean(deleting)} title="Remove experience?" message={`“${deleting?.project}” will be removed from your profile.`} onCancel={() => setDeleting(null)} onConfirm={remove} loading={busy} />
    </ProfileSection>
  );
}
