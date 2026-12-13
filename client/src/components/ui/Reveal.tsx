import { motion, type HTMLMotionProps } from 'framer-motion';

/** Fades & lifts content into view once, as the user scrolls. */
export function Reveal({ delay = 0, y = 24, children, ...rest }: HTMLMotionProps<'div'> & { delay?: number; y?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

export function SectionHeading({ eyebrow, title, subtitle, align = 'left' }: { eyebrow: string; title: React.ReactNode; subtitle?: string; align?: 'left' | 'center' }) {
  return (
    <Reveal className={align === 'center' ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'}>
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="mt-4 text-4xl leading-[1.05] text-bone-50 sm:text-5xl lg:text-6xl">{title}</h2>
      {subtitle && <p className="mt-5 text-base leading-relaxed text-bone-400 sm:text-lg">{subtitle}</p>}
    </Reveal>
  );
}
