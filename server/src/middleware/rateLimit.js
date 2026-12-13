import { rateLimit } from 'express-rate-limit';
import { env } from '../config/env.js';

const make = (windowMs, limit, message) =>
  rateLimit({
    windowMs,
    limit: env.isTest ? 10_000 : limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { error: { message } },
  });

export const authLimiter = make(15 * 60 * 1000, 30, 'Too many attempts. Please wait a few minutes and try again.');
export const otpLimiter = make(5 * 60 * 1000, 15, 'Too many verification attempts. Please wait a few minutes.');
export const apiLimiter = make(60 * 1000, 300, 'Too many requests. Slow down a little.');
export const uploadLimiter = make(60 * 60 * 1000, 120, 'Upload limit reached. Please try again later.');
