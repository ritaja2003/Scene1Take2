import { ArrowRight } from 'lucide-react';
import { Reveal } from '../ui/Reveal';
import { Button } from '../ui/Button';
import { useAuth, homeFor } from '../../context/AuthContext';

export function FinalCta() {
  const { user } = useAuth();
  return (
    <section className="relative overflow-hidden py-32 sm:py-40">
      <div className="pointer-events-none absolute inset-0 bg-[conic-gradient(from_200deg_at_50%_-10%,transparent_0deg,rgb(214_173_101/0.18)_20deg,transparent_45deg)]" />
      <div className="pointer-events-none absolute left-1/2 top-0 h-full w-[60rem] -translate-x-1/2 bg-[radial-gradient(ellipse_at_top,rgb(214_173_101/0.10),transparent_65%)]" />
      <div className="container-cinema relative text-center">
        <Reveal>
          <p className="eyebrow">Your scene starts now</p>
          <h2 className="mx-auto mt-5 max-w-4xl text-5xl leading-[1.02] text-bone-50 sm:text-7xl">
            Step into the light. <span className="italic text-bone-300">We saved you a mark.</span>
          </h2>
          <div className="mt-12 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Button to={user ? homeFor(user) : '/signup'} size="lg" icon={<ArrowRight className="size-4" />} className="flex-row-reverse">
              {user ? 'Open my profile' : 'Join Scene1Take2 — it’s free'}
            </Button>
            <Button to="/explore" size="lg" variant="secondary">
              Explore Talent
            </Button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
