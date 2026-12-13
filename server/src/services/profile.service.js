import { Experience, Portfolio, Profile, Seeking, User } from '../models/index.js';

const PUBLIC_USER_FIELDS = 'name username profession age avatar coverImage location headline bio contact socials createdAt onboardingComplete twoFactor.enabled';

/** Ensures a Profile document exists for the user's profession (creates or switches profession). */
export async function ensureProfile(user) {
  let profile = await Profile.findOne({ user: user._id });
  if (!profile) {
    profile = await Profile.create({ user: user._id, profession: user.profession });
  } else if (profile.profession !== user.profession) {
    profile.profession = user.profession;
    await profile.save();
  }
  return profile;
}

/** Full profile bundle: identity + professional details + work + experience + seeking. */
export async function loadProfileBundle(userQuery) {
  const user = await User.findOne(userQuery).select(PUBLIC_USER_FIELDS);
  if (!user) return null;
  const [profile, portfolio, experience, seeking] = await Promise.all([
    Profile.findOne({ user: user._id }),
    Portfolio.find({ user: user._id }).sort({ featured: -1, order: 1, year: -1, createdAt: -1 }),
    Experience.find({ user: user._id }).sort({ current: -1, startDate: -1, createdAt: -1 }),
    Seeking.findOne({ user: user._id }),
  ]);
  return {
    user: user.toJSON(),
    profile: profile?.toJSON() ?? null,
    portfolio: portfolio.map((p) => p.toJSON()),
    experience: experience.map((e) => e.toJSON()),
    seeking: seeking?.toJSON() ?? null,
  };
}
