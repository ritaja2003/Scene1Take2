import { useCallback, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { AuthLayout } from '../components/auth/AuthLayout';
import { TwoFactorSetup } from '../components/auth/TwoFactorSetup';
import { RecoveryCodes } from '../components/auth/RecoveryCodes';
import { Input } from '../components/ui/Field';
import { PasswordInput } from '../components/ui/PasswordInput';
import { OtpInput } from '../components/ui/OtpInput';
import { Button } from '../components/ui/Button';
import { FormAlert } from '../components/ui/FormAlert';
import { useForm } from '../hooks/useForm';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { api, ApiError } from '../lib/api';
import { isEmail } from '../lib/validation';
import { homeFor, useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import type { User } from '../lib/types';

type Step = 'credentials' | 'verify' | 'setup' | 'recovery';

export default function Login() {
  useDocumentTitle('Sign in');
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const { setUser } = useAuth();
  const [step, setStep] = useState<Step>('credentials');
  const [stepToken, setStepToken] = useState('');
  const [mode, setMode] = useState<'code' | 'recovery'>('code');
  const [code, setCode] = useState('');
  const [recoveryCode, setRecoveryCode] = useState('');
  const [newCodes, setNewCodes] = useState<string[]>([]);
  const [pendingUser, setPendingUser] = useState<User | null>(null);
  const form = useForm({ email: '', password: '', remember: true });
  const { values, set, errors, setErrors } = form;
  const from = (location.state as { from?: string } | null)?.from;

  const enter = (user: User) => {
    setUser(user);
    navigate(user.onboardingComplete && from ? from : homeFor(user), { replace: true });
  };

  const submitCredentials = (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!isEmail(values.email)) errs.email = 'Enter a valid email address';
    if (!values.password) errs.password = 'Enter your password';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    void form.run(async () => {
      const res = await api.post<{ next: '2fa-verify' | '2fa-setup'; stepToken: string }>('/auth/login', values);
      setStepToken(res.stepToken);
      setStep(res.next === '2fa-setup' ? 'setup' : 'verify');
    });
  };

  const submitVerify = (value?: string) => {
    const payload = mode === 'code' ? { code: value ?? code } : { recoveryCode };
    if (mode === 'code' && !/^\d{6}$/.test(payload.code ?? '')) {
      form.setFormError('Enter the 6-digit code from your authenticator app.');
      return;
    }
    if (mode === 'recovery' && recoveryCode.replace(/[^a-z0-9]/gi, '').length < 10) {
      form.setFormError('Enter one of your recovery codes, e.g. ABCDE-FGHJK.');
      return;
    }
    void form.run(async () => {
      try {
        const res = await api.post<{ user: User; recoveryCodesRemaining: number }>('/auth/login/verify', { stepToken, remember: values.remember, ...payload });
        if (mode === 'recovery') toast(`Signed in with a recovery code. ${res.recoveryCodesRemaining} remaining.`, 'info');
        enter(res.user);
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          setStep('credentials');
          throw new ApiError(401, 'That took a little too long. Please sign in again.');
        }
        setCode('');
        throw new ApiError(400, err instanceof ApiError ? err.message : 'Verification failed');
      }
    });
  };

  const onSetupExpired = useCallback(() => {
    setStep('credentials');
    form.setFormError('Your session expired. Please sign in again.');
  }, [form]);

  return (
    <AuthLayout quote={{ text: 'Welcome back. The light is still on.', by: 'Scene1Take2' }}>
      <AnimatePresence mode="wait">
        <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.4 }}>
          {step === 'credentials' && (
            <>
              <p className="eyebrow">Welcome back</p>
              <h1 className="mt-3 text-4xl text-bone-50 sm:text-5xl">Sign in</h1>
              <p className="mt-3 text-sm text-bone-400">
                New to Scene1Take2?{' '}
                <Link to="/signup" className="text-gold-300 hover:text-gold-200">
                  Create an account
                </Link>
              </p>
              <form onSubmit={submitCredentials} className="mt-8 space-y-5" noValidate>
                <FormAlert message={form.formError} />
                <Input label="Email address" type="email" autoComplete="email" value={values.email} onChange={(e) => set('email', e.target.value)} error={errors.email} placeholder="you@studio.com" />
                <PasswordInput label="Password" autoComplete="current-password" value={values.password} onChange={(e) => set('password', e.target.value)} error={errors.password} />
                <div className="flex items-center justify-between">
                  <label className="flex cursor-pointer items-center gap-2.5 text-sm text-bone-300">
                    <input type="checkbox" checked={values.remember} onChange={(e) => set('remember', e.target.checked)} className="size-4 accent-[var(--color-gold-400)]" />
                    Remember me
                  </label>
                  <Link to="/forgot-password" className="text-sm text-bone-400 hover:text-gold-200">
                    Forgot password?
                  </Link>
                </div>
                <Button type="submit" block size="lg" loading={form.submitting}>
                  Sign in
                </Button>
              </form>
            </>
          )}

          {step === 'verify' && (
            <>
              <button onClick={() => setStep('credentials')} className="mb-8 inline-flex items-center gap-2 text-sm text-bone-400 hover:text-bone-100">
                <ArrowLeft className="size-4" /> Back
              </button>
              <p className="eyebrow">Two-factor authentication</p>
              <h1 className="mt-3 text-4xl text-bone-50 sm:text-5xl">{mode === 'code' ? 'Enter your code' : 'Use a recovery code'}</h1>
              <p className="mt-3 text-sm leading-relaxed text-bone-400">
                {mode === 'code' ? 'Open Google Authenticator and enter the 6-digit code for Scene1Take2.' : 'Enter one of the one-time recovery codes you saved when you set up two-factor authentication.'}
              </p>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  submitVerify();
                }}
                className="mt-8 space-y-5"
                noValidate
              >
                <FormAlert message={form.formError} />
                {mode === 'code' ? (
                  <OtpInput value={code} onChange={(v) => { setCode(v); form.setFormError(''); }} onComplete={submitVerify} disabled={form.submitting} autoFocus error={Boolean(form.formError)} />
                ) : (
                  <Input label="Recovery code" value={recoveryCode} onChange={(e) => setRecoveryCode(e.target.value.toUpperCase())} placeholder="ABCDE-FGHJK" autoComplete="one-time-code" className="font-mono" autoFocus />
                )}
                <Button type="submit" block size="lg" loading={form.submitting}>
                  Verify & sign in
                </Button>
                <button
                  type="button"
                  onClick={() => {
                    setMode(mode === 'code' ? 'recovery' : 'code');
                    form.setFormError('');
                  }}
                  className="block w-full text-center text-sm text-bone-400 hover:text-gold-200"
                >
                  {mode === 'code' ? 'Lost your phone? Use a recovery code' : 'Use my authenticator app instead'}
                </button>
              </form>
            </>
          )}

          {step === 'setup' && (
            <>
              <FormAlert message="Finish setting up two-factor authentication to continue." />
              <div className="mt-6">
                <TwoFactorSetup
                  stepToken={stepToken}
                  onExpired={onSetupExpired}
                  onComplete={(user, codes) => {
                    setPendingUser(user);
                    setNewCodes(codes);
                    setStep('recovery');
                  }}
                />
              </div>
            </>
          )}

          {step === 'recovery' && (
            <>
              <p className="eyebrow">Two-factor is on</p>
              <h1 className="mt-3 text-4xl text-bone-50 sm:text-5xl">Save your recovery codes</h1>
              <div className="mt-8">
                <RecoveryCodes codes={newCodes} onContinue={() => pendingUser && enter(pendingUser)} />
              </div>
            </>
          )}
        </motion.div>
      </AnimatePresence>
    </AuthLayout>
  );
}
