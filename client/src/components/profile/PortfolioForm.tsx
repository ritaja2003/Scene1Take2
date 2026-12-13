import { useEffect, useState } from 'react';
import { Link2, Plus, Trash2, X } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input, Select, Textarea } from '../ui/Field';
import { Dropzone } from '../ui/Upload';
import { FormAlert } from '../ui/FormAlert';
import { MediaThumb } from './MediaView';
import { api, ApiError } from '../../lib/api';
import { labelize, parseVideoLink } from '../../lib/format';
import { isHttpUrl } from '../../lib/validation';
import { PROFESSIONS } from '../../lib/professions';
import { useMeta } from '../../context/MetaContext';
import { useToast } from '../../context/ToastContext';
import type { MediaAsset, PortfolioItem, Profession } from '../../lib/types';

const STATUSES = ['released', 'in-production', 'in-development', 'available'] as const;
const STATUS_LABEL: Record<(typeof STATUSES)[number], string> = {
  released: 'Released / completed',
  'in-production': 'In production',
  'in-development': 'In development',
  available: 'Available (script / project)',
};

type Draft = Omit<PortfolioItem, 'id' | 'cover' | 'year'> & { year: string };

const empty = (category: string): Draft => ({
  title: '', description: '', category, role: '', year: '', status: 'released', media: [], externalLinks: [], featured: false,
});

interface Props {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  profession: Profession;
  item?: PortfolioItem | null;
}

export function PortfolioForm({ open, onClose, onSaved, profession, item }: Props) {
  const meta = useMeta();
  const toast = useToast();
  const config = PROFESSIONS[profession];
  const categories = meta?.portfolioCategories[profession] ?? [];
  const [draft, setDraft] = useState<Draft>(empty(categories[0] ?? ''));
  const [videoLink, setVideoLink] = useState('');
  const [linkDraft, setLinkDraft] = useState({ label: '', url: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setDraft(item ? { ...item, year: item.year ? String(item.year) : '' } : empty(categories[0] ?? ''));
    setErrors({});
    setFormError('');
    setVideoLink('');
    setLinkDraft({ label: '', url: '' });
  }, [open, item]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setDraft((d) => ({ ...d, [k]: v }));
  const addMedia = (a: MediaAsset) => setDraft((d) => ({ ...d, media: [...d.media, a].slice(0, 12) }));

  const addVideoLink = () => {
    const embed = parseVideoLink(videoLink);
    if (!embed) return setErrors((e) => ({ ...e, videoLink: 'Paste a YouTube or Vimeo link' }));
    addMedia({ url: videoLink, kind: 'embed', provider: embed.provider, thumbnail: embed.thumbnail, name: 'Video' });
    setVideoLink('');
  };

  const addLink = () => {
    if (!isHttpUrl(linkDraft.url)) return setErrors((e) => ({ ...e, link: 'Enter a valid URL starting with https://' }));
    setDraft((d) => ({ ...d, externalLinks: [...d.externalLinks, linkDraft].slice(0, 6) }));
    setLinkDraft({ label: '', url: '' });
  };

  const save = async () => {
    const errs: Record<string, string> = {};
    if (!draft.title.trim()) errs.title = 'Give your project a title';
    if (!draft.category) errs.category = 'Choose a category';
    const yr = draft.year ? Number(draft.year) : undefined;
    if (yr !== undefined && (!Number.isInteger(yr) || yr < 1900 || yr > new Date().getFullYear() + 10)) errs.year = 'Enter a valid year';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setSaving(true);
    setFormError('');
    try {
      const payload = {
        title: draft.title,
        description: draft.description,
        category: draft.category,
        role: draft.role,
        year: yr,
        status: draft.status,
        featured: draft.featured,
        media: draft.media.map(({ url, publicId, kind, provider, name, thumbnail }) => ({ url, publicId, kind, provider, name, thumbnail })),
        externalLinks: draft.externalLinks,
      };
      if (item) await api.put(`/me/portfolio/${item.id}`, payload);
      else await api.post('/me/portfolio', payload);
      toast(item ? 'Project updated' : 'Project added to your portfolio');
      onSaved();
      onClose();
    } catch (err) {
      if (err instanceof ApiError) {
        setErrors(err.fields);
        setFormError(err.message);
      }
    } finally {
      setSaving(false);
    }
  };

  const kinds: ('image' | 'video' | 'document')[] = config.documents ? ['image', 'video', 'document'] : ['image', 'video'];

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title={item ? 'Edit project' : 'Upload work'}
      subtitle={config.workSubtitle}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button onClick={save} loading={saving}>{item ? 'Save changes' : 'Add to portfolio'}</Button>
        </>
      }
    >
      <div className="space-y-6">
        <FormAlert message={formError && !Object.keys(errors).length ? formError : ''} />
        <div className="grid gap-5 sm:grid-cols-[1fr_12rem]">
          <Input label="Project title" value={draft.title} onChange={(e) => set('title', e.target.value)} error={errors.title} maxLength={120} placeholder="e.g. The Salt Road" />
          <Select label="Category" value={draft.category} onChange={(e) => set('category', e.target.value)} error={errors.category}>
            {categories.map((c) => (
              <option key={c} value={c}>{labelize(c)}</option>
            ))}
          </Select>
        </div>
        <div className="grid gap-5 sm:grid-cols-3">
          <Input label={config.roleLabel} value={draft.role} onChange={(e) => set('role', e.target.value)} maxLength={120} optional />
          <Input label="Year" type="number" inputMode="numeric" value={draft.year} onChange={(e) => set('year', e.target.value)} error={errors.year} optional placeholder={String(new Date().getFullYear())} />
          <Select label="Status" value={draft.status} onChange={(e) => set('status', e.target.value as Draft['status'])}>
            {STATUSES.map((s) => (
              <option key={s} value={s}>{STATUS_LABEL[s]}</option>
            ))}
          </Select>
        </div>
        <Textarea label="Description" value={draft.description} onChange={(e) => set('description', e.target.value)} maxLength={3000} rows={4} optional placeholder={profession === 'writer' ? 'Logline, synopsis, format and length…' : 'What was the project about, and what did you bring to it?'} />

        <div className="space-y-3">
          <p className="text-[0.8rem] font-medium text-bone-300">Media <span className="font-normal text-bone-500">· {profession === 'writer' ? 'script PDFs, posters, stills' : 'posters, stills, clips, trailers'}</span></p>
          {draft.media.length > 0 && (
            <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4">
              {draft.media.map((m, i) => (
                <li key={`${m.url}-${i}`} className="group relative aspect-square overflow-hidden rounded-xl border border-white/10">
                  <MediaThumb asset={m} />
                  <span className="absolute bottom-1 left-1 rounded bg-ink-950/70 px-1.5 py-0.5 text-[0.6rem] uppercase tracking-wider text-bone-300">{m.kind}</span>
                  <button type="button" onClick={() => set('media', draft.media.filter((_, j) => j !== i))} className="absolute right-1 top-1 rounded-full bg-ink-950/80 p-1.5 text-bone-300 opacity-100 transition hover:text-ember-300 sm:opacity-0 sm:group-hover:opacity-100" aria-label="Remove media">
                    <X className="size-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
          {draft.media.length < 12 && <Dropzone kinds={kinds} onUploaded={addMedia} compact />}
          <div className="flex gap-2">
            <Input value={videoLink} onChange={(e) => { setVideoLink(e.target.value); setErrors(({ videoLink: _x, ...r }) => r); }} placeholder="Or paste a YouTube / Vimeo link" error={errors.videoLink} className="flex-1" aria-label="Video link" />
            <Button variant="secondary" onClick={addVideoLink} disabled={!videoLink} className="mt-0.5 h-12">Add</Button>
          </div>
        </div>

        <div className="space-y-3">
          <p className="text-[0.8rem] font-medium text-bone-300">External links <span className="font-normal text-bone-500">· IMDb, festival page, press, store</span></p>
          {draft.externalLinks.map((l, i) => (
            <div key={`${l.url}-${i}`} className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-ink-800/60 px-4 py-2.5 text-sm">
              <Link2 className="size-4 shrink-0 text-gold-400" />
              <span className="truncate text-bone-200">{l.label || l.url}</span>
              <button type="button" className="ml-auto text-bone-500 hover:text-ember-300" onClick={() => set('externalLinks', draft.externalLinks.filter((_, j) => j !== i))} aria-label="Remove link">
                <Trash2 className="size-4" />
              </button>
            </div>
          ))}
          {draft.externalLinks.length < 6 && (
            <div className="grid gap-2 sm:grid-cols-[10rem_1fr_auto]">
              <Input value={linkDraft.label} onChange={(e) => setLinkDraft({ ...linkDraft, label: e.target.value })} placeholder="Label" aria-label="Link label" maxLength={80} />
              <Input value={linkDraft.url} onChange={(e) => { setLinkDraft({ ...linkDraft, url: e.target.value }); setErrors(({ link: _x, ...r }) => r); }} placeholder="https://" aria-label="Link URL" error={errors.link} />
              <Button variant="secondary" onClick={addLink} disabled={!linkDraft.url} icon={<Plus className="size-4" />} className="mt-0.5 h-12">Add</Button>
            </div>
          )}
        </div>

        <label className="flex cursor-pointer items-center gap-3 text-sm text-bone-300">
          <input type="checkbox" checked={draft.featured} onChange={(e) => set('featured', e.target.checked)} className="size-4 accent-[var(--color-gold-400)]" />
          Feature this project at the top of my portfolio
        </label>
      </div>
    </Modal>
  );
}
