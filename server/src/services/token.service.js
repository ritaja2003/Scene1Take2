import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

/**
 * Token purposes:
 *  - access:    full session token (httpOnly cookie)
 *  - mfa:       issued after a correct password, only redeemable at /auth/login/verify (5 min)
 *  - 2fa-setup: issued after signup (or login with 2FA not yet enabled), only redeemable at /auth/2fa/* (15 min)
 */
const LIFETIMES = { mfa: '5m', '2fa-setup': '15m' };

export function signToken(userId, purpose = 'access', { tokenVersion = 0, expiresIn } = {}) {
  return jwt.sign({ sub: String(userId), purpose, tv: tokenVersion }, env.jwtSecret, {
    expiresIn: expiresIn || LIFETIMES[purpose] || env.jwtExpiresIn,
    issuer: 'scene1take2',
  });
}

export function verifyToken(token, expectedPurpose) {
  try {
    const payload = jwt.verify(token, env.jwtSecret, { issuer: 'scene1take2' });
    if (payload.purpose !== expectedPurpose) throw new Error('wrong purpose');
    return payload;
  } catch {
    throw ApiError.unauthorized(
      expectedPurpose === 'access' ? 'Your session has expired. Please sign in again.' : 'This verification step has expired. Please start again.',
    );
  }
}

export const ACCESS_COOKIE = 's1t_session';

export function setSessionCookie(res, token, remember) {
  res.cookie(ACCESS_COOKIE, token, {
    httpOnly: true,
    secure: env.isProd,
    sameSite: 'lax',
    path: '/',
    // "Remember me" → persistent 30-day cookie; otherwise a browser-session cookie.
    ...(remember ? { maxAge: 30 * 24 * 60 * 60 * 1000 } : {}),
  });
}

export function clearSessionCookie(res) {
  res.clearCookie(ACCESS_COOKIE, { httpOnly: true, secure: env.isProd, sameSite: 'lax', path: '/' });
}
