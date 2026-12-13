import { z } from 'zod';
import { emailField } from './common.js';

export const passwordField = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(128, 'Password must be at most 128 characters')
  .regex(/[a-z]/, 'Include at least one lowercase letter')
  .regex(/[A-Z]/, 'Include at least one uppercase letter')
  .regex(/\d/, 'Include at least one number');

const otpCode = z.string().trim().regex(/^\d{6}$/, 'Enter the 6-digit code from your authenticator app');

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
    email: emailField,
    password: passwordField,
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, { path: ['confirmPassword'], message: 'Passwords do not match' });

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, 'Enter your password').max(128),
  remember: z.boolean().optional().default(false),
});

export const verifySetupSchema = z.object({ stepToken: z.string(), code: otpCode });

export const verifyLoginSchema = z
  .object({
    stepToken: z.string(),
    code: otpCode.optional(),
    recoveryCode: z.string().trim().min(10).max(20).optional(),
    remember: z.boolean().optional().default(false),
  })
  .refine((d) => d.code || d.recoveryCode, { path: ['code'], message: 'Enter your 6-digit code or a recovery code' });

export const resetPasswordSchema = z
  .object({
    email: emailField,
    code: otpCode.optional(),
    recoveryCode: z.string().trim().min(10).max(20).optional(),
    password: passwordField,
    confirmPassword: z.string(),
  })
  .refine((d) => d.code || d.recoveryCode, { path: ['code'], message: 'Enter your 6-digit code or a recovery code' })
  .refine((d) => d.password === d.confirmPassword, { path: ['confirmPassword'], message: 'Passwords do not match' });

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Enter your current password'),
    password: passwordField,
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, { path: ['confirmPassword'], message: 'Passwords do not match' });

export const regenerateCodesSchema = z.object({ code: otpCode });
