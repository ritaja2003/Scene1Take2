import type { ReactNode } from 'react';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';

export function LegalPage({ eyebrow, title, updated, children }: { eyebrow: string; title: string; updated?: string; children: ReactNode }) {
  useDocumentTitle(title);
  return (
    <div className="relative pb-28 pt-36">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-96 bg-[radial-gradient(ellipse_at_top,rgb(214_173_101/0.10),transparent_65%)]" />
      <article className="container-cinema relative max-w-3xl!">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="mt-4 text-5xl text-bone-50 sm:text-6xl">{title}</h1>
        {updated && <p className="mt-3 text-sm text-bone-500">Last updated {updated}</p>}
        <div className="mt-12 space-y-6 text-[1.02rem] leading-relaxed text-bone-300 [&_a]:text-gold-300 [&_a:hover]:text-gold-200 [&_h2]:mt-12 [&_h2]:text-3xl [&_h2]:text-bone-50 [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-2">
          {children}
        </div>
      </article>
    </div>
  );
}
