import { MapPin, Mail, Phone, Globe, PenSquare, Upload, Plus, CalendarCheck, Building2, Clock } from 'lucide-react';
import { motion } from 'framer-motion';
import clsx from 'clsx';
import { Avatar } from '../ui/Avatar';
import { ImdbIcon, InstagramIcon, LinkedinIcon, VimeoIcon, YoutubeIcon } from '../ui/BrandIcons';
import { Button } from '../ui/Button';
import { mediaUrl } from '../../lib/api';
import { AVAILABILITY_LABEL, AVAILABILITY_TONE, prettyHost } from '../../lib/format';
import { PROFESSIONS } from '../../lib/professions';
import type { ProfileBundle } from '../../lib/types';

interface Props {
  bundle: ProfileBundle;
  isOwner: boolean;
  onUploadWork: () => void;
  onAddExperience: () => void;
  onUpdateAvailability: () => void;
}

const SOCIAL_ICONS = { instagram: InstagramIcon, youtube: YoutubeIcon, linkedin: LinkedinIcon, imdb: ImdbIcon, vimeo: VimeoIcon } as const;

export function ProfileHeader({ bundle, isOwner, onUploadWork, onAddExperience, onUpdateAvailability }: Props) {
  const { user, profile, seeking } = bundle;
  const config = PROFESSIONS[user.profession!];
  const cover = mediaUrl(user.coverImage?.url);

  const facts: { icon: typeof MapPin; label: string }[] = [];
  if (user.location) facts.push({ icon: MapPin, label: user.location });
  if (user.age) facts.push({ icon: CalendarCheck, label: `${user.age} years` });
  if (profile?.yearsExperience !== undefined && profile?.yearsExperience !== null && user.profession !== 'actor')
    facts.push({ icon: Clock, label: `${profile.yearsExperience} yrs experience` });
  if (user.profession === 'producer' && profile?.productionCompany) facts.push({ icon: Building2, label: profile.productionCompany });

  const socials = Object.entries(user.socials ?? {}).filter(([, v]) => v) as [keyof typeof SOCIAL_ICONS, string][];
  const chips = user.profession === 'actor' ? (profile?.skills ?? []).slice(0, 6) : [...(profile?.genres ?? []), ...(profile?.specializations ?? [])].slice(0, 6);

  return (
    <header className="relative">
      {/* Cover */}
      <div className="relative h-[42vh] min-h-[280px] overflow-hidden sm:h-[50vh]">
        {cover ? (
          <motion.img initial={{ scale: 1.08 }} animate={{ scale: 1 }} transition={{ duration: 2.4, ease: [0.22, 1, 0.36, 1] }} src={cover} alt="" className="size-full object-cover" />
        ) : (
          <div className={clsx('size-full bg-ink-850 bg-gradient-to-br via-ink-850 to-ink-950', config.accent)}>
            <div className="size-full bg-[radial-gradient(ellipse_at_70%_20%,rgb(214_173_101/0.18),transparent_55%),radial-gradient(ellipse_at_10%_90%,rgb(165_64_58/0.12),transparent_50%)]" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-ink-900 via-ink-900/50 to-ink-900/20" />
        <div className="pointer-events-none absolute inset-0 overflow-hidden"><div className="film-grain" /></div>
      </div>

      <div className="container-cinema relative -mt-40 sm:-mt-48">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9 }}>
              <Avatar name={user.name} src={user.avatar?.url} size="xl" ring />
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.1 }} className="pb-2">
              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded-full border border-gold-400/40 bg-gold-400/10 px-3 py-1 text-[0.65rem] font-medium uppercase tracking-[0.25em] text-gold-200">{config.label}</span>
                {seeking && (
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-ink-900/60 px-3 py-1 text-[0.7rem] text-bone-200 backdrop-blur">
                    <span className={clsx('size-1.5 rounded-full', AVAILABILITY_TONE[seeking.availability])} />
                    {AVAILABILITY_LABEL[seeking.availability]}
                  </span>
                )}
              </div>
              <h1 className="mt-3 text-5xl leading-[0.95] text-bone-50 sm:text-7xl">{user.name}</h1>
              {user.headline && <p className="mt-3 font-display text-xl italic text-bone-300 sm:text-2xl">{user.headline}</p>}
              <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-bone-400">
                {facts.map(({ icon: Icon, label }) => (
                  <span key={label} className="flex items-center gap-1.5">
                    <Icon className="size-4 text-gold-400/80" /> {label}
                  </span>
                ))}
              </div>
            </motion.div>
          </div>

          {isOwner ? (
            <div className="flex flex-wrap gap-2 lg:justify-end lg:pb-3">
              <Button to="/profile/edit" variant="secondary" size="sm" icon={<PenSquare className="size-4" />}>Edit Profile</Button>
              <Button onClick={onUploadWork} size="sm" icon={<Upload className="size-4" />}>Upload Work</Button>
              <Button onClick={onAddExperience} variant="secondary" size="sm" icon={<Plus className="size-4" />}>Add Experience</Button>
              <Button onClick={onUpdateAvailability} variant="secondary" size="sm" icon={<CalendarCheck className="size-4" />}>Update Availability</Button>
            </div>
          ) : (
            (user.contact?.email || user.contact?.website) && (
              <div className="flex flex-wrap gap-2 lg:pb-3">
                {user.contact?.email && (
                  <Button onClick={() => (window.location.href = `mailto:${user.contact!.email}`)} icon={<Mail className="size-4" />}>
                    Contact {user.name.split(' ')[0]}
                  </Button>
                )}
              </div>
            )
          )}
        </div>

        <div className="mt-12 grid gap-10 border-t border-white/[0.06] pt-10 lg:grid-cols-[1.6fr_1fr]">
          <div>
            <p className="eyebrow mb-4">About</p>
            {user.bio ? (
              <p className="whitespace-pre-line text-[1.05rem] leading-relaxed text-bone-200">{user.bio}</p>
            ) : (
              <p className="text-bone-500">{isOwner ? 'Add a bio from Edit Profile to introduce yourself.' : 'No bio yet.'}</p>
            )}
            {chips.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-2">
                {chips.map((c) => (
                  <span key={c} className="rounded-full border border-white/10 px-3 py-1 text-xs text-bone-300">{c}</span>
                ))}
              </div>
            )}
          </div>
          <aside className="space-y-3 text-sm">
            <p className="eyebrow mb-4">Contact</p>
            {user.contact?.email && (
              <a href={`mailto:${user.contact.email}`} className="flex items-center gap-3 text-bone-300 transition hover:text-gold-200">
                <Mail className="size-4 text-bone-500" /> {user.contact.email}
              </a>
            )}
            {user.contact?.phone && (
              <a href={`tel:${user.contact.phone.replace(/[^+\d]/g, '')}`} className="flex items-center gap-3 text-bone-300 transition hover:text-gold-200">
                <Phone className="size-4 text-bone-500" /> {user.contact.phone}
              </a>
            )}
            {user.contact?.website && (
              <a href={user.contact.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 text-bone-300 transition hover:text-gold-200">
                <Globe className="size-4 text-bone-500" /> {prettyHost(user.contact.website)}
              </a>
            )}
            {!user.contact?.email && !user.contact?.phone && !user.contact?.website && <p className="text-bone-500">No contact details shared.</p>}
            {socials.length > 0 && (
              <div className="flex gap-2 pt-3">
                {socials.map(([key, href]) => {
                  const Icon = SOCIAL_ICONS[key] ?? Globe;
                  return (
                    <a key={key} href={href} target="_blank" rel="noopener noreferrer" aria-label={key} title={key.toUpperCase()} className="flex size-9 items-center justify-center rounded-full border border-white/10 text-bone-400 transition hover:border-gold-400/60 hover:text-gold-300">
                      <Icon className="size-4" />
                    </a>
                  );
                })}
              </div>
            )}
          </aside>
        </div>
      </div>
    </header>
  );
}
