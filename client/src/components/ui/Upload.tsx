import { useRef, useState, type DragEvent } from 'react';
import clsx from 'clsx';
import { Camera, UploadCloud, Trash2 } from 'lucide-react';
import { uploadFile, mediaUrl, ApiError } from '../../lib/api';
import type { MediaAsset } from '../../lib/types';
import { formatBytes } from '../../lib/format';
import { Avatar } from './Avatar';
import { useToast } from '../../context/ToastContext';

type Kind = 'image' | 'video' | 'document';

const ACCEPT: Record<Kind, string> = {
  image: 'image/jpeg,image/png,image/webp,image/gif',
  video: 'video/mp4,video/quicktime,video/webm',
  document: 'application/pdf',
};
const MAX: Record<Kind, number> = { image: 10 * 1024 * 1024, video: 150 * 1024 * 1024, document: 20 * 1024 * 1024 };

function kindOf(file: File): Kind | null {
  if (ACCEPT.image.split(',').includes(file.type)) return 'image';
  if (ACCEPT.video.split(',').includes(file.type)) return 'video';
  if (file.type === 'application/pdf') return 'document';
  return null;
}

/** Shared upload state machine: validates client-side, uploads with progress, reports errors. */
export function useUploader() {
  const toast = useToast();
  const [progress, setProgress] = useState<number | null>(null);
  const upload = async (file: File, allowed: Kind[]): Promise<MediaAsset | null> => {
    const kind = kindOf(file);
    if (!kind || !allowed.includes(kind)) {
      toast(`Unsupported file. Allowed: ${allowed.join(', ')}.`, 'error');
      return null;
    }
    if (file.size > MAX[kind]) {
      toast(`That ${kind} is too large (max ${formatBytes(MAX[kind])}).`, 'error');
      return null;
    }
    setProgress(0);
    try {
      const { asset } = await uploadFile(file, kind, setProgress);
      return asset;
    } catch (err) {
      toast(err instanceof ApiError ? err.message : 'Upload failed', 'error');
      return null;
    } finally {
      setProgress(null);
    }
  };
  return { upload, progress, uploading: progress !== null };
}

/** Circular profile-photo picker. */
export function AvatarUpload({ name, value, onChange }: { name: string; value?: string; onChange: (asset: MediaAsset) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const { upload, progress, uploading } = useUploader();
  return (
    <div className="flex items-center gap-5">
      <button type="button" onClick={() => input.current?.click()} className="group relative rounded-full" aria-label="Upload profile picture" disabled={uploading}>
        <Avatar name={name || 'You'} src={value} size="lg" className="size-24! transition group-hover:opacity-80" ring />
        <span className="absolute inset-0 flex items-center justify-center rounded-full bg-ink-950/50 opacity-0 transition group-hover:opacity-100">
          <Camera className="size-6 text-bone-50" />
        </span>
        {uploading && (
          <span className="absolute inset-0 flex items-center justify-center rounded-full bg-ink-950/70 text-sm font-medium text-gold-200">{progress}%</span>
        )}
      </button>
      <div className="space-y-1">
        <button type="button" onClick={() => input.current?.click()} className="text-sm font-medium text-gold-300 hover:text-gold-200" disabled={uploading}>
          {value ? 'Change photo' : 'Upload a photo'}
        </button>
        <p className="text-xs text-bone-500">A professional headshot works best. JPG, PNG or WebP, up to 10 MB.</p>
      </div>
      <input
        ref={input}
        type="file"
        accept={ACCEPT.image}
        className="hidden"
        onChange={async (e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (file) {
            const asset = await upload(file, ['image']);
            if (asset) onChange(asset);
          }
        }}
      />
    </div>
  );
}

/** Wide cover/banner image picker. */
export function CoverUpload({ value, onChange, onRemove }: { value?: string; onChange: (asset: MediaAsset) => void; onRemove: () => void }) {
  const input = useRef<HTMLInputElement>(null);
  const { upload, progress, uploading } = useUploader();
  return (
    <div className="relative aspect-[3/1] overflow-hidden rounded-2xl border border-white/10 bg-ink-800">
      {value ? (
        <img src={mediaUrl(value)} alt="Cover" className="size-full object-cover" />
      ) : (
        <div className="flex size-full items-center justify-center bg-[radial-gradient(ellipse_at_top,rgb(214_173_101/0.15),transparent_60%)] text-sm text-bone-500">
          No cover image yet
        </div>
      )}
      <div className="absolute bottom-3 right-3 flex gap-2">
        {value && (
          <button type="button" onClick={onRemove} className="rounded-full bg-ink-950/70 p-2 text-bone-300 backdrop-blur hover:text-ember-300" aria-label="Remove cover">
            <Trash2 className="size-4" />
          </button>
        )}
        <button type="button" onClick={() => input.current?.click()} disabled={uploading} className="rounded-full bg-ink-950/70 px-4 py-2 text-xs font-medium text-bone-100 backdrop-blur hover:text-gold-200">
          {uploading ? `Uploading ${progress}%` : value ? 'Change cover' : 'Upload cover'}
        </button>
      </div>
      <input
        ref={input}
        type="file"
        accept={ACCEPT.image}
        className="hidden"
        onChange={async (e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (file) {
            const asset = await upload(file, ['image']);
            if (asset) onChange(asset);
          }
        }}
      />
    </div>
  );
}

/** Drag-and-drop dropzone for portfolio media / showreels. */
export function Dropzone({ kinds, onUploaded, label, compact }: { kinds: Kind[]; onUploaded: (asset: MediaAsset) => void; label?: string; compact?: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const { upload, progress, uploading } = useUploader();

  const handleFiles = async (files: FileList | null) => {
    if (!files) return;
    for (const file of Array.from(files).slice(0, 6)) {
      const asset = await upload(file, kinds);
      if (asset) onUploaded(asset);
    }
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setOver(false);
    void handleFiles(e.dataTransfer.files);
  };

  const accepts = kinds.map((k) => ({ image: 'images (10 MB)', video: 'videos (150 MB)', document: 'PDFs (20 MB)' })[k]).join(', ');

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={onDrop}
      onClick={() => !uploading && input.current?.click()}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && input.current?.click()}
      className={clsx(
        'relative flex cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border border-dashed text-center transition-all',
        compact ? 'px-4 py-5' : 'px-6 py-10',
        over ? 'border-gold-400 bg-gold-400/10' : 'border-white/15 bg-ink-800/40 hover:border-gold-400/50 hover:bg-ink-800/70',
      )}
    >
      {uploading ? (
        <div className="w-full max-w-xs space-y-3">
          <p className="text-sm text-bone-200">Uploading… {progress}%</p>
          <div className="h-1 overflow-hidden rounded-full bg-ink-600">
            <div className="h-full rounded-full bg-gradient-to-r from-gold-500 to-gold-300 transition-all" style={{ width: `${progress}%` }} />
          </div>
        </div>
      ) : (
        <>
          <UploadCloud className={clsx('text-gold-400', compact ? 'mb-2 size-6' : 'mb-3 size-8')} />
          <p className="text-sm text-bone-200">{label ?? 'Drag files here or click to browse'}</p>
          <p className="mt-1 text-xs text-bone-500">Accepts {accepts}</p>
        </>
      )}
      <input
        ref={input}
        type="file"
        multiple
        accept={kinds.map((k) => ACCEPT[k]).join(',')}
        className="hidden"
        onChange={(e) => {
          void handleFiles(e.target.files);
          e.target.value = '';
        }}
      />
    </div>
  );
}
