import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { clearSessionCookie, setSessionCookie, signToken } from '../services/token.service.js';
import {
  buildEnrollment,
  createTotpSecret,
  encryptSecret,
  generateRecoveryCodes,
  hashRecoveryCode,
  verifyTotp,
} from '../services/totp.service.js';
import { decrypt, timingSafeEqualHex } from '../services/crypto.service.js';

const DUMMY_HASH = bcrypt.hashSync('scene1take2-timing-equaliser', 12);
const TWO_FACTOR_FIELDS = '+twoFactor.secret +twoFactor.pendingSecret +twoFactor.lastUsedStep +twoFactor.recoveryCodes';

function startSession(res, user, remember) {
  const token = signToken(user.id, 'access', {
    tokenVersion: user.tokenVersion || 0,
    expiresIn: remember ? '30d' : '1d',
  });
  setSessionCookie(res, token, remember);
}

const stepToken = (user, purpose) => signToken(user.id, purpose, { tokenVersion: user.tokenVersion || 0 });

/** Checks a TOTP code or a recovery code. Consumes the recovery code / time step on success. */
async function verifySecondFactor(user, { code, recoveryCode }) {
  if (code) {
    const step = await verifyTotp(user.twoFactor.secret, code, user.twoFactor.lastUsedStep ?? -1);
    if (step === null) return false;
    user.twoFactor.lastUsedStep = step;
    await user.save();
    return true;
  }
  if (recoveryCode) {
    const hash = hashRecoveryCode(recoveryCode);
    const idx = user.twoFactor.recoveryCodes.findIndex((h) => timingSafeEqualHex(h, hash));
    if (idx === -1) return false;
    user.twoFactor.recoveryCodes.splice(idx, 1);
    user.markModified('twoFactor.recoveryCodes');
    await user.save();
    return true;
  }
  return false;
}

// POST /api/auth/register
export async function register(req, res) {
  const { name, email, password } = req.body;
  if (await User.exists({ email })) {
    throw ApiError.conflict('An account with this email already exists. Try signing in instead.');
  }
  const user = new User({ name, email, username: await User.generateUsername(name) });
  await user.setPassword(password);
  await user.save();
  res.status(201).json({
    stepToken: stepToken(user, '2fa-setup'),
    user: { name: user.name, email: user.email },
  });
}

// POST /api/auth/2fa/setup   (stepToken: 2fa-setup)
export async function beginTwoFactorSetup(req, res) {
  const user = await User.findById(req.user.id).select(TWO_FACTOR_FIELDS);
  if (user.twoFactor.enabled) throw ApiError.conflict('Two-factor authentication is already enabled.');
  // Reuse a pending secret so repeated/concurrent calls (refresh, double-mount) show the same QR.
  // The conditional update makes concurrent first calls converge on a single stored secret.
  const readPending = async () => {
    const fresh = await User.findById(user.id).select('+twoFactor.pendingSecret');
    try {
      return fresh.twoFactor.pendingSecret ? decrypt(fresh.twoFactor.pendingSecret) : null;
    } catch {
      return null; // encryption key rotated — treat as missing
    }
  };
  let secret = await readPending();
  if (!secret) {
    await User.updateOne(
      { _id: user.id, $or: [{ 'twoFactor.pendingSecret': { $exists: false } }, { 'twoFactor.pendingSecret': user.twoFactor.pendingSecret ?? null }] },
      { $set: { 'twoFactor.pendingSecret': encryptSecret(createTotpSecret()) } },
    );
    secret = await readPending();
  }
  const { qrCode, otpauthUrl } = await buildEnrollment(secret, user.email);
  // The secret is shown exactly once, during enrolment, so users who can't scan can type it.
  res.json({ qrCode, otpauthUrl, manualKey: secret.match(/.{1,4}/g).join(' ') });
}

// POST /api/auth/2fa/verify   (stepToken: 2fa-setup)
export async function completeTwoFactorSetup(req, res) {
  const user = await User.findById(req.user.id).select(`${TWO_FACTOR_FIELDS} +tokenVersion`);
  if (user.twoFactor.enabled) throw ApiError.conflict('Two-factor authentication is already enabled.');
  if (!user.twoFactor.pendingSecret) throw ApiError.badRequest('Start two-factor setup first.');

  const step = await verifyTotp(user.twoFactor.pendingSecret, req.body.code);
  if (step === null) {
    throw ApiError.badRequest("That code didn't match. Check your device's time is correct and try the newest code.", {
      code: 'Invalid code',
    });
  }
  const { codes, hashes } = generateRecoveryCodes();
  user.twoFactor.secret = user.twoFactor.pendingSecret;
  user.twoFactor.pendingSecret = undefined;
  user.twoFactor.enabled = true;
  user.twoFactor.enabledAt = new Date();
  user.twoFactor.lastUsedStep = step;
  user.twoFactor.recoveryCodes = hashes;
  await user.save();

  startSession(res, user, false);
  res.json({ user: user.toJSON(), recoveryCodes: codes });
}

// POST /api/auth/login
export async function login(req, res) {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+passwordHash +failedLoginAttempts +lockUntil +tokenVersion');
  if (!user) {
    await bcrypt.compare(password, DUMMY_HASH); // equalise timing to avoid account enumeration
    throw ApiError.unauthorized('Incorrect email or password.');
  }
  if (user.isLocked()) {
    throw new ApiError(423, 'Too many failed attempts. Your account is locked for 15 minutes.');
  }
  if (!(await user.checkPassword(password))) {
    await user.registerFailedLogin();
    throw ApiError.unauthorized('Incorrect email or password.');
  }
  await user.clearFailedLogins();

  if (!user.twoFactor.enabled) {
    // Signup was interrupted before 2FA was activated — finish enrolment first.
    return res.json({ next: '2fa-setup', stepToken: stepToken(user, '2fa-setup') });
  }
  res.json({ next: '2fa-verify', stepToken: stepToken(user, 'mfa') });
}

// POST /api/auth/login/verify   (stepToken: mfa)
export async function verifyLogin(req, res) {
  const user = await User.findById(req.user.id).select(`${TWO_FACTOR_FIELDS} +tokenVersion`);
  const ok = await verifySecondFactor(user, req.body);
  if (!ok) {
    throw ApiError.badRequest(
      req.body.recoveryCode ? 'That recovery code is invalid or has already been used.' : "That code didn't match. Try the newest code in your app.",
      { [req.body.recoveryCode ? 'recoveryCode' : 'code']: 'Invalid code' },
    );
  }
  startSession(res, user, req.body.remember);
  res.json({ user: user.toJSON(), recoveryCodesRemaining: user.twoFactor.recoveryCodes.length });
}

// GET /api/auth/me
export async function me(req, res) {
  res.json({ user: req.user.toJSON() });
}

// POST /api/auth/logout
export async function logout(_req, res) {
  clearSessionCookie(res);
  res.json({ ok: true });
}

// POST /api/auth/logout-all
export async function logoutAll(req, res) {
  await User.updateOne({ _id: req.user.id }, { $inc: { tokenVersion: 1 } });
  clearSessionCookie(res);
  res.json({ ok: true });
}

// POST /api/auth/password/reset — account recovery using the authenticator or a recovery code.
export async function resetPassword(req, res) {
  const generic = ApiError.badRequest("We couldn't verify those details. Check your email and code and try again.");
  const user = await User.findOne({ email: req.body.email }).select(`${TWO_FACTOR_FIELDS} +tokenVersion +passwordHash`);
  if (!user || !user.twoFactor.enabled) throw generic;
  if (!(await verifySecondFactor(user, req.body))) throw generic;

  await user.setPassword(req.body.password);
  user.tokenVersion = (user.tokenVersion || 0) + 1; // sign out every existing session
  user.failedLoginAttempts = 0;
  user.lockUntil = undefined;
  await user.save();
  res.json({ ok: true, recoveryCodesRemaining: user.twoFactor.recoveryCodes.length });
}

// POST /api/auth/password/change
export async function changePassword(req, res) {
  const user = await User.findById(req.user.id).select('+passwordHash +tokenVersion');
  if (!(await user.checkPassword(req.body.currentPassword))) {
    throw ApiError.badRequest('Your current password is incorrect.', { currentPassword: 'Incorrect password' });
  }
  await user.setPassword(req.body.password);
  user.tokenVersion = (user.tokenVersion || 0) + 1;
  await user.save();
  startSession(res, user, false);
  res.json({ ok: true });
}

// GET /api/auth/2fa/status
export async function twoFactorStatus(req, res) {
  const user = await User.findById(req.user.id).select('+twoFactor.recoveryCodes');
  res.json({
    enabled: user.twoFactor.enabled,
    enabledAt: user.twoFactor.enabledAt,
    recoveryCodesRemaining: user.twoFactor.recoveryCodes.length,
  });
}

// POST /api/auth/2fa/recovery-codes — regenerate (requires a fresh TOTP code)
export async function regenerateRecoveryCodes(req, res) {
  const user = await User.findById(req.user.id).select(TWO_FACTOR_FIELDS);
  if (!(await verifySecondFactor(user, { code: req.body.code }))) {
    throw ApiError.badRequest("That code didn't match.", { code: 'Invalid code' });
  }
  const { codes, hashes } = generateRecoveryCodes();
  user.twoFactor.recoveryCodes = hashes;
  await user.save();
  res.json({ recoveryCodes: codes });
}
