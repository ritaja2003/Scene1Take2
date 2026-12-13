import { useId } from 'react';
import { initials } from '../../lib/format';

/** Deterministic, original "film poster" artwork used where no photo exists. */
export function PosterArt({ name, palette, variant = 0 }: { name: string; palette: [string, string]; variant?: number }) {
  const id = useId().replace(/:/g, '');
  const [light, dark] = palette;
  const v = variant % 3;
  return (
    <svg viewBox="0 0 300 420" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" aria-hidden>
      <defs>
        <radialGradient id={`g${id}`} cx={v === 1 ? '70%' : '35%'} cy="30%" r="85%">
          <stop offset="0" stopColor={light} />
          <stop offset="1" stopColor={dark} />
        </radialGradient>
        <linearGradient id={`f${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.45" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#060607" stopOpacity="0.95" />
        </linearGradient>
        <filter id={`n${id}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch" />
          <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.09 0" />
        </filter>
      </defs>
      <rect width="300" height="420" fill={`url(#g${id})`} />
      {v === 0 && <circle cx="205" cy="150" r="62" fill="#f4e2bd" opacity="0.18" />}
      {v === 1 && <path d="M0 300 Q 80 250 150 280 T 300 260 V420 H0Z" fill="#000" opacity="0.35" />}
      {v === 2 && <rect x="40" y="60" width="2" height="300" fill="#f4e2bd" opacity="0.25" />}
      <text x="150" y="250" textAnchor="middle" fontFamily="Cormorant Garamond, serif" fontSize="170" fontStyle="italic" fill="#fbf3e2" opacity="0.13">
        {initials(name)}
      </text>
      <rect width="300" height="420" fill={`url(#f${id})`} />
      <rect width="300" height="420" filter={`url(#n${id})`} />
    </svg>
  );
}
