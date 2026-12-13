import { Languages, Sparkles, Ruler, Users, Briefcase, Clapperboard, PenTool, Building2, Clock } from 'lucide-react';
import type { ReactNode } from 'react';
import { ProfileSection } from './Section';
import { Button } from '../ui/Button';
import type { ProfessionalProfile, Profession } from '../../lib/types';

function Card({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <div className="rounded-2xl border border-white/[0.07] bg-ink-850/80 p-6">
      <div className="mb-4 flex items-center gap-2.5 text-gold-300">
        {icon}
        <h3 className="font-sans text-[0.7rem] font-medium uppercase tracking-[0.25em] text-bone-400">{title}</h3>
      </div>
      {children}
    </div>
  );
}

function Tags({ items, empty }: { items?: string[]; empty: string }) {
  if (!items?.length) return <p className="text-sm text-bone-500">{empty}</p>;
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((t) => (
        <span key={t} className="rounded-full bg-white/[0.05] px-3 py-1.5 text-sm text-bone-200">{t}</span>
      ))}
    </div>
  );
}

/** Profession-specific "craft" facts: skills & languages for actors, genres & specialisations for others. */
export function DetailsSection({ profile, profession, isOwner }: { profile: ProfessionalProfile | null; profession: Profession; isOwner: boolean }) {
  const p = profile;
  const edit = isOwner ? <Button to="/profile/edit?tab=craft" size="sm" variant="ghost">Edit details</Button> : undefined;
  const none = isOwner ? 'Add from Edit Profile' : '—';

  if (profession === 'actor') {
    const rep = p?.representation;
    const hasRep = rep && (rep.agency || rep.agentName || rep.email || rep.phone);
    const range = p?.playingAge?.min || p?.playingAge?.max ? `${p?.playingAge?.min ?? '?'}–${p?.playingAge?.max ?? '?'}` : null;
    return (
      <ProfileSection id="skills" eyebrow="Craft" title="Skills & Expertise" action={edit}>
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          <Card icon={<Sparkles className="size-4" />} title="Skills"><Tags items={p?.skills} empty={none} /></Card>
          <Card icon={<Languages className="size-4" />} title="Languages"><Tags items={p?.languages} empty={none} /></Card>
          <Card icon={<Ruler className="size-4" />} title="Casting details">
            <dl className="grid grid-cols-2 gap-4 text-sm">
              <div><dt className="text-bone-500">Playing age</dt><dd className="mt-1 font-display text-2xl text-bone-100">{range ?? '—'}</dd></div>
              <div><dt className="text-bone-500">Height</dt><dd className="mt-1 font-display text-2xl text-bone-100">{p?.heightCm ? `${p.heightCm} cm` : '—'}</dd></div>
            </dl>
          </Card>
          {hasRep && (
            <Card icon={<Users className="size-4" />} title="Representation">
              <div className="space-y-1 text-sm text-bone-200">
                {rep.agency && <p className="font-display text-xl text-bone-50">{rep.agency}</p>}
                {rep.agentName && <p>{rep.agentName}</p>}
                {rep.email && <a href={`mailto:${rep.email}`} className="block text-gold-300 hover:text-gold-200">{rep.email}</a>}
                {rep.phone && <a href={`tel:${rep.phone.replace(/[^+\d]/g, '')}`} className="block text-bone-400 hover:text-bone-200">{rep.phone}</a>}
              </div>
            </Card>
          )}
        </div>
      </ProfileSection>
    );
  }

  const specialTitle = profession === 'writer' ? 'Writing specialisations' : 'Specialisation';
  return (
    <ProfileSection id="craft" eyebrow="Craft" title="At a Glance" action={edit}>
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
        <Card icon={<Clock className="size-4" />} title="Experience">
          <p className="font-display text-5xl text-bone-50">{p?.yearsExperience ?? '—'}<span className="ml-2 font-sans text-sm text-bone-500">{p?.yearsExperience !== undefined ? 'years' : ''}</span></p>
        </Card>
        <Card icon={<Clapperboard className="size-4" />} title="Genres"><Tags items={p?.genres} empty={none} /></Card>
        {profession === 'producer' ? (
          <Card icon={<Building2 className="size-4" />} title="Production company">
            <p className="font-display text-2xl text-bone-100">{p?.productionCompany || '—'}</p>
          </Card>
        ) : (
          <Card icon={profession === 'writer' ? <PenTool className="size-4" /> : <Briefcase className="size-4" />} title={specialTitle}><Tags items={p?.specializations} empty={none} /></Card>
        )}
        <Card icon={<Languages className="size-4" />} title="Languages"><Tags items={p?.languages} empty={none} /></Card>
      </div>
    </ProfileSection>
  );
}
