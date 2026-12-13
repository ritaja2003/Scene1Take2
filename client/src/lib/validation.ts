export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const isEmail = (v: string) => EMAIL_RE.test(v.trim());

export const isHttpUrl = (v: string) => {
  try {
    const u = new URL(v);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
};

export interface PasswordCheck {
  id: string;
  label: string;
  ok: boolean;
  required: boolean;
}

/** Mirrors the server's password policy (required checks) plus advisory ones for strength. */
export function passwordChecks(pw: string): PasswordCheck[] {
  return [
    { id: 'len', label: 'At least 8 characters', ok: pw.length >= 8, required: true },
    { id: 'lower', label: 'A lowercase letter', ok: /[a-z]/.test(pw), required: true },
    { id: 'upper', label: 'An uppercase letter', ok: /[A-Z]/.test(pw), required: true },
    { id: 'num', label: 'A number', ok: /\d/.test(pw), required: true },
    { id: 'sym', label: 'A symbol (recommended)', ok: /[^A-Za-z0-9]/.test(pw), required: false },
  ];
}

export function passwordStrength(pw: string): { score: 0 | 1 | 2 | 3 | 4; label: string } {
  if (!pw) return { score: 0, label: '' };
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  if (/^(.)\1+$/.test(pw) || /password|123456|qwerty|scene1take/i.test(pw)) score = Math.min(score, 1);
  const capped = Math.min(4, Math.max(1, score - 1)) as 1 | 2 | 3 | 4;
  return { score: capped, label: ['', 'Weak', 'Fair', 'Strong', 'Excellent'][capped] };
}

export const isPasswordValid = (pw: string) => passwordChecks(pw).every((c) => !c.required || c.ok);
