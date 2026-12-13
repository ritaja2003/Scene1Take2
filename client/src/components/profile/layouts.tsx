import { useState, type ReactNode } from 'react';
import { ProfileHeader } from './ProfileHeader';
import { ShowreelSection } from './ShowreelSection';
import { PortfolioSection } from './PortfolioSection';
import { ExperienceSection } from './ExperienceSection';
import { SeekingSection } from './SeekingSection';
import { DetailsSection } from './DetailsSection';
import { PROFESSIONS } from '../../lib/professions';
import type { Profession, ProfileBundle } from '../../lib/types';

export interface LayoutProps {
  bundle: ProfileBundle;
  isOwner: boolean;
  reload: () => void;
}

/** Shared state for the profile action buttons (header buttons open the section modals). */
function useProfileActions() {
  const [workOpen, setWorkOpen] = useState(false);
  const [expOpen, setExpOpen] = useState(false);
  const [seekOpen, setSeekOpen] = useState(false);
  return { workOpen, setWorkOpen, expOpen, setExpOpen, seekOpen, setSeekOpen };
}

function SubNav({ items }: { items: { id: string; label: string }[] }) {
  return (
    <nav className="sticky top-[72px] z-30 mt-16 border-y border-white/[0.06] bg-ink-900/85 backdrop-blur-xl" aria-label="Profile sections">
      <div className="container-cinema flex gap-7 overflow-x-auto">
        {items.map((i) => (
          <a key={i.id} href={`#${i.id}`} className="whitespace-nowrap border-b-2 border-transparent py-4 text-[0.78rem] uppercase tracking-[0.2em] text-bone-400 transition hover:border-gold-400 hover:text-bone-50">
            {i.label}
          </a>
        ))}
      </div>
    </nav>
  );
}

function Shell({ bundle, isOwner, actions, nav, children }: { bundle: ProfileBundle; isOwner: boolean; actions: ReturnType<typeof useProfileActions>; nav: { id: string; label: string }[]; children: ReactNode }) {
  return (
    <div className="pb-28">
      <ProfileHeader bundle={bundle} isOwner={isOwner} onUploadWork={() => actions.setWorkOpen(true)} onAddExperience={() => actions.setExpOpen(true)} onUpdateAvailability={() => actions.setSeekOpen(true)} />
      <SubNav items={nav} />
      <div className="container-cinema mt-20 space-y-28">{children}</div>
    </div>
  );
}

function sections(profession: Profession, p: LayoutProps, a: ReturnType<typeof useProfileActions>) {
  const config = PROFESSIONS[profession];
  return {
    showreel: (title?: string) => <ShowreelSection reels={p.bundle.profile?.showreels ?? []} isOwner={p.isOwner} onChanged={p.reload} title={title} />,
    work: <PortfolioSection items={p.bundle.portfolio} profession={profession} isOwner={p.isOwner} onChanged={p.reload} formOpen={a.workOpen} setFormOpen={a.setWorkOpen} />,
    experience: (showDirector = true) => <ExperienceSection items={p.bundle.experience} isOwner={p.isOwner} onChanged={p.reload} title={config.experienceTitle} formOpen={a.expOpen} setFormOpen={a.setExpOpen} showDirector={showDirector} />,
    seeking: <SeekingSection seeking={p.bundle.seeking} profession={profession} isOwner={p.isOwner} onChanged={p.reload} formOpen={a.seekOpen} setFormOpen={a.setSeekOpen} />,
    details: <DetailsSection profile={p.bundle.profile} profession={profession} isOwner={p.isOwner} />,
  };
}

export function ActorProfile(p: LayoutProps) {
  const a = useProfileActions();
  const s = sections('actor', p, a);
  return (
    <Shell {...p} actions={a} nav={[{ id: 'showreel', label: 'Showreel' }, { id: 'work', label: 'My Work' }, { id: 'experience', label: 'Experience' }, { id: 'seeking', label: 'Seeking' }, { id: 'skills', label: 'Skills' }]}>
      {s.showreel('Showreel')}
      {s.work}
      {s.experience(true)}
      {s.seeking}
      {s.details}
    </Shell>
  );
}

export function DirectorProfile(p: LayoutProps) {
  const a = useProfileActions();
  const s = sections('director', p, a);
  return (
    <Shell {...p} actions={a} nav={[{ id: 'craft', label: 'At a Glance' }, { id: 'showreel', label: 'Reel' }, { id: 'work', label: 'My Work' }, { id: 'experience', label: 'Experience' }, { id: 'seeking', label: 'Seeking' }]}>
      {s.details}
      {s.showreel('Director’s Reel')}
      {s.work}
      {s.experience(false)}
      {s.seeking}
    </Shell>
  );
}

export function ProducerProfile(p: LayoutProps) {
  const a = useProfileActions();
  const s = sections('producer', p, a);
  return (
    <Shell {...p} actions={a} nav={[{ id: 'craft', label: 'At a Glance' }, { id: 'work', label: 'Productions' }, { id: 'experience', label: 'Experience' }, { id: 'seeking', label: 'Seeking' }]}>
      {s.details}
      {s.work}
      {s.experience(true)}
      {s.seeking}
    </Shell>
  );
}

export function WriterProfile(p: LayoutProps) {
  const a = useProfileActions();
  const s = sections('writer', p, a);
  return (
    <Shell {...p} actions={a} nav={[{ id: 'craft', label: 'At a Glance' }, { id: 'work', label: 'My Work' }, { id: 'experience', label: 'Credits' }, { id: 'seeking', label: 'Seeking' }]}>
      {s.details}
      {s.work}
      {s.experience(true)}
      {s.seeking}
    </Shell>
  );
}

export const PROFILE_LAYOUTS: Record<Profession, (p: LayoutProps) => ReactNode> = {
  actor: ActorProfile,
  director: DirectorProfile,
  producer: ProducerProfile,
  writer: WriterProfile,
};
