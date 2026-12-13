import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { cloudinary, cloudinaryEnabled } from '../config/cloudinary.js';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import { UPLOAD_RULES } from '../middleware/upload.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const LOCAL_UPLOAD_DIR = path.resolve(__dirname, '../../uploads');

/** Magic-byte sniffing so a renamed executable can't masquerade as an image. */
async function sniff(filePath) {
  const fh = await fs.open(filePath, 'r');
  const buf = Buffer.alloc(16);
  await fh.read(buf, 0, 16, 0);
  await fh.close();
  const hex = buf.toString('hex');
  if (hex.startsWith('ffd8ff')) return 'image/jpeg';
  if (hex.startsWith('89504e47')) return 'image/png';
  if (hex.startsWith('47494638')) return 'image/gif';
  if (buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') return 'image/webp';
  if (buf.toString('ascii', 0, 4) === '%PDF') return 'application/pdf';
  if (hex.startsWith('1a45dfa3')) return 'video/webm';
  if (buf.toString('ascii', 4, 8) === 'ftyp') {
    return buf.toString('ascii', 8, 10) === 'qt' ? 'video/quicktime' : 'video/mp4';
  }
  return 'unknown';
}

const FAMILY = { image: 'image/', video: 'video/', document: 'application/pdf' };

export async function storeUpload(file, kind) {
  const rule = UPLOAD_RULES[kind];
  try {
    if (file.size > rule.maxBytes) {
      throw ApiError.badRequest(`File is too large. Maximum size for ${kind}s is ${Math.round(rule.maxBytes / 1024 / 1024)} MB.`);
    }
    const detected = await sniff(file.path);
    if (!detected.startsWith(FAMILY[kind])) {
      throw ApiError.badRequest('The file content does not match its type.');
    }

    if (cloudinaryEnabled) {
      const resourceType = kind === 'document' ? 'raw' : kind;
      const options = {
        folder: `${env.cloudinary.folder}/${kind}s`,
        resource_type: resourceType,
        use_filename: false,
        unique_filename: true,
        ...(kind === 'image' ? { transformation: [{ width: 2400, height: 2400, crop: 'limit', quality: 'auto' }] } : {}),
      };
      const result =
        kind === 'video'
          ? await cloudinary.uploader.upload_large(file.path, { ...options, chunk_size: 20 * 1024 * 1024 })
          : await cloudinary.uploader.upload(file.path, options);
      return {
        url: result.secure_url,
        publicId: result.public_id,
        kind,
        provider: 'cloudinary',
        name: file.originalname.slice(0, 200),
        thumbnail: kind === 'video' ? result.secure_url.replace(/\.[a-z0-9]+$/i, '.jpg') : '',
      };
    }

    // Local fallback (development, or when Cloudinary credentials are absent).
    await fs.mkdir(LOCAL_UPLOAD_DIR, { recursive: true });
    const filename = path.basename(file.path);
    await fs.copyFile(file.path, path.join(LOCAL_UPLOAD_DIR, filename));
    return {
      url: `${env.publicApiUrl}/uploads/${filename}`,
      publicId: filename,
      kind,
      provider: 'local',
      name: file.originalname.slice(0, 200),
      thumbnail: '',
    };
  } finally {
    await fs.rm(file.path, { force: true });
  }
}

/** Best-effort removal of a stored asset. Never throws. */
export async function destroyAsset(asset) {
  if (!asset?.publicId) return;
  const provider = asset.provider || (asset.publicId.startsWith('s1t-') ? 'local' : 'cloudinary');
  try {
    if (provider === 'cloudinary' && cloudinaryEnabled) {
      const resourceType = asset.kind === 'document' ? 'raw' : asset.kind === 'video' ? 'video' : 'image';
      await cloudinary.uploader.destroy(asset.publicId, { resource_type: resourceType });
    } else if (provider === 'local') {
      const safe = path.basename(asset.publicId);
      if (safe.startsWith('s1t-')) await fs.rm(path.join(LOCAL_UPLOAD_DIR, safe), { force: true });
    }
  } catch (err) {
    console.warn('[media] failed to delete asset', asset.publicId, err.message);
  }
}

/** Detects YouTube / Vimeo links and returns an embeddable URL. */
export function parseVideoLink(url) {
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\.|^m\./, '');
    if (host === 'youtube.com' || host === 'youtu.be' || host === 'youtube-nocookie.com') {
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
