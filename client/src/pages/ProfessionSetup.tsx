import { useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import { Film } from 'lucide-react';
import { Logo } from '../components/ui/Logo';
import { Button } from '../components/ui/Button';
import { FormAlert } from '../components/ui/FormAlert';
import { StepIndicator } from '../components/auth/AuthLayout';
import { ProfessionalFields, professionalPayload, type ProfessionalDraft } from '../components/profile/ProfessionalFields';
import { SeekingFields } from '../components/profile/SeekingFields';
import { ShowreelForm, emptyShowreel, validateShowreel, type ShowreelDraft } from '../components/profile/ShowreelForm';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { api, ApiError } from '../lib/api';
import { PROFESSIONS } from '../lib/professions';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import type { Profession, Seeking } from '../lib/types';

/** Step 2 of onboarding — a dedicated setup experience per profession. */
export default function ProfessionSetup() {
  const { profession: param } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const profession = user?.profession as Profession;
  const config = PROFESSIONS[profession];
  useDocumentTitle(config ? `${config.label} profile` : 'Profile');

  const [details, setDetails] = useState<ProfessionalDraft>({});
  const [seeking, setSeeking] = useState<Seeking>({ categories: [], description: '', availability: 'available' });
  const [reel, setReel] = useState<ShowreelDraft>(emptyShowreel);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  if (!user?.profession) return <Navigate to="/onboarding" replace />;
  if (param !== profession) return <Navigate to={`/onboarding/${profession}`} replace />;

  const save = async () => {
    const reelError = config.showreel ? validateShowreel(reel) : null;
    if (reelError) {
      setErrors({ reel: reelError });
      return;
    }
    setSaving(true);
    setFormError('');
    setErrors({});
    try {
      await api.patch('/me/profile', professionalPayload(profession, details));
      await api.put('/me/seeking', seeking);
      if (config.showreel && reel.url) await api.post('/me/showreels', reel);
      toast('Your profile is live. Welcome to Scene1Take2!');
      navigate(`/p/${user.username}`, { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        setErrors(err.fields);
        setFormError(err.message);
      } else setFormError('Something went wrong.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="relative min-h-svh overflow-hidden bg-ink-900">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgb(214_173_101/0.10),transparent_55%)]" />
      <header className="container-cinema relative flex h-20 items-center">
        <Logo />
      </header>
      <main className="container-cinema relative max-w-3xl! pb-24 pt-6">
        <StepIndicator steps={['Your details', 'Your craft', 'Your stage']} current={1} />
        <p className="eyebrow">{config.tagline}</p>
        <h1 className="mt-3 text-5xl text-bone-50 sm:text-6xl">Your {config.label.toLowerCase()} profile</h1>
        <p className="mt-4 max-w-xl text-bone-400">{config.description}</p>

        <div className="mt-10 space-y-6">
          <FormAlert message={formError} />
          <section className="surface p-6 sm:p-10">
            <h2 className="text-3xl text-bone-50">The craft</h2>
            <p className="mb-8 mt-1 text-sm text-bone-400">Details casting directors and collaborators look for first.</p>
            <ProfessionalFields profession={profession} value={details} onChange={setDetails} errors={errors} />
          </section>

          {config.showreel && (
            <section className="surface p-6 sm:p-10">
              <div className="flex items-center gap-3">
                <Film className="size-5 text-gold-300" />
                <h2 className="text-3xl text-bone-50">Showreel</h2>
              </div>
              <p className="mb-8 mt-1 text-sm text-bone-400">The single most important thing on your profile. You can add more later.</p>
              <ShowreelForm value={reel} onChange={setReel} error={errors.reel || errors.url} />
            </section>
          )}

          <section className="surface p-6 sm:p-10">
            <h2 className="text-3xl text-bone-50">{config.seekingTitle}</h2>
            <p className="mb-8 mt-1 text-sm text-bone-400">Let the industry know what you’re open to right now.</p>
            <SeekingFields profession={profession} value={seeking} onChange={setSeeking} />
          </section>

          <div className="flex flex-col-reverse items-center justify-between gap-4 sm:flex-row">
            <button onClick={() => navigate(`/p/${user.username}`)} className="text-sm text-bone-400 hover:text-bone-100">
              Skip for now
            </button>
            <Button size="lg" onClick={save} loading={saving}>
              Publish my profile
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
