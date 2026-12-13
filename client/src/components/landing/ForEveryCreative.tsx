import { Link } from 'react-router';
import { ArrowUpRight, Drama, Film, Briefcase, Feather } from 'lucide-react';
import clsx from 'clsx';
import { Reveal, SectionHeading } from '../ui/Reveal';
import { PROFESSION_LIST } from '../../lib/professions';
import type { Profession } from '../../lib/types';

const ICONS: Record<Profession, typeof Drama> = { actor: Drama, director: Film, producer: Briefcase, writer: Feather };
const FEATURES: Record<Profession, string[]> = {
  actor: ['Showreel front and centre', 'Skills, languages & representation', 'Signal the roles you want'],
  director: ['Filmography with trailers & posters', 'Genres and specialisations', 'Find cast and crew'],
  producer: ['Slate of past & current productions', 'Production company presence', 'Seek talent and funding partners'],
  writer: ['Scripts, treatments & published work', 'PDF samples and loglines', 'Connect with producers'],
};
const GLOWS: Record<Profession, string> = {
  actor: 'bg-[radial-gradient(circle_at_80%_0%,rgb(214_173_101/0.22),transparent_60%)]',
  director: 'bg-[radial-gradient(circle_at_80%_0%,rgb(196_88_79/0.22),transparent_60%)]',
  producer: 'bg-[radial-gradient(circle_at_80%_0%,rgb(143_179_154/0.18),transparent_60%)]',
  writer: 'bg-[radial-gradient(circle_at_80%_0%,rgb(229_200_141/0.16),transparent_60%)]',
};

export function ForEveryCreative() {
  return (
    <section id="creatives" className="relative scroll-mt-20 overflow-hidden border-y border-white/[0.04] bg-ink-950 py-28 sm:py-36">
      <div className="container-cinema">
        <SectionHeading
          eyebrow="For every creative"
          title={<>One stage. <span className="italic text-bone-300">Every craft.</span></>}
          subtitle="Each profession gets a portfolio designed around how it is actually hired — not a one-size-fits-all résumé."
        />
        <div className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PROFESSION_LIST.map((p, i) => {
            const Icon = ICONS[p.id];
            return (
              <Reveal key={p.id} delay={i * 0.1}>
                <Link
                  to={`/explore?profession=${p.id}`}
                  className="group relative flex h-full min-h-[26rem] flex-col overflow-hidden rounded-3xl border border-white/[0.07] bg-ink-850 p-7 transition duration-500 hover:-translate-y-1.5 hover:border-gold-400/30"
                >
                  <div className={clsx('pointer-events-none absolute inset-0 opacity-70 transition duration-700 group-hover:opacity-100', GLOWS[p.id])} />
                  <div className="relative flex items-start justify-between">
                    <Icon className="size-8 text-gold-300" strokeWidth={1.4} />
                    <ArrowUpRight className="size-5 text-bone-500 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-gold-300" />
                  </div>
                  <div className="relative mt-auto">
                    <p className="text-[0.7rem] uppercase tracking-[0.3em] text-bone-500">{p.tagline}</p>
                    <h3 className="mt-2 text-4xl text-bone-50">{p.plural}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-bone-400">{p.description}</p>
                    <ul className="mt-5 space-y-2 border-t border-white/[0.06] pt-5">
                      {FEATURES[p.id].map((f) => (
                        <li key={f} className="flex items-center gap-2.5 text-[0.82rem] text-bone-300">
                          <span className="size-1 rounded-full bg-gold-400" /> {f}
                        </li>
                      ))}
                    </ul>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
