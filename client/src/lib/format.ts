import type { Availability } from './types';

/** `feature-film` → `Feature Film` */
export const labelize = (slug: string) =>
  slug
    .split('-')
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : w))
    .join(' ');

export const initials = (name = '') =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');

export const AVAILABILITY_LABEL: Record<Availability, string> = {
  available: 'Available now',
  'open-to-offers': 'Open to offers',
  busy: 'Currently booked',
};

export const AVAILABILITY_TONE: Record<Availability, string> = {
  available: 'bg-sage-400',
  'open-to-offers': 'bg-gold-400',
  busy: 'bg-ember-400',
};

export function formatMonthYear(iso?: string) {
  if (!iso) return '';
  const d = new Date(iso);
  return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });
}

export function dateRange(start?: string, end?: string, current?: boolean) {
  const s = formatMonthYear(start);
  const e = current ? 'Present' : formatMonthYear(end);
  if (s && e) return `${s} — ${e}`;
  return s || e || '';
}

/** ISO date → `YYYY-MM` for <input type="month"> */
export const toMonthInput = (iso?: string) => (iso ? iso.slice(0, 7) : '');

export interface VideoEmbed {
  provider: 'youtube' | 'vimeo';
  embedUrl: string;
  thumbnail: string;
}

export function parseVideoLink(url: string): VideoEmbed | null {
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\.|^m\./, '');
    if (['youtube.com', 'youtu.be', 'youtube-nocookie.com'].includes(host)) {
      const id = host === 'youtu.be' ? u.pathname.slice(1) : u.searchParams.get('v') || u.pathname.split('/').filter(Boolean).pop();
      if (id && /^[\w-]{6,20}$/.test(id)) {
        return { provider: 'youtube', embedUrl: `https://www.youtube-nocookie.com/embed/${id}`, thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg` };
      }
    }
    if (host === 'vimeo.com' || host === 'player.vimeo.com') {
      const id = u.pathname.split('/').filter(Boolean).find((p) => /^\d+$/.test(p));
      if (id) return { provider: 'vimeo', embedUrl: `https://player.vimeo.com/video/${id}`, thumbnail: '' };
    }
  } catch {
    /* not a URL */
  }
  return null;
}

export const isEmbedUrl = (url: string) => /youtube-nocookie\.com\/embed|player\.vimeo\.com\/video/.test(url);

export const prettyHost = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
};

export const formatBytes = (bytes: number) => (bytes >= 1024 * 1024 ? `${Math.round(bytes / 1024 / 1024)} MB` : `${Math.round(bytes / 1024)} KB`);
