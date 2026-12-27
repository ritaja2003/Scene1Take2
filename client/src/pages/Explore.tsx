import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { motion } from 'framer-motion';
import { MapPin, Search, Users } from 'lucide-react';
import clsx from 'clsx';
import { api } from '../lib/api';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { Avatar } from '../components/ui/Avatar';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { AVAILABILITY_LABEL, AVAILABILITY_TONE } from '../lib/format';
import { PROFESSIONS, PROFESSION_LIST } from '../lib/professions';
import { mediaUrl } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import type { TalentCard } from '../lib/types';

interface Page {
  items: TalentCard[];
  page: number;
  pages: number;
  total: number;
}

export default function Explore() {
  useDocumentTitle('Explore talent');
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const profession = params.get('profession') ?? '';
  const q = params.get('q') ?? '';
  const page = Number(params.get('page') ?? 1);
  const [query, setQuery] = useState(q);
  const [data, setData] = useState<Page | null>(null);
  const [error, setError] = useState('');

  useEffect(() => setQuery(q), [q]);

  useEffect(() => {
    const ctl = new AbortController();
    setData(null);
    setError('');
    const qs = new URLSearchParams({ ...(profession && { profession }), ...(q && { q }), page: String(page), limit: '12' });
    api
      .get<Page>(`/talent?${qs}`, { signal: ctl.signal })
      .then(setData)
      .catch((e) => !ctl.signal.aborted && setError(e.message));
    return () => ctl.abort();
  }, [profession, q, page]);

  const update = (next: Record<string, string>) => {
    const merged = { ...Object.fromEntries(params), ...next };
    Object.keys(merged).forEach((k) => !merged[k] && delete merged[k]);
    if (!('page' in next)) delete merged.page;
    setParams(merged);
  };

  return (
    <div className="pb-28">
      <section className="relative overflow-hidden border-b border-white/[0.05] pb-14 pt-36">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgb(214_173_101/0.12),transparent_60%)]" />
        <div className="container-cinema relative">
          <p className="eyebrow">Explore talent</p>
          <h1 className="mt-4 max-w-3xl text-5xl leading-[1] text-bone-50 sm:text-7xl">The faces and minds <span className="italic text-bone-300">behind the story.</span></h1>
          <form
            className="mt-10 flex max-w-2xl items-center gap-2 rounded-full border border-white/10 bg-ink-850/80 p-1.5 pl-5 backdrop-blur focus-within:border-gold-400/50"
            onSubmit={(e) => {
              e.preventDefault();
              update({ q: query.trim() });
            }}
            role="search"
          >
            <Search className="size-5 shrink-0 text-bone-500" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name, headline or city" className="h-11 flex-1 bg-transparent text-bone-50 placeholder:text-bone-500 focus:outline-none" aria-label="Search talent" maxLength={80} />
            <Button type="submit" size="sm" className="h-11 px-6">Search</Button>
          </form>
          <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Filter by profession">
            {[{ id: '', plural: 'Everyone' }, ...PROFESSION_LIST].map((p) => (
              <button key={p.id} role="tab" aria-selected={profession === p.id} onClick={() => update({ profession: p.id })} className={clsx('rounded-full px-5 py-2 text-sm transition', profession === p.id ? 'bg-bone-100 text-ink-950' : 'border border-white/10 text-bone-300 hover:border-white/25 hover:text-bone-50')}>
                {p.plural}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="container-cinema mt-12">
        {error ? (
          <EmptyState title="Couldn’t load talent" message={error} action={<Button onClick={() => update({})}>Retry</Button>} />
        ) : !data ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }, (_, i) => <div key={i} className="skeleton aspect-[4/5] rounded-2xl!" />)}
          </div>
        ) : data.items.length === 0 ? (
          <EmptyState icon={<Users className="size-6" />} title={q || profession ? 'No matches yet' : 'The stage is waiting'} message={q || profession ? 'Try a different search or profession.' : 'Be among the first professionals on Scene1Take2.'} action={user ? undefined : <Button to="/signup">Create your profile</Button>} />
        ) : (
          <>
            <p className="mb-6 text-sm text-bone-500">{data.total} professional{data.total === 1 ? '' : 's'}</p>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {data.items.map((t, i) => (
                <motion.div key={t.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04, duration: 0.5 }}>
                  <Link to={`/p/${t.username}`} className="group block overflow-hidden rounded-2xl border border-white/[0.07] bg-ink-850 transition duration-500 hover:-translate-y-1 hover:border-gold-400/30">
                    <div className="relative h-28 overflow-hidden bg-ink-800">
                      {t.coverImage?.url ? (
                        <img src={mediaUrl(t.coverImage.url)} alt="" className="size-full object-cover opacity-80 transition duration-700 group-hover:scale-105" />
                      ) : (
                        <div className="size-full bg-[radial-gradient(ellipse_at_30%_0%,rgb(214_173_101/0.25),transparent_70%)]" />
                      )}
                      <span className="absolute right-3 top-3 rounded-full bg-ink-950/60 px-2.5 py-1 text-[0.6rem] uppercase tracking-[0.2em] text-bone-200 backdrop-blur">{PROFESSIONS[t.profession].label}</span>
                    </div>
                    <div className="-mt-10 px-5 pb-5">
                      <Avatar name={t.name} src={t.avatar?.url} size="lg" className="border-4 border-ink-850" />
                      <h2 className="mt-3 text-2xl text-bone-50">{t.name}</h2>
                      {t.headline && <p className="mt-0.5 line-clamp-1 text-sm italic text-bone-400">{t.headline}</p>}
                      {t.location && <p className="mt-2 flex items-center gap-1.5 text-xs text-bone-500"><MapPin className="size-3" /> {t.location}</p>}
                      {t.tags.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {t.tags.map((tag) => <span key={tag} className="rounded-full bg-white/[0.05] px-2.5 py-1 text-[0.7rem] text-bone-300">{tag}</span>)}
                        </div>
                      )}
                      {t.availability && (
                        <p className="mt-4 flex items-center gap-2 border-t border-white/[0.06] pt-4 text-xs text-bone-400">
                          <span className={clsx('size-1.5 rounded-full', AVAILABILITY_TONE[t.availability])} /> {AVAILABILITY_LABEL[t.availability]}
                        </p>
                      )}
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
            {data.pages > 1 && (
              <div className="mt-12 flex items-center justify-center gap-3">
                <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => update({ page: String(page - 1) })}>Previous</Button>
                <span className="text-sm text-bone-400">Page {data.page} of {data.pages}</span>
                <Button variant="secondary" size="sm" disabled={page >= data.pages} onClick={() => update({ page: String(page + 1) })}>Next</Button>
              </div>
            )}
            {!user && <p className="mt-10 text-center text-sm text-bone-500"><Link to="/login" className="text-gold-300 hover:text-gold-200">Sign in</Link> to view full profiles and contact details.</p>}
          </>
        )}
      </div>
    </div>
  );
}
