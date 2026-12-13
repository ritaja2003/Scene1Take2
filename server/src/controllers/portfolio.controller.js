import { Portfolio } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { destroyAsset, parseVideoLink } from '../services/media.service.js';

const MAX_ITEMS = 60;

/** Converts pasted YouTube/Vimeo links into embeddable media entries. */
function normaliseMedia(media = []) {
  return media.map((m) => {
    if (m.kind === 'embed' || (m.provider === 'link' && m.kind === 'video')) {
      const embed = parseVideoLink(m.url);
      if (embed) return { ...m, kind: 'embed', provider: embed.provider, url: embed.embedUrl, thumbnail: m.thumbnail || embed.thumbnail };
      if (m.kind === 'embed') throw ApiError.badRequest('Only YouTube and Vimeo links can be embedded.', { media: 'Unsupported video link' });
    }
    return m;
  });
}

async function findOwned(req) {
  const item = await Portfolio.findOne({ _id: req.params.id, user: req.user._id });
  if (!item) throw ApiError.notFound('Project not found');
  return item;
}

export async function listMine(req, res) {
  const items = await Portfolio.find({ user: req.user._id }).sort({ featured: -1, order: 1, year: -1, createdAt: -1 });
  res.json({ items: items.map((i) => i.toJSON()) });
}

export async function create(req, res) {
  const count = await Portfolio.countDocuments({ user: req.user._id });
  if (count >= MAX_ITEMS) throw ApiError.badRequest(`You can showcase up to ${MAX_ITEMS} projects.`);
  const item = await Portfolio.create({ ...req.body, media: normaliseMedia(req.body.media), user: req.user._id, order: count });
  res.status(201).json({ item: item.toJSON() });
}

export async function update(req, res) {
  const item = await findOwned(req);
  const nextMedia = normaliseMedia(req.body.media);
  const keep = new Set(nextMedia.map((m) => m.publicId).filter(Boolean));
  const removed = item.media.filter((m) => m.publicId && !keep.has(m.publicId));
  item.set({ ...req.body, media: nextMedia });
  await item.save();
  await Promise.all(removed.map(destroyAsset));
  res.json({ item: item.toJSON() });
}

export async function remove(req, res) {
  const item = await findOwned(req);
  await item.deleteOne();
  await Promise.all(item.media.map(destroyAsset));
  res.json({ ok: true });
}

// PUT /api/me/portfolio/order  { ids: [...] }
export async function reorder(req, res) {
  const { ids } = req.body;
  await Portfolio.bulkWrite(
    ids.map((id, index) => ({ updateOne: { filter: { _id: id, user: req.user._id }, update: { $set: { order: index } } } })),
  );
  res.json({ ok: true });
}
