import clsx from 'clsx';
import { initials } from '../../lib/format';
import { mediaUrl } from '../../lib/api';

const sizes = { sm: 'size-9 text-xs', md: 'size-12 text-sm', lg: 'size-20 text-xl', xl: 'size-32 text-3xl sm:size-40 sm:text-4xl' };

/** Deterministic warm gradient for users without a photo. */
function gradientFor(name: string) {
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) % 360;
  const hue = 20 + (h % 40); // stay in amber/gold/rose territory
  return `radial-gradient(circle at 30% 25%, hsl(${hue} 45% 42%), hsl(${hue + 330} 30% 14%))`;
}

export function Avatar({ name, src, size = 'md', className, ring }: { name: string; src?: string; size?: keyof typeof sizes; className?: string; ring?: boolean }) {
  const url = mediaUrl(src);
  return (
    <div
      className={clsx(
        'relative shrink-0 overflow-hidden rounded-full bg-ink-700 font-display font-medium text-bone-50',
        sizes[size],
        ring && 'ring-2 ring-gold-400/60 ring-offset-4 ring-offset-ink-900',
        className,
      )}
      style={url ? undefined : { backgroundImage: gradientFor(name) }}
    >
      {url ? (
        <img src={url} alt={name} className="size-full object-cover" loading="lazy" />
      ) : (
        <span className="flex size-full items-center justify-center tracking-wide" aria-label={name}>
          {initials(name)}
        </span>
      )}
    </div>
  );
}
