import { Profile, Seeking, User } from '../models/index.js';
import { ApiError } from '../utils/ApiError.js';
import { SEEKING_OPTIONS } from '../constants/professions.js';
import { ensureProfile, loadProfileBundle } from '../services/profile.service.js';
import { destroyAsset, parseVideoLink } from '../services/media.service.js';

// GET /api/me/profile — the signed-in user's full bundle (for dashboard & editing)
export async function getMyProfile(req, res) {
  res.json(await loadProfileBundle({ _id: req.user._id }));
}

// POST /api/me/onboarding
export async function completeOnboarding(req, res) {
  const { name, age, profession, location, bio, avatar } = req.body;
  const user = req.user;
  Object.assign(user, { name, age, profession, location, bio, onboardingComplete: true });
  if (avatar?.url) {
    if (user.avatar?.publicId && user.avatar.publicId !== avatar.publicId) await destroyAsset({ publicId: user.avatar.publicId, kind: 'image' });
    user.avatar = avatar;
  }
  if (!user.contact?.email) user.contact = { ...(user.contact?.toObject?.() ?? {}), email: user.email };
  await user.save();
  await ensureProfile(user);
  await Seeking.updateOne({ user: user._id }, { $setOnInsert: { user: user._id } }, { upsert: true });
  res.json({ user: user.toJSON() });
}

// PATCH /api/me — identity / contact basics
export async function updateBasics(req, res) {
  const user = req.user;
  const { avatar, coverImage, contact, socials, profession, ...rest } = req.body;

  for (const [key, next] of [['avatar', avatar], ['coverImage', coverImage]]) {
    if (next === undefined) continue;
    const current = user[key];
    if (current?.publicId && current.publicId !== next.publicId) {
      await destroyAsset({ publicId: current.publicId, kind: 'image' });
    }
    user[key] = next;
  }
  if (contact) user.contact = { ...user.contact.toObject(), ...contact };
  if (socials) user.socials = { ...user.socials.toObject(), ...socials };
  Object.assign(user, rest);

  const professionChanged = profession && profession !== user.profession;
  if (profession) user.profession = profession;
  await user.save();
  if (professionChanged) {
    await ensureProfile(user);
    // Seeking options are profession-specific; drop ones that no longer apply.
    const seeking = await Seeking.findOne({ user: user._id });
    if (seeking) {
      seeking.categories = seeking.categories.filter((c) => SEEKING_OPTIONS[profession].includes(c));
      await seeking.save();
    }
  }
  res.json({ user: user.toJSON() });
}

// PATCH /api/me/profile — profession-specific fields
export async function updateProfessional(req, res) {
  const profile = await ensureProfile(req.user);
  for (const [key, value] of Object.entries(req.body)) {
    profile.set(key, value);
  }
  await profile.save();
  res.json({ profile: profile.toJSON() });
}

// POST /api/me/showreels
export async function addShowreel(req, res) {
  const profile = await ensureProfile(req.user);
  const data = { ...req.body };
  const embed = data.provider === 'cloudinary' || data.provider === 'local' ? null : parseVideoLink(data.url);
  if (embed) {
    data.provider = embed.provider;
    data.url = embed.embedUrl;
    data.thumbnail = data.thumbnail || embed.thumbnail;
  } else if (!data.provider) {
    data.provider = 'link';
  }
  data.primary = profile.showreels.length === 0;
  profile.showreels.push(data);
  await profile.save();
  res.status(201).json({ profile: profile.toJSON() });
}

// PATCH /api/me/showreels/:id/primary
export async function setPrimaryShowreel(req, res) {
  const profile = await ensureProfile(req.user);
  const reel = profile.showreels.id(req.params.id);
  if (!reel) throw ApiError.notFound('Showreel not found');
  profile.showreels.forEach((r) => {
    r.primary = String(r._id) === req.params.id;
  });
  await profile.save();
  res.json({ profile: profile.toJSON() });
}

// DELETE /api/me/showreels/:id
export async function removeShowreel(req, res) {
  const profile = await ensureProfile(req.user);
  const reel = profile.showreels.id(req.params.id);
  if (!reel) throw ApiError.notFound('Showreel not found');
  await destroyAsset({ publicId: reel.publicId, provider: reel.provider, kind: 'video' });
  const wasPrimary = reel.primary;
  profile.showreels.pull(reel._id);
  if (wasPrimary && profile.showreels[0]) profile.showreels[0].primary = true;
  await profile.save();
  res.json({ profile: profile.toJSON() });
}

// GET /api/me/seeking
export async function getSeeking(req, res) {
  const seeking = await Seeking.findOne({ user: req.user._id });
  res.json({ seeking: seeking?.toJSON() ?? { categories: [], description: '', availability: 'available' } });
}

// PUT /api/me/seeking
export async function updateSeeking(req, res) {
  const seeking = await Seeking.findOneAndUpdate(
    { user: req.user._id },
    { $set: req.body },
    { upsert: true, returnDocument: 'after', runValidators: true, setDefaultsOnInsert: true },
  );
  res.json({ seeking: seeking.toJSON() });
}

// GET /api/profiles/:username — any signed-in member can view a profile
export async function getProfileByUsername(req, res) {
  const bundle = await loadProfileBundle({ username: req.params.username.toLowerCase(), onboardingComplete: true });
  if (!bundle) throw ApiError.notFound('Profile not found');
  res.json(bundle);
}

// GET /api/talent — public directory cards (limited fields)
export async function listTalent(req, res) {
  const { profession, q, page, limit } = req.validatedQuery;
  const filter = { onboardingComplete: true, 'twoFactor.enabled': true };
  if (profession) filter.profession = profession;
  if (q) {
    const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: rx }, { headline: rx }, { location: rx }];
  }
  const [items, total] = await Promise.all([
    User.find(filter)
      .select('name username profession avatar coverImage location headline')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    User.countDocuments(filter),
  ]);

  const ids = items.map((u) => u._id);
  const [profiles, seekings] = await Promise.all([
    Profile.find({ user: { $in: ids } }).select('user genres skills specializations yearsExperience'),
    Seeking.find({ user: { $in: ids } }).select('user availability'),
  ]);
  const byUser = (list) => Object.fromEntries(list.map((d) => [String(d.user), d]));
  const pMap = byUser(profiles);
  const sMap = byUser(seekings);

  res.json({
    items: items.map((u) => {
      const p = pMap[u.id];
      return {
        ...u.toJSON(),
        tags: (p?.skills?.length ? p.skills : p?.genres?.length ? p.genres : p?.specializations ?? []).slice(0, 3),
        yearsExperience: p?.yearsExperience,
        availability: sMap[u.id]?.availability ?? null,
      };
    }),
    page,
    total,
    pages: Math.max(1, Math.ceil(total / limit)),
  });
}
