import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { CinematicBackdrop } from '../cinema/CinematicBackdrop';
import { Logo } from '../ui/Logo';

/** Split-screen layout: cinematic panel on the left (desktop), form on the right. */
export function AuthLayout({ children, quote }: { children: ReactNode; quote?: { text: string; by: string } }) {
  return (
    <div className="grid min-h-svh lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden overflow-hidden lg:block">
        <CinematicBackdrop interval={12000} showSlate={false} />
        <div className="relative z-10 flex h-full flex-col justify-between p-12">
          <Logo />
          {quote && (
            <motion.blockquote initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.2, delay: 0.4 }} className="max-w-md">
              <p className="font-display text-4xl italic leading-tight text-bone-50">“{quote.text}”</p>
              <footer className="mt-5 text-[0.7rem] uppercase tracking-[0.3em] text-gold-300">{quote.by}</footer>
            </motion.blockquote>
          )}
        </div>
      </aside>
      <main className="relative flex min-h-svh flex-col bg-ink-900">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgb(214_173_101/0.07),transparent_55%)]" />
        <div className="relative flex items-center justify-between px-6 py-6 sm:px-10 lg:hidden">
          <Logo />
        </div>
        <div className="relative flex flex-1 items-center justify-center px-6 py-10 sm:px-10">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }} className="w-full max-w-md">
            {children}
          </motion.div>
        </div>
      </main>
    </div>
  );
}

export function StepIndicator({ steps, current }: { steps: string[]; current: number }) {
  return (
    <ol className="mb-10 flex items-center gap-3" aria-label="Progress">
      {steps.map((s, i) => (
        <li key={s} className="flex flex-1 flex-col gap-2" aria-current={i === current ? 'step' : undefined}>
          <div className="h-0.5 overflow-hidden rounded-full bg-ink-600">
            <motion.div className="h-full bg-gold-400" initial={false} animate={{ width: i <= current ? '100%' : '0%' }} transition={{ duration: 0.6 }} />
          </div>
          <span className={`text-[0.65rem] uppercase tracking-[0.2em] ${i <= current ? 'text-gold-300' : 'text-bone-500'}`}>{s}</span>
        </li>
      ))}
    </ol>
  );
}
