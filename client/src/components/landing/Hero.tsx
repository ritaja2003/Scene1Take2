import { motion } from 'framer-motion';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { CinematicBackdrop } from '../cinema/CinematicBackdrop';
import { Button } from '../ui/Button';
import { LogoMark } from '../ui/Logo';
import { homeFor, useAuth } from '../../context/AuthContext';

const ease = [0.22, 1, 0.36, 1] as const;

export function Hero() {
  const { user } = useAuth();
  return (
    <section className="relative isolate flex min-h-[100svh] items-center justify-center overflow-hidden" aria-label="Introduction">
      <CinematicBackdrop interval={10000} />

      {/* Letterbox bars for a widescreen feel */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-[1] h-[4vh] bg-ink-950/80" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-[4vh] bg-ink-950/80" />

      <div className="container-cinema relative z-10 flex flex-col items-center pb-24 pt-32 text-center">
        <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.4, ease }} className="mb-8">
          <LogoMark className="size-14 drop-shadow-[0_0_30px_rgba(214,173,101,0.45)]" />
        </motion.div>

        <motion.p initial={{ opacity: 0, letterSpacing: '0.6em' }} animate={{ opacity: 1, letterSpacing: '0.38em' }} transition={{ duration: 1.8, delay: 0.2, ease }} className="eyebrow mb-6 text-gold-300">
          Scene1Take2 · Film · Television · Theatre
        </motion.p>

        <h1 className="max-w-5xl text-[clamp(2.9rem,8.5vw,7.5rem)] font-medium leading-[0.95] text-bone-50 [text-shadow:0_4px_40px_rgb(0_0_0/0.65)]">
          {['Every', 'Story', 'Deserves', 'Its'].map((word, i) => (
            <motion.span
              key={word}
              className="inline-block pr-[0.25em]"
              initial={{ opacity: 0, y: 40, filter: 'blur(12px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ duration: 1.3, delay: 0.5 + i * 0.12, ease }}
            >
              {word}
            </motion.span>
          ))}
          <motion.span
            className="gold-text inline-block italic"
            initial={{ opacity: 0, y: 40, filter: 'blur(12px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 1.5, delay: 1.05, ease }}
          >
            Spotlight.
          </motion.span>
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, delay: 1.5, ease }}
          className="mt-8 max-w-2xl text-base leading-relaxed text-bone-200/90 sm:text-xl"
        >
          Your talent. Your portfolio. Your next opportunity. Everything the entertainment industry needs, in one place.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, delay: 1.8, ease }}
          className="mt-11 flex w-full flex-col items-center justify-center gap-4 sm:w-auto sm:flex-row"
        >
          <Button to={user ? homeFor(user) : '/signup'} size="lg" icon={<ArrowRight className="size-4" />} className="w-full flex-row-reverse sm:w-auto">
            {user ? 'Go to my profile' : 'Join Scene1Take2'}
          </Button>
          <Button to="/explore" size="lg" variant="glass" className="w-full sm:w-auto">
            Explore Talent
          </Button>
        </motion.div>
      </div>

      <motion.a
        href="#how-it-works"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 3, duration: 1 }}
        className="absolute bottom-[calc(4vh+4.5rem)] left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-2 text-bone-400 transition hover:text-gold-300 [@media(min-width:768px)_and_(min-height:880px)]:flex"
        aria-label="Scroll to How it works"
      >
        <span className="text-[0.6rem] uppercase tracking-[0.4em]">Scroll</span>
        <ChevronDown className="size-4 animate-bounce" />
      </motion.a>
    </section>
  );
}
