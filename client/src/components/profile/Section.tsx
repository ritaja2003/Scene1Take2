import type { ReactNode } from 'react';
import { Reveal } from '../ui/Reveal';

export function ProfileSection({ id, eyebrow, title, subtitle, action, children }: { id?: string; eyebrow?: string; title: string; subtitle?: string; action?: ReactNode; children: ReactNode }) {
  return (
    <Reveal>
      <section id={id} className="scroll-mt-28">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
            <h2 className="text-4xl text-bone-50 sm:text-[2.75rem]">{title}</h2>
            {subtitle && <p className="mt-1 text-sm text-bone-400">{subtitle}</p>}
          </div>
          {action}
        </div>
        {children}
      </section>
    </Reveal>
  );
}
