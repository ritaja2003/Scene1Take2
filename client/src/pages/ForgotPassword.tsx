import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { CheckCircle2 } from 'lucide-react';
import { AuthLayout } from '../components/auth/AuthLayout';
import { Input } from '../components/ui/Field';
import { PasswordInput } from '../components/ui/PasswordInput';
import { PasswordStrength } from '../components/ui/PasswordStrength';
import { OtpInput } from '../components/ui/OtpInput';
import { Button } from '../components/ui/Button';
import { FormAlert } from '../components/ui/FormAlert';
import { useForm } from '../hooks/useForm';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { api } from '../lib/api';
import { isEmail, isPasswordValid } from '../lib/validation';

/** Account recovery without email: prove possession of the authenticator (or a recovery code). */
export default function ForgotPassword() {
  useDocumentTitle('Reset password');
  const [mode, setMode] = useState<'code' | 'recovery'>('code');
  const [done, setDone] = useState(false);
  const form = useForm({ email: '', code: '', recoveryCode: '', password: '', confirmPassword: '' });
  const { values, set, errors, setErrors } = form;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!isEmail(values.email)) errs.email = 'Enter a valid email address';
    if (mode === 'code' && !/^\d{6}$/.test(values.code)) errs.code = 'Enter the 6-digit code';
    if (mode === 'recovery' && values.recoveryCode.replace(/[^a-z0-9]/gi, '').length < 10) errs.recoveryCode = 'Enter a recovery code';
    if (!isPasswordValid(values.password)) errs.password = 'Your new password doesn’t meet the requirements yet';
    if (values.password !== values.confirmPassword) errs.confirmPassword = 'Passwords do not match';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    void form.run(async () => {
      const { email, password, confirmPassword, code, recoveryCode } = values;
      await api.post('/auth/password/reset', { email, password, confirmPassword, ...(mode === 'code' ? { code } : { recoveryCode }) });
      setDone(true);
    });
  };

  return (
    <AuthLayout quote={{ text: 'Every great performance has a second take.', by: 'Scene1Take2' }}>
      {done ? (
        <div className="text-center">
          <CheckCircle2 className="mx-auto size-14 text-gold-300" strokeWidth={1.3} />
          <h1 className="mt-6 text-4xl text-bone-50">Password updated</h1>
          <p className="mt-3 text-sm text-bone-400">For your security, all other sessions have been signed out.</p>
          <Button to="/login" size="lg" className="mt-8">
            Sign in
          </Button>
        </div>
      ) : (
        <>
          <p className="eyebrow">Account recovery</p>
          <h1 className="mt-3 text-4xl text-bone-50 sm:text-5xl">Reset your password</h1>
          <p className="mt-3 text-sm leading-relaxed text-bone-400">Verify it’s you with your authenticator app — or a recovery code — and choose a new password.</p>
          <form onSubmit={submit} className="mt-8 space-y-5" noValidate>
            <FormAlert message={form.formError} />
            <Input label="Email address" type="email" autoComplete="email" value={values.email} onChange={(e) => set('email', e.target.value)} error={errors.email} placeholder="you@studio.com" />
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[0.8rem] font-medium text-bone-300">{mode === 'code' ? 'Authenticator code' : 'Recovery code'}</span>
                <button type="button" onClick={() => setMode(mode === 'code' ? 'recovery' : 'code')} className="text-xs text-bone-400 hover:text-gold-200">
                  {mode === 'code' ? 'Use a recovery code' : 'Use authenticator'}
                </button>
              </div>
              {mode === 'code' ? (
                <OtpInput value={values.code} onChange={(v) => set('code', v)} error={Boolean(errors.code)} />
              ) : (
                <Input value={values.recoveryCode} onChange={(e) => set('recoveryCode', e.target.value.toUpperCase())} placeholder="ABCDE-FGHJK" className="font-mono" error={errors.recoveryCode} aria-label="Recovery code" />
              )}
              {errors.code && <p className="text-[0.78rem] text-ember-300">{errors.code}</p>}
            </div>
            <PasswordInput label="New password" autoComplete="new-password" value={values.password} onChange={(e) => set('password', e.target.value)} error={errors.password} />
            {values.password && <PasswordStrength password={values.password} />}
            <PasswordInput label="Confirm new password" autoComplete="new-password" value={values.confirmPassword} onChange={(e) => set('confirmPassword', e.target.value)} error={errors.confirmPassword} />
            <Button type="submit" block size="lg" loading={form.submitting}>
              Reset password
            </Button>
            <p className="text-center text-sm text-bone-400">
              Remembered it?{' '}
              <Link to="/login" className="text-gold-300 hover:text-gold-200">
                Back to sign in
              </Link>
            </p>
          </form>
        </>
      )}
    </AuthLayout>
  );
}
