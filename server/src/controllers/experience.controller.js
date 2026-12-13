import { Experience } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';

const MAX_ITEMS = 80;

async function findOwned(req) {
  const item = await Experience.findOne({ _id: req.params.id, user: req.user._id });
  if (!item) throw ApiError.notFound('Experience not found');
  return item;
}

export async function listMine(req, res) {
  const items = await Experience.find({ user: req.user._id }).sort({ current: -1, startDate: -1, createdAt: -1 });
  res.json({ items: items.map((i) => i.toJSON()) });
}

export async function create(req, res) {
  if ((await Experience.countDocuments({ user: req.user._id })) >= MAX_ITEMS) {
    throw ApiError.badRequest(`You can list up to ${MAX_ITEMS} experiences.`);
  }
  const item = await Experience.create({ ...req.body, user: req.user._id });
  res.status(201).json({ item: item.toJSON() });
}

export async function update(req, res) {
  const item = await findOwned(req);
  item.set({ ...req.body, endDate: req.body.endDate ?? null, startDate: req.body.startDate ?? null });
  await item.save();
  res.json({ item: item.toJSON() });
}

export async function remove(req, res) {
  const item = await findOwned(req);
  await item.deleteOne();
  res.json({ ok: true });
}
