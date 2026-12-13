import crypto from 'node:crypto';
import { generateSecret, generateURI, verify } from 'otplib';
import QRCode from 'qrcode';
import { env } from '../config/env.js';
import { encrypt, decrypt, sha256 } from './crypto.service.js';

const RECOVERY_CODE_COUNT = 10;

export function createTotpSecret() {
  return generateSecret(); // base32, 20 bytes — Google Authenticator compatible
}

export async function buildEnrollment(secret, accountLabel) {
  const otpauthUrl = generateURI({ issuer: env.totpIssuer, label: accountLabel, secret });
  const qrCode = await QRCode.toDataURL(otpauthUrl, {
    margin: 1,
    width: 280,
    color: { dark: '#0b0b0c', light: '#f5efe4' },
  });
  return { otpauthUrl, qrCode };
}

/**
 * Verifies a 6-digit code against an encrypted secret.
 * Allows ±30s of clock drift and rejects re-use of a time step already consumed (replay protection).
 * Returns the matched time step on success, or null.
 */
export async function verifyTotp(encryptedSecret, token, lastUsedStep = -1) {
  if (!/^\d{6}$/.test(token)) return null;
  let secret;
  try {
    secret = decrypt(encryptedSecret);
  } catch {
    // Wrong TOTP_ENCRYPTION_KEY or corrupted data — never crash, just reject.
    console.error('[totp] could not decrypt a stored secret — has TOTP_ENCRYPTION_KEY changed?');
    return null;
  }
  const result = await verify({ secret, token, epochTolerance: 30 });
  if (!result.valid) return null;
  if (typeof result.timeStep === 'number' && result.timeStep <= lastUsedStep) return null;
  return result.timeStep ?? 0;
}

export const encryptSecret = (secret) => encrypt(secret);

/** Generates human-friendly recovery codes (XXXXX-XXXXX) and their hashes for storage. */
export function generateRecoveryCodes() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no ambiguous 0/O/1/I
  const codes = Array.from({ length: RECOVERY_CODE_COUNT }, () => {
    const bytes = crypto.randomBytes(10);
    const chars = [...bytes].map((b) => alphabet[b % alphabet.length]).join('');
    return `${chars.slice(0, 5)}-${chars.slice(5)}`;
  });
  return { codes, hashes: codes.map(hashRecoveryCode) };
}

export const normalizeRecoveryCode = (code) => code.toUpperCase().replace(/[^A-Z0-9]/g, '');
export const hashRecoveryCode = (code) => sha256(normalizeRecoveryCode(code));
