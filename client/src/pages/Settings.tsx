import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { ShieldCheck, KeyRound, LogOut, Lock } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useForm } from '../hooks/useForm';
import { Button } from '../components/ui/Button';
import { PasswordInput } from '../components/ui/PasswordInput';
import { PasswordStrength } from '../components/ui/PasswordStrength';
import { OtpInput } from '../components/ui/OtpInput';
import { Modal } from '../components/ui/Modal';
import { FormAlert } from '../components/ui/FormAlert';
import { RecoveryCodes } from '../components/auth/RecoveryCodes';
import { isPasswordValid } from '../lib/validation';

function Card({ icon, title, description, children }: { icon: React.ReactNode; title: string; description: string; children: React.ReactNode }) {
  return (
    <section className="surface p-6 sm:p-8">
      <div className="flex items-start gap-4">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-full border border-gold-400/25 bg-gold-400/5 text-gold-300">{icon}</div>
        <div className="flex-1">
          <h2 className="text-2xl text-bone-50">{title}</h2>
          <p className="mt-1 text-sm text-bone-400">{description}</p>
          <div className="mt-6">{children}</div>
        </div>
      </div>
    </section>
  );
}

export default function Settings() {
  useDocumentTitle('Account & security');
  const { user, setUser } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [status, setStatus] = useState<{ enabled: boolean; enabledAt?: string; recoveryCodesRemaining: number } | null>(null);
  const [regenOpen, setRegenOpen] = useState(false);
  const [code, setCode] = useState('');
  const [newCodes, setNewCodes] = useState<string[] | null>(null);
  const [regenError, setRegenError] = useState('');
  const [regenBusy, setRegenBusy] = useState(false);
  const pw = useForm({ currentPassword: '', password: '', confirmPassword: '' });

  const loadStatus = () => api.get<typeof status>('/auth/2fa/status').then(setStatus);
  useEffect(() => {
    void loadStatus();
  }, []);

  const regenerate = async (value = code) => {
    if (!/^\d{6}$/.test(value)) return setRegenError('Enter the 6-digit code from your authenticator app.');
    setRegenBusy(true);
    setRegenError('');
    try {
      const res = await api.post<{ recoveryCodes: string[] }>('/auth/2fa/recovery-codes', { code: value });
      setNewCodes(res.recoveryCodes);
      void loadStatus();
    } catch (err) {
      setRegenError((err as Error).message);
      setCode('');
    } finally {
      setRegenBusy(false);
    }
  };

  const changePassword = (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!pw.values.currentPassword) errs.currentPassword = 'Enter your current password';
    if (!isPasswordValid(pw.values.password)) errs.password = 'Your new password doesn’t meet the requirements yet';
    if (pw.values.password !== pw.values.confirmPassword) errs.confirmPassword = 'Passwords do not match';
    pw.setErrors(errs);
    if (Object.keys(errs).length) return;
    void pw.run(async () => {
      await api.post('/auth/password/change', pw.values);
      pw.setValues({ currentPassword: '', password: '', confirmPassword: '' });
      toast('Password updated. Other sessions have been signed out.');
    });
  };

  const logoutAll = async () => {
    await api.post('/auth/logout-all');
    setUser(null);
    navigate('/login');
  };

  return (
    <div className="container-cinema max-w-3xl! space-y-6 pb-24 pt-28">
      <div className="mb-10">
        <p className="eyebrow">Settings</p>
        <h1 className="mt-2 text-5xl text-bone-50">Account & security</h1>
        <p className="mt-2 text-bone-400">Signed in as <span className="text-bone-200">{user?.email}</span></p>
      </div>

      <Card icon={<ShieldCheck className="size-5" />} title="Two-factor authentication" description="Your account is protected with a Google Authenticator–compatible app.">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/[0.06] bg-ink-900/60 px-5 py-4">
          <div>
            <p className="flex items-center gap-2 text-sm text-bone-100"><span className="size-2 rounded-full bg-sage-400" /> Enabled</p>
            {status?.enabledAt && <p className="mt-1 text-xs text-bone-500">Since {new Date(status.enabledAt).toLocaleDateString()}</p>}
          </div>
          <div className="text-right">
            <p className="font-display text-3xl text-bone-50">{status?.recoveryCodesRemaining ?? '—'}</p>
            <p className="text-xs text-bone-500">recovery codes left</p>
          </div>
        </div>
        {status && status.recoveryCodesRemaining <= 3 && <p className="mt-3 text-sm text-gold-300">You’re running low on recovery codes — generate a fresh set.</p>}
        <Button variant="secondary" className="mt-5" icon={<KeyRound className="size-4" />} onClick={() => { setRegenOpen(true); setNewCodes(null); setCode(''); setRegenError(''); }}>
          Generate new recovery codes
        </Button>
      </Card>

      <Card icon={<Lock className="size-5" />} title="Change password" description="Changing your password signs you out everywhere else.">
        <form onSubmit={changePassword} className="space-y-5" noValidate>
          <FormAlert message={pw.formError} />
          <PasswordInput label="Current password" autoComplete="current-password" value={pw.values.currentPassword} onChange={(e) => pw.set('currentPassword', e.target.value)} error={pw.errors.currentPassword} />
          <PasswordInput label="New password" autoComplete="new-password" value={pw.values.password} onChange={(e) => pw.set('password', e.target.value)} error={pw.errors.password} />
          {pw.values.password && <PasswordStrength password={pw.values.password} />}
          <PasswordInput label="Confirm new password" autoComplete="new-password" value={pw.values.confirmPassword} onChange={(e) => pw.set('confirmPassword', e.target.value)} error={pw.errors.confirmPassword} />
          <Button type="submit" loading={pw.submitting}>Update password</Button>
        </form>
      </Card>

      <Card icon={<LogOut className="size-5" />} title="Sessions" description="Signed in on a shared or lost device? Sign out of every session at once.">
        <Button variant="danger" onClick={logoutAll}>Sign out of all devices</Button>
      </Card>

      <Modal open={regenOpen} onClose={() => setRegenOpen(false)} title={newCodes ? 'Your new recovery codes' : 'Confirm it’s you'} size="md">
        {newCodes ? (
          <RecoveryCodes codes={newCodes} onContinue={() => setRegenOpen(false)} continueLabel="Done" />
        ) : (
          <div className="space-y-5">
            <p className="text-sm text-bone-400">Enter a code from your authenticator app. Your old recovery codes will stop working.</p>
            <OtpInput value={code} onChange={(v) => { setCode(v); setRegenError(''); }} onComplete={regenerate} error={Boolean(regenError)} autoFocus />
            {regenError && <p className="text-sm text-ember-300">{regenError}</p>}
            <Button block onClick={() => regenerate()} loading={regenBusy}>Generate codes</Button>
          </div>
        )}
      </Modal>
    </div>
  );
}
