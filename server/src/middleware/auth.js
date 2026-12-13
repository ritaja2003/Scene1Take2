import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { ACCESS_COOKIE, verifyToken } from '../services/token.service.js';

function extractToken(req) {
  const header = req.get('authorization');
  if (header?.startsWith('Bearer ')) return header.slice(7);
  return req.cookies?.[ACCESS_COOKIE];
}

/** Requires a full session (password + TOTP completed). Attaches req.user. */
export async function requireAuth(req, _res, next) {
  const token = extractToken(req);
  if (!token) throw ApiError.unauthorized();
  const payload = verifyToken(token, 'access');
  const user = await User.findById(payload.sub).select('+tokenVersion');
  if (!user || (user.tokenVersion || 0) !== payload.tv) throw ApiError.unauthorized('Your session has expired. Please sign in again.');
  req.user = user;
  next();
}

/** Requires a short-lived purpose token passed in the body/header (mfa or 2fa-setup step). */
export function requireStepToken(purpose) {
  return async (req, _res, next) => {
    const token = req.body?.stepToken || req.get('x-step-token');
    if (!token) throw ApiError.unauthorized('Missing verification token. Please start again.');
    const payload = verifyToken(token, purpose);
    const user = await User.findById(payload.sub).select('+tokenVersion');
    if (!user || (user.tokenVersion || 0) !== payload.tv) throw ApiError.unauthorized('This verification step has expired. Please start again.');
    req.user = user;
    next();
  };
}

/** Blocks profile-dependent endpoints until onboarding chose a profession. */
export function requireOnboarded(req, _res, next) {
  if (!req.user?.profession) throw ApiError.forbidden('Complete onboarding first.');
  next();
}

/** Attaches req.user when a valid session exists; never fails. */
export async function optionalAuth(req, _res, next) {
  const token = extractToken(req);
  if (token) {
    try {
      const payload = verifyToken(token, 'access');
      const user = await User.findById(payload.sub).select('+tokenVersion');
      if (user && (user.tokenVersion || 0) === payload.tv) req.user = user;
    } catch {
      /* anonymous */
    }
  }
  next();
}
