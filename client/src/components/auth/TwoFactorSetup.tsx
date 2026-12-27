import { useEffect, useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import { Copy, Check, Smartphone, ShieldCheck } from 'lucide-react';
import { api, ApiError } from '../../lib/api';
import type { User } from '../../lib/types';
import { Button } from '../ui/Button';
import { OtpInput } from '../ui/OtpInput';
import { Spinner } from '../ui/Spinner';

interface Props {
  stepToken: string;
  onComplete: (user: User, recoveryCodes: string[]) => void;
  onExpired: () => void;
}

export function TwoFactorSetup({ stepToken, onComplete, onExpired }: Props) {
  const [enrolment, setEnrolment] = useState<{ qrCode: string; manualKey: string } | null>(null);
  const [loadError, setLoadError] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let alive = true;
    api
      .post<{ qrCode: string; manualKey: string }>('/auth/2fa/setup', { stepToken })
      .then((res) => alive && setEnrolment(res))
      .catch((err: ApiError) => {
        if (!alive) return;
        if (err.status === 401) onExpired();
        else setLoadError(err.message);
      });
    return () => {
      alive = false;
    };
  }, [stepToken, onExpired]);

  const verify = async (value = code) => {
    if (!/^\d{6}$/.test(value)) {
      setError('Enter the 6-digit code shown in your authenticator app.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const res = await api.post<{ user: User; recoveryCodes: string[] }>('/auth/2fa/verify', { stepToken, code: value });
      onComplete(res.user, res.recoveryCodes);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) return onExpired();
      setError(err instanceof ApiError ? err.message : 'Verification failed');
      setCode('');
    } finally {
      setSubmitting(false);
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    void verify();
  };

  const copyKey = async () => {
    if (!enrolment) return;
    await navigator.clipboard.writeText(enrolment.manualKey.replace(/\s/g, ''));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div>
      <p className="eyebrow">Secure your account</p>
      <h1 className="mt-3 text-4xl text-bone-50 sm:text-5xl">Link Google Authenticator</h1>
      <p className="mt-3 text-sm leading-relaxed text-bone-400">
        Scene1Take2 protects every account with two-factor authentication. Scan the code with Google Authenticator (or any TOTP app such as Authy or 1Password), then enter the 6-digit code it shows.
      </p>

      <div className="mt-8 flex flex-col items-center gap-6 rounded-2xl border border-white/[0.07] bg-ink-850/80 p-6 sm:flex-row sm:items-start">
        <div className="flex size-44 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-bone-100 p-2">
          {enrolment ? (
            <motion.img initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} src={enrolment.qrCode} alt="QR code to scan with your authenticator app" className="size-full" />
          ) : loadError ? (
            <p className="p-3 text-center text-xs text-ember-500">{loadError}</p>
          ) : (
            <Spinner className="size-6 text-ink-700" />
          )}
        </div>
        <ol className="space-y-3 text-sm text-bone-300">
          <li className="flex gap-3"><Smartphone className="mt-0.5 size-4 shrink-0 text-gold-400" /><span>Open your authenticator app and tap <span className="text-bone-100">+</span>.</span></li>
          <li className="flex gap-3"><ShieldCheck className="mt-0.5 size-4 shrink-0 text-gold-400" /><span>Choose <span className="text-bone-100">Scan a QR code</span> and point it at the code.</span></li>
          {enrolment && (
            <li className="pt-1">
              <p className="text-xs text-bone-500">Can’t scan? Enter this setup key:</p>
              <button type="button" onClick={copyKey} className="mt-1.5 inline-flex items-center gap-2 rounded-lg border border-white/10 bg-ink-900 px-3 py-2 font-mono text-[0.78rem] tracking-wider text-gold-200 transition hover:border-gold-400/50">
                {enrolment.manualKey}
                {copied ? <Check className="size-3.5 text-sage-400" /> : <Copy className="size-3.5 text-bone-500" />}
              </button>
            </li>
          )}
        </ol>
      </div>

      <form onSubmit={onSubmit} className="mt-8 space-y-5" noValidate>
        <label className="block text-[0.8rem] font-medium text-bone-300">Verification code</label>
        <OtpInput value={code} onChange={(v) => { setCode(v); setError(''); }} onComplete={(v) => void verify(v)} error={Boolean(error)} disabled={!enrolment || submitting} autoFocus />
        {error && <p className="text-[0.8rem] text-ember-300" role="alert">{error}</p>}
        <Button type="submit" block size="lg" loading={submitting} disabled={!enrolment}>
          Verify & activate
        </Button>
      </form>
    </div>
  );
}
