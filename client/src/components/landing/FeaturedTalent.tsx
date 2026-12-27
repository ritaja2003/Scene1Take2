import { MapPin } from 'lucide-react';
import { Reveal, SectionHeading } from '../ui/Reveal';
import { PosterArt } from '../ui/PosterArt';
import { Button } from '../ui/Button';
import { FEATURED_TALENT } from '../../lib/sampleData';
import { PROFESSIONS } from '../../lib/professions';

export function FeaturedTalent() {
  return (
    <section className="relative py-28 sm:py-36" aria-labelledby="featured-heading">
      <div className="container-cinema">
        <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-end">
          <SectionHeading eyebrow="Featured talent" title={<>Now showing.</>} subtitle="A glimpse of the kind of profiles you'll find on Scene1Take2." />
          <Reveal>
            <Button to="/explore" variant="secondary">
              Explore all talent
            </Button>
          </Reveal>
        </div>
        <div className="-mx-5 mt-14 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-6 sm:-mx-8 sm:px-8 lg:mx-0 lg:grid lg:grid-cols-3 lg:overflow-visible lg:px-0">
          {FEATURED_TALENT.map((t, i) => (
            <Reveal key={t.name} delay={(i % 6) * 0.08} className="w-[16rem] shrink-0 snap-start lg:w-auto">
              <article className="group relative aspect-[5/7] overflow-hidden rounded-2xl border border-white/[0.07] bg-ink-800 shadow-[var(--shadow-card)]">
                <div className="absolute inset-0 transition duration-[1.2s] ease-[var(--ease-cinematic)] group-hover:scale-105">
                  <PosterArt name={t.name} palette={t.palette} variant={i} />
                </div>
                <div className="absolute left-4 top-4 rounded-full border border-white/15 bg-ink-950/50 px-3 py-1 text-[0.65rem] uppercase tracking-[0.2em] text-bone-200 backdrop-blur">
                  {PROFESSIONS[t.profession].label}
                </div>
                <div className="absolute inset-x-0 bottom-0 p-5">
                  <h3 className="text-2xl leading-tight text-bone-50">{t.name}</h3>
                  <p className="mt-1 text-[0.8rem] italic text-bone-300">{t.headline}</p>
                  <p className="mt-3 flex items-center gap-1.5 text-[0.72rem] text-bone-400">
                    <MapPin className="size-3" /> {t.location}
                  </p>
                  <div className="mt-3 max-h-0 overflow-hidden opacity-0 transition-all duration-500 group-hover:max-h-24 group-hover:opacity-100">
                    <p className="text-[0.72rem] text-gold-300">{t.credits}</p>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {t.tags.map((tag) => (
                        <span key={tag} className="rounded-full bg-white/10 px-2 py-0.5 text-[0.65rem] text-bone-200">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
        <p className="mt-4 text-xs text-bone-600">Sample profiles shown for illustration.</p>
      </div>
    </section>
  );
}
