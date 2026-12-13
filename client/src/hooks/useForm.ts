import { useCallback, useState } from 'react';
import { ApiError } from '../lib/api';

/** Minimal form state + server error mapping helper. */
export function useForm<T extends Record<string, unknown>>(initial: T) {
  const [values, setValues] = useState<T>(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const set = useCallback(<K extends keyof T>(key: K, value: T[K]) => {
    setValues((v) => ({ ...v, [key]: value }));
    setErrors((e) => {
      if (!e[key as string]) return e;
      const { [key as string]: _drop, ...rest } = e;
      return rest;
    });
  }, []);

  const handleError = useCallback((err: unknown) => {
    if (err instanceof ApiError) {
      setErrors(err.fields ?? {});
      setFormError(Object.keys(err.fields ?? {}).length ? '' : err.message);
    } else {
      setFormError('Something went wrong. Please try again.');
    }
  }, []);

  const run = useCallback(
    async (fn: () => Promise<void>) => {
      setSubmitting(true);
      setFormError('');
      try {
        await fn();
      } catch (err) {
        handleError(err);
      } finally {
        setSubmitting(false);
      }
    },
    [handleError],
  );

  return { values, setValues, set, errors, setErrors, formError, setFormError, submitting, run };
}
