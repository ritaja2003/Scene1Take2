import { ArrowRight, CalendarClock, MapPin } from 'lucide-react';
import { Link } from 'react-router';
import clsx from 'clsx';
import { Reveal, SectionHeading } from '../ui/Reveal';
import { OPPORTUNITIES } from '../../lib/sampleData';
import { useAuth, homeFor } from '../../context/AuthContext';

const TYPE_TONE: Record<string, string> = {
  Audition: 'text-gold-300 border-gold-400/30 bg-gold-400/10',
  'Script Call': 'text-bone-100 border-white/20 bg-white/5',
  Collaboration: 'text-sage-400 border-sage-400/30 bg-sage-400/10',
  'Crew Call': 'text-ember-300 border-ember-400/30 bg-ember-500/10',
};

export function Opportunities() {
  const { user } = useAuth();
  const cta = user ? homeFor(user) : '/signup';
  return (
    <section id="opportunities" className="relative scroll-mt-20 overflow-hidden border-y border-white/[0.04] bg-ink-950 py-28 sm:py-36">
      <div className="pointer-events-none absolute -right-40 top-20 size-[36rem] rounded-full bg-gold-500/[0.05] blur-3xl" />
      <div className="container-cinema relative grid gap-16 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <SectionHeading
            eyebrow="Discover opportunities"
            title={<>Your next role is <span className="italic text-gold-300">already casting.</span></>}
            subtitle="Auditions, script calls, crew calls and collaborations — matched to what you tell us you're seeking."
          />
          <Reveal delay={0.2} className="mt-8 space-y-4 text-sm text-bone-400">
            <p>
              Every profile has a <span className="text-bone-200">Currently Seeking</span> panel, so producers and directors can find people who are genuinely available.
            </p>
            <Link to={cta} className="inline-flex items-center gap-2 font-medium text-gold-300 transition hover:gap-3 hover:text-gold-200">
              {user ? 'Update what you are seeking' : 'Create your profile to get matched'} <ArrowRight className="size-4" />
            </Link>
          </Reveal>
        </div>
        <div className="space-y-4">
          {OPPORTUNITIES.map((o, i) => (
            <Reveal key={o.title} delay={i * 0.08}>
              <Link
                to={cta}
                className="group flex flex-col gap-4 rounded-2xl border border-white/[0.07] bg-ink-850/80 p-6 transition duration-500 hover:border-gold-400/30 hover:bg-ink-800 sm:flex-row sm:items-center"
              >
                <div className="flex-1">
                  <span className={clsx('inline-block rounded-full border px-3 py-1 text-[0.65rem] uppercase tracking-[0.2em]', TYPE_TONE[o.type])}>{o.type}</span>
                  <h3 className="mt-3 text-2xl text-bone-50">{o.title}</h3>
                  <p className="mt-1 text-sm text-bone-400">{o.production}</p>
                  <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[0.78rem] text-bone-400">
                    <span className="flex items-center gap-1.5"><MapPin className="size-3.5" /> {o.location}</span>
                    <span className="flex items-center gap-1.5"><CalendarClock className="size-3.5" /> {o.deadline}</span>
                    {o.tags.map((t) => (
                      <span key={t} className="text-bone-500">#{t.replace(/\s+/g, '')}</span>
                    ))}
                  </div>
                </div>
                <span className="flex size-12 shrink-0 items-center justify-center self-end rounded-full border border-white/10 text-bone-300 transition group-hover:border-gold-400 group-hover:bg-gold-400 group-hover:text-ink-950 sm:self-center">
                  <ArrowRight className="size-5" />
                </span>
              </Link>
            </Reveal>
          ))}
          <p className="pt-2 text-xs text-bone-600">Example listings. The full opportunities board is on our roadmap.</p>
        </div>
      </div>
    </section>
  );
}
