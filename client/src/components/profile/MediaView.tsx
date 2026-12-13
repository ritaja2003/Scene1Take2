import { FileText, ExternalLink, Play } from 'lucide-react';
import clsx from 'clsx';
import { mediaUrl } from '../../lib/api';
import { isEmbedUrl } from '../../lib/format';
import type { MediaAsset } from '../../lib/types';

/** Renders any portfolio/showreel media: image, uploaded video, YouTube/Vimeo embed or PDF. */
export function MediaView({ asset, className, title }: { asset: Pick<MediaAsset, 'url' | 'kind' | 'name' | 'provider'>; className?: string; title?: string }) {
  const url = mediaUrl(asset.url);
  if (asset.kind === 'image') return <img src={url} alt={title ?? asset.name ?? ''} className={clsx('size-full object-contain', className)} />;
  if (asset.kind === 'video') return <video src={url} controls playsInline preload="metadata" className={clsx('size-full bg-black object-contain', className)} />;
  if (asset.kind === 'embed' || isEmbedUrl(url)) {
    return (
      <iframe
        src={url}
        title={title ?? 'Video'}
        className={clsx('size-full', className)}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
        allowFullScreen
        loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin"
      />
    );
  }
  if (asset.kind === 'document') {
    return (
      <a href={url} target="_blank" rel="noopener noreferrer" className={clsx('flex size-full flex-col items-center justify-center gap-3 bg-ink-800 text-bone-200 transition hover:text-gold-200', className)}>
        <FileText className="size-10 text-gold-300" strokeWidth={1.3} />
        <span className="max-w-[80%] truncate text-sm">{asset.name || 'Document'}</span>
        <span className="flex items-center gap-1 text-xs text-bone-500">
          Open PDF <ExternalLink className="size-3" />
        </span>
      </a>
    );
  }
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className={clsx('flex size-full items-center justify-center gap-2 bg-ink-800 text-sm text-bone-200 hover:text-gold-200', className)}>
      <Play className="size-5" /> Watch video <ExternalLink className="size-3" />
    </a>
  );
}

/** Small square thumbnail for media lists. */
export function MediaThumb({ asset }: { asset: MediaAsset }) {
  const url = mediaUrl(asset.thumbnail || asset.url);
  if (asset.kind === 'image' || asset.thumbnail) return <img src={url} alt="" className="size-full object-cover" loading="lazy" />;
  const Icon = asset.kind === 'document' ? FileText : Play;
  return (
    <div className="flex size-full items-center justify-center bg-ink-700 text-gold-300">
      <Icon className="size-5" />
    </div>
  );
}
