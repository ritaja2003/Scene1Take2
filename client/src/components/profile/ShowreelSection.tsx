import { useState } from 'react';
import { Film, Plus, Star, Trash2 } from 'lucide-react';
import clsx from 'clsx';
import { ProfileSection } from './Section';
import { MediaView } from './MediaView';
import { ShowreelForm, emptyShowreel, validateShowreel, type ShowreelDraft } from './ShowreelForm';
import { Button, IconButton } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { EmptyState } from '../ui/EmptyState';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { api, ApiError, mediaUrl } from '../../lib/api';
import { useToast } from '../../context/ToastContext';
import type { MediaAsset, Showreel } from '../../lib/types';

function reelAsset(r: Showreel) {
  const isFile = r.provider === 'cloudinary' || r.provider === 'local';
  const isEmbed = r.provider === 'youtube' || r.provider === 'vimeo';
  // Plain links fall through MediaView's kind switch to an external "Watch video" link.
  const kind = (isFile ? 'video' : isEmbed ? 'embed' : 'link') as MediaAsset['kind'];
  return { url: r.url, kind, provider: r.provider };
}

export function ShowreelSection({ reels, isOwner, onChanged, title = 'Showreel' }: { reels: Showreel[]; isOwner: boolean; onChanged: () => void; title?: string }) {
  const toast = useToast();
  const primary = reels.find((r) => r.primary) ?? reels[0];
  const [activeId, setActiveId] = useState<string | undefined>();
  const active = reels.find((r) => r.id === activeId) ?? primary;
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState<ShowreelDraft>(emptyShowreel);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<Showreel | null>(null);

  if (!isOwner && reels.length === 0) return null;

  const save = async () => {
    const v = validateShowreel(draft) ?? (!draft.url ? 'Add a link or upload a video' : null);
    if (v) return setError(v);
    setSaving(true);
    try {
      await api.post('/me/showreels', draft);
      toast('Showreel added');
      setAdding(false);
      setDraft(emptyShowreel);
      onChanged();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not save');
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!deleting) return;
    setSaving(true);
    try {
      await api.delete(`/me/showreels/${deleting.id}`);
      toast('Showreel removed');
      setDeleting(null);
      setActiveId(undefined);
      onChanged();
    } finally {
      setSaving(false);
    }
  };

  const makePrimary = async (r: Showreel) => {
    await api.patch(`/me/showreels/${r.id}/primary`);
    toast('Featured showreel updated');
    onChanged();
  };

  return (
    <ProfileSection
      id="showreel"
      eyebrow="Watch"
      title={title}
      action={isOwner && reels.length < 6 ? <Button size="sm" variant="secondary" icon={<Plus className="size-4" />} onClick={() => setAdding(true)}>Add showreel</Button> : undefined}
    >
      {reels.length === 0 ? (
        <EmptyState icon={<Film className="size-6" />} title="Your showreel goes here" message="Paste a YouTube or Vimeo link, or upload a video. It’s the first thing casting teams will watch." action={<Button onClick={() => setAdding(true)}>Add showreel</Button>} />
      ) : (
        <div className="grid gap-5 lg:grid-cols-[1fr_18rem]">
          <div className="relative overflow-hidden rounded-3xl border border-white/[0.07] bg-black shadow-[0_40px_80px_-40px_rgba(0,0,0,0.9)]">
            <div className="aspect-video">{active && <MediaView key={active.id} asset={reelAsset(active)} title={active.title} />}</div>
          </div>
          <div className="flex gap-3 overflow-x-auto lg:flex-col lg:overflow-visible">
            {reels.map((r) => (
              <div
                key={r.id}
                className={clsx(
                  'group relative flex min-w-[15rem] cursor-pointer items-center gap-3 rounded-2xl border p-3 transition lg:min-w-0',
                  r.id === active?.id ? 'border-gold-400/50 bg-gold-400/[0.06]' : 'border-white/[0.07] hover:border-white/20',
                )}
                onClick={() => setActiveId(r.id)}
              >
                <div className="flex aspect-video w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-ink-700">
                  {r.thumbnail ? <img src={mediaUrl(r.thumbnail)} alt="" className="size-full object-cover" /> : <Film className="size-5 text-gold-300" />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-bone-100">{r.title}</p>
                  <p className="text-xs capitalize text-bone-500">{r.primary ? 'Featured' : r.provider === 'local' || r.provider === 'cloudinary' ? 'Uploaded' : r.provider}</p>
                </div>
                {isOwner && (
                  <div className="flex gap-1 opacity-100 transition lg:opacity-0 lg:group-hover:opacity-100" onClick={(e) => e.stopPropagation()}>
                    {!r.primary && (
                      <IconButton label="Feature this showreel" onClick={() => makePrimary(r)} className="size-8">
                        <Star className="size-3.5" />
                      </IconButton>
                    )}
                    <IconButton label="Delete showreel" onClick={() => setDeleting(r)} className="size-8 hover:text-ember-300!">
                      <Trash2 className="size-3.5" />
                    </IconButton>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <Modal
        open={adding}
        onClose={() => setAdding(false)}
        title="Add a showreel"
        footer={
          <>
            <Button variant="ghost" onClick={() => setAdding(false)}>Cancel</Button>
            <Button onClick={save} loading={saving}>Save showreel</Button>
          </>
        }
      >
        <ShowreelForm value={draft} onChange={(d) => { setDraft(d); setError(''); }} error={error} />
        {error && draft.provider && <p className="mt-3 text-sm text-ember-300">{error}</p>}
      </Modal>
      <ConfirmDialog open={Boolean(deleting)} title="Delete showreel?" message={`“${deleting?.title}” will be removed from your profile.`} onCancel={() => setDeleting(null)} onConfirm={remove} loading={saving} />
    </ProfileSection>
  );
}
