import { Input } from '../ui/Field';
import { TagInput } from '../ui/TagInput';
import { useMeta } from '../../context/MetaContext';
import type { ProfessionalProfile, Profession } from '../../lib/types';

export type ProfessionalDraft = Partial<Omit<ProfessionalProfile, 'id' | 'profession' | 'showreels'>>;

const LANGUAGE_SUGGESTIONS = ['English', 'Hindi', 'Spanish', 'French', 'Mandarin', 'Arabic', 'Portuguese', 'German', 'Tamil', 'Bengali', 'Japanese', 'Korean'];

/** Extracts only the fields a profession may edit (mirrors the API's per-profession schema). */
export function professionalPayload(profession: Profession, d: ProfessionalDraft) {
  const num = (v: unknown) => (v === '' || v === undefined || v === null || Number.isNaN(Number(v)) ? undefined : Number(v));
  switch (profession) {
    case 'actor':
      return {
        skills: d.skills ?? [],
        languages: d.languages ?? [],
        playingAge: { min: num(d.playingAge?.min), max: num(d.playingAge?.max) },
        heightCm: num(d.heightCm),
        representation: {
          agency: d.representation?.agency ?? '',
          agentName: d.representation?.agentName ?? '',
          email: d.representation?.email ?? '',
          phone: d.representation?.phone ?? '',
        },
      };
    case 'director':
      return { yearsExperience: num(d.yearsExperience), genres: d.genres ?? [], specializations: d.specializations ?? [], languages: d.languages ?? [] };
    case 'producer':
      return { yearsExperience: num(d.yearsExperience), genres: d.genres ?? [], productionCompany: d.productionCompany ?? '', languages: d.languages ?? [] };
    case 'writer':
      return { yearsExperience: num(d.yearsExperience), genres: d.genres ?? [], specializations: d.specializations ?? [], languages: d.languages ?? [] };
  }
}

interface Props {
  profession: Profession;
  value: ProfessionalDraft;
  onChange: (next: ProfessionalDraft) => void;
  errors?: Record<string, string>;
}

export function ProfessionalFields({ profession, value, onChange, errors = {} }: Props) {
  const meta = useMeta();
  const set = <K extends keyof ProfessionalDraft>(k: K, v: ProfessionalDraft[K]) => onChange({ ...value, [k]: v });
  const years = (
    <Input
      label="Years of experience"
      type="number"
      min={0}
      max={80}
      inputMode="numeric"
      value={value.yearsExperience ?? ''}
      onChange={(e) => set('yearsExperience', e.target.value === '' ? undefined : Number(e.target.value))}
      error={errors.yearsExperience}
      optional
    />
  );
  const genres = <TagInput label="Genres" value={value.genres ?? []} onChange={(v) => set('genres', v)} suggestions={meta?.suggestions.genres} placeholder="Drama, Thriller…" />;
  const languages = <TagInput label="Languages" value={value.languages ?? []} onChange={(v) => set('languages', v)} suggestions={LANGUAGE_SUGGESTIONS} placeholder="English, Hindi…" />;

  if (profession === 'actor') {
    const rep = value.representation ?? {};
    return (
      <div className="space-y-6">
        <TagInput label="Skills & expertise" value={value.skills ?? []} onChange={(v) => set('skills', v)} suggestions={meta?.suggestions.skills} max={40} placeholder="Acting, Dancing, Stage combat…" />
        {languages}
        <div className="grid gap-5 sm:grid-cols-3">
          <Input label="Playing age from" type="number" min={1} max={120} value={value.playingAge?.min ?? ''} onChange={(e) => set('playingAge', { ...value.playingAge, min: e.target.value === '' ? undefined : Number(e.target.value) })} optional />
          <Input label="Playing age to" type="number" min={1} max={120} value={value.playingAge?.max ?? ''} onChange={(e) => set('playingAge', { ...value.playingAge, max: e.target.value === '' ? undefined : Number(e.target.value) })} error={errors['playingAge.max']} optional />
          <Input label="Height (cm)" type="number" min={50} max={250} value={value.heightCm ?? ''} onChange={(e) => set('heightCm', e.target.value === '' ? undefined : Number(e.target.value))} optional />
        </div>
        <fieldset className="space-y-4 rounded-2xl border border-white/[0.06] p-5">
          <legend className="px-2 text-[0.8rem] font-medium text-bone-300">Representation <span className="font-normal text-bone-500">· optional</span></legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Agency" value={rep.agency ?? ''} onChange={(e) => set('representation', { ...rep, agency: e.target.value })} maxLength={120} />
            <Input label="Agent name" value={rep.agentName ?? ''} onChange={(e) => set('representation', { ...rep, agentName: e.target.value })} maxLength={120} />
            <Input label="Agent email" type="email" value={rep.email ?? ''} onChange={(e) => set('representation', { ...rep, email: e.target.value })} error={errors['representation.email']} />
            <Input label="Agent phone" type="tel" value={rep.phone ?? ''} onChange={(e) => set('representation', { ...rep, phone: e.target.value })} maxLength={40} />
          </div>
        </fieldset>
      </div>
    );
  }

  if (profession === 'director') {
    return (
      <div className="space-y-6">
        {years}
        {genres}
        <TagInput label="Specialisation" value={value.specializations ?? []} onChange={(v) => set('specializations', v)} suggestions={meta?.suggestions.directorSpecializations} placeholder="Narrative features, Music videos…" />
        {languages}
      </div>
    );
  }

  if (profession === 'producer') {
    return (
      <div className="space-y-6">
        <Input label="Production company" value={value.productionCompany ?? ''} onChange={(e) => set('productionCompany', e.target.value)} maxLength={120} optional placeholder="e.g. Ember & Ash Pictures" />
        {years}
        {genres}
        {languages}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {years}
      {genres}
      <TagInput label="Writing specialisations" value={value.specializations ?? []} onChange={(v) => set('specializations', v)} suggestions={meta?.suggestions.writingSpecializations} placeholder="Feature screenplays, Stage plays…" />
      {languages}
    </div>
  );
}
