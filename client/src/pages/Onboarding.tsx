import type { FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Logo } from '../components/ui/Logo';
import { Input, Select, Textarea } from '../components/ui/Field';
import { Button } from '../components/ui/Button';
import { FormAlert } from '../components/ui/FormAlert';
import { AvatarUpload } from '../components/ui/Upload';
import { StepIndicator } from '../components/auth/AuthLayout';
import { useForm } from '../hooks/useForm';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { api } from '../lib/api';
import { PROFESSIONS, PROFESSION_LIST } from '../lib/professions';
import { useAuth } from '../context/AuthContext';
import type { ImageRef, Profession, User } from '../lib/types';

/** Step 1 of onboarding — core identity shared by every profession. */
export default function Onboarding() {
  useDocumentTitle('Set up your profile');
  const navigate = useNavigate();
  const { user, setUser } = useAuth();
  const form = useForm({
    name: user?.name ?? '',
    age: user?.age ? String(user.age) : '',
    profession: (user?.profession ?? '') as Profession | '',
    location: user?.location ?? '',
    bio: user?.bio ?? '',
    avatar: (user?.avatar?.url ? user.avatar : undefined) as ImageRef | undefined,
  });
  const { values, set, errors, setErrors } = form;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (values.name.trim().length < 2) errs.name = 'Enter your full name';
    const age = Number(values.age);
    if (!values.age || !Number.isInteger(age) || age < 13 || age > 120) errs.age = 'Enter a valid age (13 or over)';
    if (!values.profession) errs.profession = 'Choose your profession';
    if (values.location.trim().length < 2) errs.location = 'Tell us where you are based';
    if (values.bio.trim().length < 20) errs.bio = 'Write at least 20 characters about yourself';
    setErrors(errs);
    if (Object.keys(errs).length) return;

    void form.run(async () => {
      const res = await api.post<{ user: User }>('/me/onboarding', { ...values, age });
      setUser(res.user);
      navigate(`/onboarding/${values.profession}`);
    });
  };

  const selected = values.profession ? PROFESSIONS[values.profession] : null;

  return (
    <div className="relative min-h-svh overflow-hidden bg-ink-900">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgb(214_173_101/0.10),transparent_55%)]" />
      <header className="container-cinema relative flex h-20 items-center">
        <Logo />
      </header>
      <main className="container-cinema relative max-w-3xl! pb-24 pt-6">
        <StepIndicator steps={['Your details', 'Your craft', 'Your stage']} current={0} />
        <p className="eyebrow">Welcome{user ? `, ${user.name.split(' ')[0]}` : ''}</p>
        <h1 className="mt-3 text-5xl text-bone-50 sm:text-6xl">Let’s build your profile.</h1>
        <p className="mt-4 max-w-xl text-bone-400">These details appear at the top of your professional profile. You can change any of them later.</p>

        <form onSubmit={submit} className="surface mt-10 space-y-7 p-6 sm:p-10" noValidate>
          <FormAlert message={form.formError} />
          <AvatarUpload name={values.name} value={values.avatar?.url} onChange={(a) => set('avatar', { url: a.url, publicId: a.publicId })} />
          <div className="grid gap-5 sm:grid-cols-[1fr_8rem]">
            <Input label="Full name" value={values.name} onChange={(e) => set('name', e.target.value)} error={errors.name} maxLength={80} autoComplete="name" />
            <Input label="Age" type="number" inputMode="numeric" min={13} max={120} value={values.age} onChange={(e) => set('age', e.target.value)} error={errors.age} />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <Select label="Profession" value={values.profession} onChange={(e) => set('profession', e.target.value as Profession)} error={errors.profession}>
              <option value="" disabled>
                Select your profession
              </option>
              {PROFESSION_LIST.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </Select>
            <Input label="Location" value={values.location} onChange={(e) => set('location', e.target.value)} error={errors.location} placeholder="City, Country" maxLength={120} autoComplete="address-level2" />
          </div>
          <AnimatePresence mode="wait">
            {selected && (
              <motion.div key={selected.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="rounded-2xl border border-gold-400/20 bg-gold-400/[0.04] px-5 py-4">
                <p className="text-[0.65rem] uppercase tracking-[0.3em] text-gold-300">{selected.tagline}</p>
                <p className="mt-1 text-sm text-bone-300">{selected.description}</p>
              </motion.div>
            )}
          </AnimatePresence>
          <Textarea
            label="Short professional bio"
            value={values.bio}
            onChange={(e) => set('bio', e.target.value)}
            error={errors.bio}
            maxLength={1500}
            rows={5}
            placeholder="Who are you as an artist? Training, highlights, the kind of work that excites you."
          />
          <div className="flex justify-end">
            <Button type="submit" size="lg" loading={form.submitting} icon={<ArrowRight className="size-4" />} className="flex-row-reverse">
              Continue
            </Button>
          </div>
        </form>
      </main>
    </div>
  );
}
