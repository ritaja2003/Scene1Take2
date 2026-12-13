import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import { PROFESSIONS } from '../constants/professions.js';
import { imageRefSchema, cleanJSON } from './shared.js';

const MAX_FAILED_LOGINS = 5;
const LOCK_MINUTES = 15;

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, 'Invalid email address'],
    },
    passwordHash: { type: String, required: true, select: false },
    username: { type: String, unique: true, lowercase: true, trim: true, index: true },

    profession: { type: String, enum: [...PROFESSIONS, null], default: null },
    age: { type: Number, min: 13, max: 120 },
    avatar: { type: imageRefSchema, default: () => ({}) },
    coverImage: { type: imageRefSchema, default: () => ({}) },
    location: { type: String, trim: true, maxlength: 120, default: '' },
    headline: { type: String, trim: true, maxlength: 140, default: '' },
    bio: { type: String, trim: true, maxlength: 1500, default: '' },
    contact: {
      email: { type: String, trim: true, lowercase: true, maxlength: 254, default: '' },
      phone: { type: String, trim: true, maxlength: 40, default: '' },
      website: { type: String, trim: true, maxlength: 2048, default: '' },
    },
    socials: {
      instagram: { type: String, trim: true, maxlength: 2048, default: '' },
      imdb: { type: String, trim: true, maxlength: 2048, default: '' },
      youtube: { type: String, trim: true, maxlength: 2048, default: '' },
      vimeo: { type: String, trim: true, maxlength: 2048, default: '' },
      linkedin: { type: String, trim: true, maxlength: 2048, default: '' },
    },
    onboardingComplete: { type: Boolean, default: false },

    twoFactor: {
      enabled: { type: Boolean, default: false },
      enabledAt: { type: Date },
      // AES-256-GCM encrypted base32 secrets. Never selected by default, never serialised.
      secret: { type: String, select: false },
      pendingSecret: { type: String, select: false },
      lastUsedStep: { type: Number, default: -1, select: false },
      recoveryCodes: { type: [String], select: false, default: [] }, // sha256 hashes
    },

    tokenVersion: { type: Number, default: 0, select: false }, // bump to revoke all sessions
    failedLoginAttempts: { type: Number, default: 0, select: false },
    lockUntil: { type: Date, select: false },
  },
  { timestamps: true },
);

userSchema.index({ profession: 1, onboardingComplete: 1, createdAt: -1 });
userSchema.index({ name: 'text', headline: 'text', location: 'text', bio: 'text' });

userSchema.methods.setPassword = async function setPassword(password) {
  this.passwordHash = await bcrypt.hash(password, 12);
};

userSchema.methods.checkPassword = function checkPassword(password) {
  return bcrypt.compare(password, this.passwordHash);
};

userSchema.methods.isLocked = function isLocked() {
  return Boolean(this.lockUntil && this.lockUntil > new Date());
};

userSchema.methods.registerFailedLogin = async function registerFailedLogin() {
  this.failedLoginAttempts = (this.failedLoginAttempts || 0) + 1;
  if (this.failedLoginAttempts >= MAX_FAILED_LOGINS) {
    this.lockUntil = new Date(Date.now() + LOCK_MINUTES * 60 * 1000);
    this.failedLoginAttempts = 0;
  }
  await this.save();
};

userSchema.methods.clearFailedLogins = async function clearFailedLogins() {
  if (this.failedLoginAttempts || this.lockUntil) {
    this.failedLoginAttempts = 0;
    this.lockUntil = undefined;
    await this.save();
  }
};

/** Generates a unique URL slug like `maya-okafor` / `maya-okafor-3f9a`. */
userSchema.statics.generateUsername = async function generateUsername(name) {
  const base = name
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40) || 'creative';
  let candidate = base;
  while (await this.exists({ username: candidate })) {
    candidate = `${base}-${crypto.randomBytes(2).toString('hex')}`;
  }
  return candidate;
};

cleanJSON(userSchema, ['passwordHash', 'tokenVersion', 'failedLoginAttempts', 'lockUntil']);
// Ensure 2FA internals are never serialised even if explicitly selected.
const baseTransform = userSchema.get('toJSON').transform;
userSchema.set('toJSON', {
  ...userSchema.get('toJSON'),
  transform(doc, ret, opts) {
    baseTransform(doc, ret, opts);
    if (ret.twoFactor) ret.twoFactor = { enabled: Boolean(ret.twoFactor.enabled), enabledAt: ret.twoFactor.enabledAt };
    return ret;
  },
});

export const User = mongoose.model('User', userSchema);
