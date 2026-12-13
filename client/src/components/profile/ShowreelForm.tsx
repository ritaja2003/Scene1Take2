import { useState } from 'react';
import clsx from 'clsx';
import { Link2, Upload } from 'lucide-react';
import { Input } from '../ui/Field';
import { Dropzone } from '../ui/Upload';
import { isHttpUrl } from '../../lib/validation';
import { parseVideoLink } from '../../lib/format';
import type { MediaAsset } from '../../lib/types';

export interface ShowreelDraft {
  title: string;
  url: string;
  provider?: MediaAsset['provider'];
  publicId?: string;
  thumbnail?: string;
}

export const emptyShowreel: ShowreelDraft = { title: 'Showreel', url: '' };

export function validateShowreel(d: ShowreelDraft): string | null {
  if (!d.url) return null;
  if (d.provider === 'cloudinary' || d.provider === 'local') return null;
  if (!isHttpUrl(d.url)) return 'Enter a valid link starting with https://';
  return null;
}

/** Paste a YouTube/Vimeo link or upload a video file. */
export function ShowreelForm({ value, onChange, error }: { value: ShowreelDraft; onChange: (d: ShowreelDraft) => void; error?: string }) {
  const [mode, setMode] = useState<'link' | 'upload'>(value.provider === 'cloudinary' || value.provider === 'local' ? 'upload' : 'link');
  const embed = mode === 'link' && value.url ? parseVideoLink(value.url) : null;
  return (
    <div className="space-y-4">
      <Input label="Title" value={value.title} onChange={(e) => onChange({ ...value, title: e.target.value })} maxLength={120} />
      <div className="inline-flex rounded-full border border-white/10 p-1">
        {(['link', 'upload'] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => {
              setMode(m);
              onChange({ ...value, url: '', provider: undefined, publicId: undefined, thumbnail: undefined });
            }}
            className={clsx('flex items-center gap-2 rounded-full px-4 py-1.5 text-xs transition', mode === m ? 'bg-gold-400 text-ink-950' : 'text-bone-300 hover:text-bone-50')}
          >
            {m === 'link' ? <Link2 className="size-3.5" /> : <Upload className="size-3.5" />}
            {m === 'link' ? 'Paste a link' : 'Upload video'}
          </button>
        ))}
      </div>
      {mode === 'link' ? (
        <Input
          label="YouTube or Vimeo link"
          type="url"
          value={value.url}
          onChange={(e) => onChange({ ...value, url: e.target.value.trim(), provider: undefined })}
          placeholder="https://vimeo.com/123456789"
          error={error}
          hint={value.url && !embed && isHttpUrl(value.url) ? 'This link will open externally (not a YouTube/Vimeo link).' : embed ? `✓ ${embed.provider === 'youtube' ? 'YouTube' : 'Vimeo'} video detected` : undefined}
        />
      ) : value.url ? (
        <div className="overflow-hidden rounded-2xl border border-white/10">
          <video src={value.url} controls className="aspect-video w-full bg-black" />
          <button type="button" onClick={() => onChange({ ...value, url: '', provider: undefined, publicId: undefined })} className="w-full py-2 text-xs text-bone-400 hover:text-ember-300">
            Remove and choose another
          </button>
        </div>
      ) : (
        <Dropzone kinds={['video']} label="Drop your showreel here or click to browse" onUploaded={(a) => onChange({ ...value, url: a.url, provider: a.provider, publicId: a.publicId, thumbnail: a.thumbnail })} />
      )}
    </div>
  );
}
