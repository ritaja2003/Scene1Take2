import { UserRoundPlus, Clapperboard, Handshake, Sparkles } from 'lucide-react';
import { Reveal, SectionHeading } from '../ui/Reveal';

const steps = [
  { icon: UserRoundPlus, title: 'Create Your Profile', text: 'Sign up in minutes, secure your account with two-factor authentication and tell the industry who you are.' },
  { icon: Clapperboard, title: 'Showcase Your Work', text: 'Showreels, films, stills, scripts and credits — presented in a portfolio built for the way our industry looks at talent.' },
  { icon: Handshake, title: 'Connect With Professionals', text: 'Be discovered by directors, producers, casting teams and writers searching for exactly what you bring.' },
  { icon: Sparkles, title: 'Discover Opportunities', text: 'Signal what you are seeking — auditions, collaborators, funding — and let the right projects find you.' },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="relative scroll-mt-20 py-28 sm:py-36">
      <div className="container-cinema">
        <SectionHeading eyebrow="How it works" title={<>From first frame <span className="italic text-bone-300">to final cut.</span></>} subtitle="Four steps between you and the people who make things happen." />
        <div className="relative mt-20 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <div className="absolute left-0 right-0 top-[3.25rem] hidden h-px bg-gradient-to-r from-gold-500/0 via-gold-400/40 to-gold-500/0 lg:block" aria-hidden />
          {steps.map(({ icon: Icon, title, text }, i) => (
            <Reveal key={title} delay={i * 0.12} className="group relative">
              <div className="surface relative h-full overflow-hidden p-7 transition duration-500 hover:-translate-y-1 hover:border-gold-400/25">
                <div className="flex items-center justify-between">
                  <div className="relative z-10 flex size-12 items-center justify-center rounded-full border border-gold-400/30 bg-ink-900 text-gold-300 transition group-hover:bg-gold-400 group-hover:text-ink-950">
                    <Icon className="size-5" />
                  </div>
                  <span className="font-display text-6xl italic text-white/[0.05] transition group-hover:text-gold-400/15">0{i + 1}</span>
                </div>
                <h3 className="mt-8 text-2xl text-bone-50">{title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-bone-400">{text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
