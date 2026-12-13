import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router';
import { api, ApiError } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { FullPageLoader } from '../components/ui/Spinner';
import { Button } from '../components/ui/Button';
import { PROFILE_LAYOUTS } from '../components/profile/layouts';
import type { ProfileBundle } from '../lib/types';

export default function ProfilePage() {
  const { username = '' } = useParams();
  const { user } = useAuth();
  const [bundle, setBundle] = useState<ProfileBundle | null>(null);
  const [error, setError] = useState<{ status: number; message: string } | null>(null);
  useDocumentTitle(bundle?.user.name ?? 'Profile');

  const load = useCallback(async () => {
    try {
      const data = await api.get<ProfileBundle>(`/profiles/${encodeURIComponent(username)}`);
      setBundle(data);
      setError(null);
    } catch (err) {
      setError(err instanceof ApiError ? { status: err.status, message: err.message } : { status: 0, message: 'Could not load profile' });
    }
  }, [username]);

  useEffect(() => {
    setBundle(null);
    void load();
  }, [load]);

  if (error) {
    return (
      <div className="container-cinema flex min-h-[70vh] flex-col items-center justify-center pt-20 text-center">
        <p className="eyebrow">{error.status === 404 ? 'Scene missing' : 'Something went wrong'}</p>
        <h1 className="mt-4 text-5xl text-bone-50">{error.status === 404 ? 'This profile isn’t on set.' : 'We couldn’t load this profile.'}</h1>
        <p className="mt-3 text-bone-400">{error.status === 404 ? 'It may have moved or not been published yet.' : error.message}</p>
        <div className="mt-8 flex gap-3">
          <Button to="/explore">Explore talent</Button>
          {error.status !== 404 && <Button variant="secondary" onClick={() => void load()}>Try again</Button>}
        </div>
      </div>
    );
  }

  if (!bundle) return <div className="pt-24"><FullPageLoader label="Rolling" /></div>;

  const Layout = PROFILE_LAYOUTS[bundle.user.profession ?? 'actor'];
  const isOwner = user?.id === bundle.user.id;
  return <Layout bundle={bundle} isOwner={isOwner} reload={() => void load()} />;
}
