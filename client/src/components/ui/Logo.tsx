import { Link } from 'react-router';
import clsx from 'clsx';

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={clsx('shrink-0', className)} aria-hidden>
      <defs>
        <linearGradient id="s1t-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f1dfb6" />
          <stop offset="0.55" stopColor="#d6ad65" />
          <stop offset="1" stopColor="#9c7633" />
        </linearGradient>
      </defs>
      <path d="M6 15.5h28v15.5a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3z" fill="none" stroke="url(#s1t-gold)" strokeWidth="2" />
      <path d="M5.2 13.2 7.4 7l28 0-2.2 6.2z" fill="none" stroke="url(#s1t-gold)" strokeWidth="2" strokeLinejoin="round" />
      <path d="M14 7.2l-2.5 6M21.5 7.2l-2.5 6M29 7.2l-2.5 6" stroke="url(#s1t-gold)" strokeWidth="2" />
      <circle cx="20" cy="24.5" r="3.6" fill="url(#s1t-gold)" />
    </svg>
  );
}

export function Logo({ className, to = '/' }: { className?: string; to?: string }) {
  return (
    <Link to={to} className={clsx('group inline-flex items-center gap-2.5', className)} aria-label="Scene1Take2 home">
      <LogoMark className="size-8 transition-transform duration-500 group-hover:-rotate-6" />
      <span className="font-display text-[1.6rem] leading-none tracking-tight text-bone-50">
        Scene<span className="gold-text font-semibold italic">1</span>Take<span className="gold-text font-semibold italic">2</span>
      </span>
    </Link>
  );
}
