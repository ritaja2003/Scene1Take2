import { useCallback, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { AnimatePresence, motion } from 'framer-motion';
import { AuthLayout, StepIndicator } from '../components/auth/AuthLayout';
import { TwoFactorSetup } from '../components/auth/TwoFactorSetup';
import { RecoveryCodes } from '../components/auth/RecoveryCodes';
import { Input } from '../components/ui/Field';
import { PasswordInput } from '../components/ui/PasswordInput';
import { PasswordStrength } from '../components/ui/PasswordStrength';
import { Button } from '../components/ui/Button';
import { FormAlert } from '../components/ui/FormAlert';
import { useForm } from '../hooks/useForm';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { api } from '../lib/api';
import { isEmail, isPasswordValid } from '../lib/validation';
import { useAuth } from '../context/AuthContext';
import type { User } from '../lib/types';

type Step = 'details' | 'authenticator' | 'recovery';
const STEPS: Step[] = ['details', 'authenticator', 'recovery'];

export default function Signup() {
  useDocumentTitle('Join');
  const navigate = useNavigate();
  const { setUser } = useAuth();
  const [step, setStep] = useState<Step>('details');
  const [stepToken, setStepToken] = useState('');
  const [codes, setCodes] = useState<string[]>([]);
  const [pendingUser, setPendingUser] = useState<User | null>(null);
  const form = useForm({ name: '', email: '', password: '', confirmPassword: '' });
  const { values, set, errors, setErrors } = form;

  const validate = () => {
    const e: Record<string, string> = {};
    if (values.name.trim().length < 2) e.name = 'Enter your full name';
    if (!isEmail(values.email)) e.email = 'Enter a valid email address';
    if (!isPasswordValid(values.password)) e.password = 'Your password doesn’t meet the requirements yet';
    if (!values.confirmPassword) e.confirmPassword = 'Confirm your password';
    else if (values.password !== values.confirmPassword) e.confirmPassword = 'Passwords do not match';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    void form.run(async () => {
      const res = await api.post<{ stepToken: string }>('/auth/register', values);
      setStepToken(res.stepToken);
      setStep('authenticator');
    });
  };

  const onExpired = useCallback(() => {
    form.setFormError('Your setup session expired. Sign in to finish setting up two-factor authentication.');
    setStep('details');
  }, [form]);

  const finish = () => {
    if (pendingUser) setUser(pendingUser);
    navigate('/onboarding', { replace: true });
  };

  return (
    <AuthLayout quote={{ text: 'The first take is where every great story begins.', by: 'Scene1Take2' }}>
      <StepIndicator steps={['Account', 'Authenticator', 'Recovery']} current={STEPS.indexOf(step)} />
      <AnimatePresence mode="wait">
        <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.4 }}>
          {step === 'details' && (
            <>
              <p className="eyebrow">Join Scene1Take2</p>
              <h1 className="mt-3 text-4xl text-bone-50 sm:text-5xl">Create your account</h1>
              <p className="mt-3 text-sm text-bone-400">
                Already have one?{' '}
                <Link to="/login" className="text-gold-300 hover:text-gold-200">
                  Sign in
                </Link>
              </p>
              <form onSubmit={submit} className="mt-8 space-y-5" noValidate>
                <FormAlert message={form.formError} />
                <Input label="Full name" autoComplete="name" value={values.name} onChange={(e) => set('name', e.target.value)} error={errors.name} placeholder="e.g. Amara Okonkwo" maxLength={80} />
                <Input
                  label="Email address"
                  type="email"
                  autoComplete="email"
                  value={values.email}
                  onChange={(e) => set('email', e.target.value)}
                  onBlur={() => values.email && !isEmail(values.email) && setErrors((x) => ({ ...x, email: 'Enter a valid email address' }))}
                  error={errors.email}
                  placeholder="you@studio.com"
                />
                <PasswordInput label="Password" autoComplete="new-password" value={values.password} onChange={(e) => set('password', e.target.value)} error={errors.password} />
                {values.password && <PasswordStrength password={values.password} />}
                <PasswordInput label="Confirm password" autoComplete="new-password" value={values.confirmPassword} onChange={(e) => set('confirmPassword', e.target.value)} error={errors.confirmPassword} />
                <Button type="submit" block size="lg" loading={form.submitting}>
                  Continue
                </Button>
                <p className="text-center text-xs leading-relaxed text-bone-500">
                  By continuing you agree to our{' '}
                  <Link to="/terms" className="underline decoration-white/20 underline-offset-2 hover:text-bone-300">Terms</Link> and{' '}
                  <Link to="/privacy" className="underline decoration-white/20 underline-offset-2 hover:text-bone-300">Privacy Policy</Link>.
                </p>
              </form>
            </>
          )}
          {step === 'authenticator' && (
            <TwoFactorSetup
              stepToken={stepToken}
              onExpired={onExpired}
              onComplete={(user, recovery) => {
                setPendingUser(user);
                setCodes(recovery);
                setStep('recovery');
              }}
            />
          )}
          {step === 'recovery' && (
            <>
              <p className="eyebrow">Two-factor is on</p>
              <h1 className="mt-3 text-4xl text-bone-50 sm:text-5xl">Save your recovery codes</h1>
              <div className="mt-8">
                <RecoveryCodes codes={codes} onContinue={finish} continueLabel="Continue to your profile" />
              </div>
            </>
          )}
        </motion.div>
      </AnimatePresence>
    </AuthLayout>
  );
}
