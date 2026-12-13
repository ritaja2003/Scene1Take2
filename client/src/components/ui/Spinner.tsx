import clsx from 'clsx';

export function Spinner({ className }: { className?: string }) {
  return (
    <svg className={clsx('animate-spin', className ?? 'size-5')} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeOpacity="0.2" strokeWidth="2.5" />
      <path d="M21.5 12a9.5 9.5 0 0 0-9.5-9.5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export function FullPageLoader({ label = 'Loading' }: { label?: string }) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-bone-400" role="status">
      <div className="relative size-12">
        <div className="absolute inset-0 animate-ping rounded-full bg-gold-400/20" />
        <div className="absolute inset-2 rounded-full border border-gold-400/50" />
        <div className="absolute inset-[18px] rounded-full bg-gold-400" />
      </div>
      <span className="eyebrow text-bone-400">{label}</span>
    </div>
  );
}
