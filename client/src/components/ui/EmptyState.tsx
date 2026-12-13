import type { ReactNode } from 'react';

export function EmptyState({ icon, title, message, action }: { icon?: ReactNode; title: string; message: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-ink-850/40 px-6 py-14 text-center">
      {icon && <div className="mb-4 flex size-14 items-center justify-center rounded-full border border-gold-400/25 bg-gold-400/5 text-gold-300">{icon}</div>}
      <h3 className="font-display text-2xl text-bone-100">{title}</h3>
      <p className="mt-2 max-w-sm text-sm text-bone-400">{message}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
