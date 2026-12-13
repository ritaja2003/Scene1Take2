/** Minimal monochrome brand glyphs (lucide-react no longer ships brand icons). */
type P = { className?: string };
const base = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };

export const InstagramIcon = ({ className }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...base} aria-hidden>
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
  </svg>
);
export const YoutubeIcon = ({ className }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...base} aria-hidden>
    <rect x="2.5" y="5.5" width="19" height="13" rx="3.5" />
    <path d="M10 9.5v5l4.5-2.5z" fill="currentColor" />
  </svg>
);
export const LinkedinIcon = ({ className }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...base} aria-hidden>
    <rect x="3" y="3" width="18" height="18" rx="3" />
    <path d="M8 10.5V16M8 7.5v.01M12 16v-3.2a2.3 2.3 0 0 1 4.6 0V16M12 10.5V16" />
  </svg>
);
export const XIcon = ({ className }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...base} aria-hidden>
    <path d="M4 4l16 16M20 4L4 20" />
  </svg>
);
export const ImdbIcon = ({ className }: P) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden>
    <rect x="2" y="6" width="20" height="12" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
    <text x="12" y="14.6" textAnchor="middle" fontSize="6.6" fontWeight="700" fontFamily="Inter, sans-serif" fill="currentColor">IMDb</text>
  </svg>
);
export const VimeoIcon = ({ className }: P) => (
  <svg viewBox="0 0 24 24" className={className} {...base} aria-hidden>
    <path d="M3 8.5l1.3 1.6S6 8.8 6.6 9.6c.6.8 2.4 9 4.1 9 1.7 0 7-6.6 8.2-11 .9-3.4-2.7-4.4-5.3-1.3 1.5-.9 2.8-.3 2.1 1.3-.7 1.6-2.6 4.6-3.3 4.6-.8 0-1.6-6.2-2.8-7.4C8.5 3.6 3 8.5 3 8.5z" />
  </svg>
);
