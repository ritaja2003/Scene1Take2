import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { ArrowLeft } from 'lucide-react';
import clsx from 'clsx';
import { api, ApiError } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { Input, Select, Textarea } from '../components/ui/Field';
import { Button } from '../components/ui/Button';
import { FormAlert } from '../components/ui/FormAlert';
import { FullPageLoader } from '../components/ui/Spinner';
import { AvatarUpload, CoverUpload } from '../components/ui/Upload';
import { ProfessionalFields, professionalPayload, type ProfessionalDraft } from '../components/profile/ProfessionalFields';
import { SeekingFields } from '../components/profile/SeekingFields';
import { PROFESSIONS, PROFESSION_LIST } from '../lib/professions';
import type { ProfileBundle, Profession, Seeking, User } from '../lib/types';

const TABS = [
  { id: 'basics', label: 'Basics' },
  { id: 'craft', label: 'Craft details' },
  { id: 'contact', label: 'Contact & social' },
  { id: 'availability', label: 'Availability' },
] as const;
type Tab = (typeof TABS)[number]['id'];

export default function EditProfile() {
  useDocumentTitle('Edit profile');
  const { user, setUser } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const tab = (TABS.find((t) => t.id === params.get('tab'))?.id ?? 'basics') as Tab;

  const [basics, setBasics] = useState<Omit<Partial<User>, 'age'> & { age?: number | string }>({});
  const [craft, setCraft] = useState<ProfessionalDraft>({});
  const [seeking, setSeeking] = useState<Seeking>({ categories: [], description: '', availability: 'available' });
  const [loaded, setLoaded] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get<ProfileBundle>('/me/profile').then((b) => {
      setBasics(b.user);
      setCraft(b.profile ?? {});
      setSeeking(b.seeking ?? { categories: [], description: '', availability: 'available' });
      setLoaded(true);
    });
  }, []);

  if (!loaded || !user) return <div className="pt-24"><FullPageLoader /></div>;
  const profession = (basics.profession ?? user.profession) as Profession;
  const set = <K extends keyof typeof basics>(k: K, v: (typeof basics)[K]) => {
    setBasics((b) => ({ ...b, [k]: v }));
    setErrors(({ [k as string]: _x, ...rest }) => rest);
  };

  const fail = (err: unknown) => {
    if (err instanceof ApiError) {
      setErrors(err.fields);
      setFormError(err.message);
    } else setFormError('Something went wrong.');
  };

  const save = async () => {
    setSaving(true);
    setFormError('');
    setErrors({});
    try {
      if (tab === 'basics') {
        const age = Number(basics.age);
        if (!Number.isInteger(age) || age < 13 || age > 120) {
          setErrors({ age: 'Enter a valid age (13 or over)' });
          return;
        }
        if ((basics.name ?? '').trim().length < 2) {
          setErrors({ name: 'Enter your full name' });
          return;
        }
        const res = await api.patch<{ user: User }>('/me', {
          name: basics.name,
          age,
          profession: basics.profession,
          location: basics.location ?? '',
          headline: basics.headline ?? '',
          bio: basics.bio ?? '',
          avatar: { url: basics.avatar?.url ?? '', publicId: basics.avatar?.publicId ?? '' },
          coverImage: { url: basics.coverImage?.url ?? '', publicId: basics.coverImage?.publicId ?? '' },
        });
        setUser(res.user);
        if (res.user.profession !== user.profession) {
          const fresh = await api.get<ProfileBundle>('/me/profile');
          setCraft(fresh.profile ?? {});
          setSeeking(fresh.seeking ?? seeking);
        }
      } else if (tab === 'contact') {
        const res = await api.patch<{ user: User }>('/me', {
          contact: { email: basics.contact?.email ?? '', phone: basics.contact?.phone ?? '', website: basics.contact?.website ?? '' },
          socials: {
            instagram: basics.socials?.instagram ?? '',
            imdb: basics.socials?.imdb ?? '',
            youtube: basics.socials?.youtube ?? '',
            vimeo: basics.socials?.vimeo ?? '',
            linkedin: basics.socials?.linkedin ?? '',
          },
        });
        setUser(res.user);
      } else if (tab === 'craft') {
        await api.patch('/me/profile', professionalPayload(profession, craft));
      } else {
        await api.put('/me/seeking', { categories: seeking.categories, description: seeking.description, availability: seeking.availability });
      }
      toast('Changes saved');
    } catch (err) {
      fail(err);
    } finally {
      setSaving(false);
    }
  };

  const contactField = (key: 'email' | 'phone' | 'website', label: string, type = 'text', placeholder = '') => (
    <Input label={label} type={type} value={basics.contact?.[key] ?? ''} placeholder={placeholder} onChange={(e) => set('contact', { ...basics.contact, [key]: e.target.value })} error={errors[`contact.${key}`]} optional />
  );
  const socialField = (key: 'instagram' | 'imdb' | 'youtube' | 'vimeo' | 'linkedin', label: string) => (
    <Input label={label} type="url" value={basics.socials?.[key] ?? ''} placeholder="https://" onChange={(e) => set('socials', { ...basics.socials, [key]: e.target.value })} error={errors[`socials.${key}`]} optional />
  );

  return (
    <div className="container-cinema max-w-5xl! pb-24 pt-28">
      <Link to={`/p/${user.username}`} className="inline-flex items-center gap-2 text-sm text-bone-400 hover:text-bone-100">
        <ArrowLeft className="size-4" /> Back to profile
      </Link>
      <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">{PROFESSIONS[profession].label} profile</p>
          <h1 className="mt-2 text-5xl text-bone-50">Edit profile</h1>
        </div>
        <Button variant="secondary" onClick={() => navigate(`/p/${user.username}`)}>View profile</Button>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[13rem_1fr]">
        <nav className="flex gap-1 overflow-x-auto lg:flex-col" aria-label="Edit sections">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => { setParams({ tab: t.id }); setErrors({}); setFormError(''); }}
              className={clsx('whitespace-nowrap rounded-xl px-4 py-3 text-left text-sm transition', tab === t.id ? 'bg-white/[0.06] text-bone-50' : 'text-bone-400 hover:text-bone-100')}
              aria-current={tab === t.id ? 'page' : undefined}
            >
              {t.label}
            </button>
          ))}
        </nav>

        <div className="surface space-y-7 p-6 sm:p-10">
          <FormAlert message={formError && !Object.keys(errors).length ? formError : ''} />
          {tab === 'basics' && (
            <>
              <CoverUpload value={basics.coverImage?.url} onChange={(a) => set('coverImage', { url: a.url, publicId: a.publicId })} onRemove={() => set('coverImage', { url: '', publicId: '' })} />
              <AvatarUpload name={basics.name ?? ''} value={basics.avatar?.url} onChange={(a) => set('avatar', { url: a.url, publicId: a.publicId })} />
              <div className="grid gap-5 sm:grid-cols-[1fr_8rem]">
                <Input label="Full name" value={basics.name ?? ''} onChange={(e) => set('name', e.target.value)} error={errors.name} maxLength={80} />
                <Input label="Age" type="number" min={13} max={120} value={basics.age ?? ''} onChange={(e) => set('age', e.target.value)} error={errors.age} />
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <Select label="Profession" value={profession} onChange={(e) => set('profession', e.target.value as Profession)} hint={profession !== user.profession ? 'Your profile layout will switch when you save.' : undefined}>
                  {PROFESSION_LIST.map((p) => (
                    <option key={p.id} value={p.id}>{p.label}</option>
                  ))}
                </Select>
                <Input label="Location" value={basics.location ?? ''} onChange={(e) => set('location', e.target.value)} error={errors.location} maxLength={120} />
              </div>
              <Input label="Headline" value={basics.headline ?? ''} onChange={(e) => set('headline', e.target.value)} maxLength={140} optional placeholder="e.g. Stage-trained actor & voice artist" error={errors.headline} />
              <Textarea label="Professional bio" value={basics.bio ?? ''} onChange={(e) => set('bio', e.target.value)} maxLength={1500} rows={6} error={errors.bio} />
            </>
          )}
          {tab === 'craft' && <ProfessionalFields profession={profession} value={craft} onChange={setCraft} errors={errors} />}
          {tab === 'contact' && (
            <>
              <div className="grid gap-5 sm:grid-cols-2">
                {contactField('email', 'Public contact email', 'email', 'bookings@you.com')}
                {contactField('phone', 'Phone', 'tel', '+44 20 7946 0000')}
              </div>
              {contactField('website', 'Website', 'url', 'https://')}
              <div className="hairline" />
              <div className="grid gap-5 sm:grid-cols-2">
                {socialField('imdb', 'IMDb')}
                {socialField('instagram', 'Instagram')}
                {socialField('youtube', 'YouTube')}
                {socialField('vimeo', 'Vimeo')}
                {socialField('linkedin', 'LinkedIn')}
              </div>
            </>
          )}
          {tab === 'availability' && <SeekingFields profession={profession} value={seeking} onChange={setSeeking} />}
          <div className="flex justify-end border-t border-white/[0.06] pt-6">
            <Button onClick={save} loading={saving} size="lg">Save changes</Button>
          </div>
        </div>
      </div>
    </div>
  );
}
