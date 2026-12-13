import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import clsx from 'clsx';
import { SCENES } from './scenes';
import { SceneCanvas } from './SceneCanvas';

const SCENE_META = SCENES.map((f) => {
  const s = f();
  return { title: s.title, subtitle: s.subtitle };
});

/** Optional licensed footage supplied via VITE_HERO_VIDEOS (comma-separated URLs). */
const HERO_VIDEOS = ((import.meta.env.VITE_HERO_VIDEOS as string | undefined) ?? '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

interface Props {
  interval?: number;
  className?: string;
  showSlate?: boolean;
}

/**
 * Full-bleed cinematic background. Cycles scenes every `interval` ms with a slow crossfade
 * and a gentle "camera push", under a dark grade, vignette and film grain.
 */
export function CinematicBackdrop({ interval = 10000, className, showSlate = true }: Props) {
  const useVideo = HERO_VIDEOS.length > 0;
  const count = useVideo ? HERO_VIDEOS.length : SCENES.length;
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(true);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.05 });
    if (rootRef.current) io.observe(rootRef.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return;
    const id = setTimeout(() => setIndex((i) => (i + 1) % count), interval);
    return () => clearTimeout(id);
  }, [index, interval, count, visible]);

  return (
    <div ref={rootRef} className={clsx('absolute inset-0 overflow-hidden bg-ink-950', className)}>
      <AnimatePresence initial={false}>
        <motion.div
          key={index}
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 2.6, ease: [0.45, 0, 0.2, 1] }}
        >
          <motion.div
            className="absolute inset-0"
            initial={{ scale: 1.1 }}
            animate={{ scale: 1.0 }}
            transition={{ duration: interval / 1000 + 3, ease: 'linear' }}
          >
            {useVideo ? (
              <video className="size-full object-cover" src={HERO_VIDEOS[index]} autoPlay muted loop playsInline preload="auto" />
            ) : (
              <SceneCanvas factory={SCENES[index]} playing={visible} className="size-full" />
            )}
          </motion.div>
        </motion.div>
      </AnimatePresence>

      {/* Grade: darken for legibility, warm the highlights, crush the edges */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-ink-950/70 via-ink-950/35 to-ink-950" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,rgb(6_6_7/0.85)_100%)]" />
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="film-grain" />
      </div>

      {showSlate && (
        <div className="absolute bottom-8 left-5 right-5 z-10 flex items-end justify-between gap-6 sm:left-8 sm:right-8 lg:left-12 lg:right-12">
          <AnimatePresence mode="wait">
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.8, delay: 0.6 }}
              className="hidden sm:block"
            >
              <p className="font-mono text-[0.65rem] uppercase tracking-[0.35em] text-bone-400">
                Scene {String(index + 1).padStart(2, '0')} · Take 1
              </p>
              {!useVideo && (
                <p className="mt-1 font-display text-lg italic text-bone-200">
                  {SCENE_META[index].title} <span className="text-bone-500">— {SCENE_META[index].subtitle}</span>
                </p>
              )}
            </motion.div>
          </AnimatePresence>
          <div className="ml-auto flex items-center gap-2" role="tablist" aria-label="Background scenes">
            {Array.from({ length: count }, (_, i) => (
              <button
                key={i}
                role="tab"
                aria-selected={i === index}
                aria-label={`Show scene ${i + 1}`}
                onClick={() => setIndex(i)}
                className="group relative h-6 w-8 sm:w-10"
              >
                <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-bone-100/20 transition group-hover:bg-bone-100/40" />
                {i === index && (
                  <motion.span
                    key={`p-${index}`}
                    className="absolute left-0 top-1/2 h-px -translate-y-1/2 bg-gold-300"
                    initial={{ width: '0%' }}
                    animate={{ width: visible ? '100%' : '0%' }}
                    transition={{ duration: interval / 1000, ease: 'linear' }}
                  />
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
