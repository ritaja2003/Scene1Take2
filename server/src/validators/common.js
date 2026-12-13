import { z } from 'zod';

export const trimmed = (max, min = 0) => z.string().trim().min(min).max(max);
export const optionalText = (max) => z.string().trim().max(max).optional().default('');

export const httpUrl = z
  .string()
  .trim()
  .max(2048)
  .refine((v) => {
    try {
      const u = new URL(v);
      return u.protocol === 'http:' || u.protocol === 'https:';
    } catch {
      return false;
    }
  }, 'Enter a valid URL starting with http:// or https://');

export const optionalUrl = z.union([z.literal(''), httpUrl]).optional().default('');

export const emailField = z
  .string()
  .trim()
  .toLowerCase()
  .max(254)
  .regex(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, 'Enter a valid email address');

export const objectId = z.string().regex(/^[a-f0-9]{24}$/i, 'Invalid id');

export const stringList = (max = 30, itemMax = 60) =>
  z
    .array(z.string().trim().min(1).max(itemMax))
    .max(max)
    .transform((list) => [...new Set(list)]);

export const mediaAsset = z.object({
  url: httpUrl.or(z.string().regex(/^\/uploads\/[\w.-]+$/, 'Invalid media URL')),
  publicId: z.string().max(300).optional().default(''),
  kind: z.enum(['image', 'video', 'document', 'embed']),
  provider: z.enum(['cloudinary', 'local', 'youtube', 'vimeo', 'link']).optional().default('link'),
  name: z.string().trim().max(200).optional().default(''),
  thumbnail: z.string().max(2048).optional().default(''),
});

export const imageRef = z.object({
  url: z.union([z.literal(''), httpUrl, z.string().regex(/^\/uploads\/[\w.-]+$/)]),
  publicId: z.string().max(300).optional().default(''),
});
