import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clapperboard, ExternalLink, FileText, Pencil, Play, Star, Trash2, Upload } from 'lucide-react';
import clsx from 'clsx';
import { ProfileSection } from './Section';
import { MediaView } from './MediaView';
import { PortfolioForm } from './PortfolioForm';
import { Button, IconButton } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { EmptyState } from '../ui/EmptyState';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { PosterArt } from '../ui/PosterArt';
import { api, mediaUrl } from '../../lib/api';
import { labelize, prettyHost } from '../../lib/format';
import { PROFESSIONS } from '../../lib/professions';
import { useToast } from '../../context/ToastContext';
import type { PortfolioItem, Profession } from '../../lib/types';

const PALETTES: [string, string][] = [['#6b4a2a', '#120c08'], ['#2f4650', '#0a1012'], ['#5e2f33', '#130a0b'], ['#4b4636', '#0e0d0a'], ['#3b3f58', '#0b0c12']];

function PortfolioCard({ item, index, isOwner, onOpen, onEdit, onDelete }: { item: PortfolioItem; index: number; isOwner: boolean; onOpen: () => void; onEdit: () => void; onDelete: () => void }) {
  const cover = mediaUrl(item.cover);
  const hasVideo = item.media.some((m) => m.kind === 'video' || m.kind === 'embed');
  const hasDoc = item.media.some((m) => m.kind === 'document');
  return (
    <motion.article layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.5, delay: Math.min(index, 8) * 0.04 }} className="group relative">
      <button onClick={onOpen} className="block w-full text-left" aria-label={`Open ${item.title}`}>
        <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-white/[0.07] bg-ink-800 shadow-[var(--shadow-card)]">
          <div className="absolute inset-0 transition duration-[1.2s] ease-[var(--ease-cinematic)] group-hover:scale-105">
            {cover ? <img src={cover} alt="" className="size-full object-cover" loading="lazy" /> : <PosterArt name={item.title} palette={PALETTES[index % PALETTES.length]} variant={index} />}
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/20 to-transparent" />
          <div className="absolute left-3 top-3 flex gap-1.5">
            <span className="rounded-full border border-white/15 bg-ink-950/60 px-2.5 py-1 text-[0.6rem] uppercase tracking-[0.18em] text-bone-200 backdrop-blur">{labelize(item.category)}</span>
            {item.featured && (
              <span className="flex items-center gap-1 rounded-full bg-gold-400 px-2 py-1 text-[0.6rem] font-semibold uppercase tracking-wider text-ink-950">
                <Star className="size-2.5 fill-current" /> Featured
              </span>
            )}
          </div>
          {(hasVideo || hasDoc) && (
            <div className="absolute right-3 top-3 flex size-8 items-center justify-center rounded-full bg-ink-950/60 text-gold-200 backdrop-blur">
              {hasVideo ? <Play className="size-3.5 fill-current" /> : <FileText className="size-3.5" />}
            </div>
          )}
          <div className="absolute inset-x-0 bottom-0 p-5">
            <p className="text-[0.7rem] uppercase tracking-[0.2em] text-gold-300/90">{[item.year, item.status !== 'released' ? labelize(item.status) : null].filter(Boolean).join(' · ')}</p>
            <h3 className="mt-1 text-2xl leading-tight text-bone-50">{item.title}</h3>
            {item.role && <p className="mt-1 text-sm italic text-bone-300">{item.role}</p>}
          </div>
        </div>
      </button>
      {isOwner && (
        <div className="absolute right-3 top-14 flex flex-col gap-1.5 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100">
          <IconButton label="Edit project" onClick={onEdit}><Pencil className="size-3.5" /></IconButton>
          <IconButton label="Delete project" onClick={onDelete} className="hover:text-ember-300!"><Trash2 className="size-3.5" /></IconButton>
        </div>
      )}
    </motion.article>
  );
}

function PortfolioViewer({ item, onClose }: { item: PortfolioItem | null; onClose: () => void }) {
  const [active, setActive] = useState(0);
  const media = item?.media ?? [];
  const current = media[active];
  return (
    <Modal open={Boolean(item)} onClose={() => { setActive(0); onClose(); }} size="xl" title={item?.title} subtitle={item ? [labelize(item.category), item.role, item.year].filter(Boolean).join(' · ') : ''}>
      {item && (
        <div className="space-y-6">
          {current && (
            <div className="overflow-hidden rounded-2xl border border-white/[0.07] bg-black">
              <div className={clsx(current.kind === 'image' ? 'max-h-[60vh]' : 'aspect-video', 'flex items-center justify-center')}>
                <MediaView key={current.url} asset={current} title={item.title} className={current.kind === 'image' ? 'max-h-[60vh]' : ''} />
              </div>
            </div>
          )}
          {media.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {media.map((m, i) => (
                <button key={`${m.url}-${i}`} onClick={() => setActive(i)} className={clsx('relative size-16 shrink-0 overflow-hidden rounded-lg border transition', i === active ? 'border-gold-400' : 'border-white/10 opacity-60 hover:opacity-100')} aria-label={`Show media ${i + 1}`}>
                  {m.kind === 'image' || m.thumbnail ? <img src={mediaUrl(m.thumbnail || m.url)} alt="" className="size-full object-cover" /> : <span className="flex size-full items-center justify-center bg-ink-700 text-gold-300">{m.kind === 'document' ? <FileText className="size-4" /> : <Play className="size-4" />}</span>}
                </button>
              ))}
            </div>
          )}
          {item.description && <p className="whitespace-pre-line leading-relaxed text-bone-200">{item.description}</p>}
          {item.externalLinks.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {item.externalLinks.map((l) => (
                <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-sm text-bone-200 transition hover:border-gold-400/60 hover:text-gold-200">
                  {l.label || prettyHost(l.url)} <ExternalLink className="size-3.5" />
                </a>
              ))}
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}

interface Props {
  items: PortfolioItem[];
  profession: Profession;
  isOwner: boolean;
  onChanged: () => void;
  formOpen: boolean;
  setFormOpen: (open: boolean) => void;
}

export function PortfolioSection({ items, profession, isOwner, onChanged, formOpen, setFormOpen }: Props) {
  const toast = useToast();
  const config = PROFESSIONS[profession];
  const [filter, setFilter] = useState('all');
  const [viewing, setViewing] = useState<PortfolioItem | null>(null);
  const [editing, setEditing] = useState<PortfolioItem | null>(null);
  const [deleting, setDeleting] = useState<PortfolioItem | null>(null);
  const [busy, setBusy] = useState(false);

  const categories = useMemo(() => [...new Set(items.map((i) => i.category))], [items]);
  const shown = filter === 'all' ? items : items.filter((i) => i.category === filter);

  const remove = async () => {
    if (!deleting) return;
    setBusy(true);
    try {
      await api.delete(`/me/portfolio/${deleting.id}`);
      toast('Project deleted');
      setDeleting(null);
      onChanged();
    } finally {
      setBusy(false);
    }
  };

  if (!isOwner && items.length === 0) return null;

  return (
    <ProfileSection
      id="work"
      eyebrow="Portfolio"
      title={config.workTitle}
      subtitle={config.workSubtitle}
      action={isOwner ? <Button size="sm" icon={<Upload className="size-4" />} onClick={() => { setEditing(null); setFormOpen(true); }}>Upload Work</Button> : undefined}
    >
      {items.length === 0 ? (
        <EmptyState icon={<Clapperboard className="size-6" />} title="Your stage is set" message="Add films, performances, scripts or productions — with posters, stills, trailers and links." action={<Button onClick={() => setFormOpen(true)}>Upload your first project</Button>} />
      ) : (
        <>
          {categories.length > 1 && (
            <div className="mb-6 flex flex-wrap gap-2" role="tablist" aria-label="Filter by category">
              {['all', ...categories].map((c) => (
                <button key={c} role="tab" aria-selected={filter === c} onClick={() => setFilter(c)} className={clsx('rounded-full px-4 py-1.5 text-xs transition', filter === c ? 'bg-bone-100 text-ink-950' : 'border border-white/10 text-bone-300 hover:text-bone-50')}>
                  {c === 'all' ? `All (${items.length})` : labelize(c)}
                </button>
              ))}
            </div>
          )}
          <motion.div layout className="grid grid-cols-1 gap-5 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            <AnimatePresence>
              {shown.map((item, i) => (
                <PortfolioCard key={item.id} item={item} index={i} isOwner={isOwner} onOpen={() => setViewing(item)} onEdit={() => { setEditing(item); setFormOpen(true); }} onDelete={() => setDeleting(item)} />
              ))}
            </AnimatePresence>
          </motion.div>
        </>
      )}
      <PortfolioViewer item={viewing} onClose={() => setViewing(null)} />
      {isOwner && <PortfolioForm open={formOpen} onClose={() => { setFormOpen(false); setEditing(null); }} onSaved={onChanged} profession={profession} item={editing} />}
      <ConfirmDialog open={Boolean(deleting)} title="Delete project?" message={`“${deleting?.title}” and its uploaded media will be permanently removed.`} onCancel={() => setDeleting(null)} onConfirm={remove} loading={busy} />
    </ProfileSection>
  );
}
