import { z } from 'zod';
import { AVAILABILITY, PORTFOLIO_CATEGORIES, PROFESSIONS, SEEKING_OPTIONS } from '../constants/professions.js';
import { emailField, httpUrl, imageRef, mediaAsset, optionalText, optionalUrl, stringList } from './common.js';

const age = z.coerce.number().int('Age must be a whole number').min(13, 'You must be at least 13').max(120);

export const onboardingSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  age,
  profession: z.enum(PROFESSIONS, { message: 'Choose your profession' }),
  location: z.string().trim().min(2, 'Tell us where you are based').max(120),
  bio: z.string().trim().min(20, 'Write at least 20 characters').max(1500),
  avatar: imageRef.optional(),
});

export const updateBasicsSchema = z
  .object({
    name: z.string().trim().min(2).max(80),
    age,
    profession: z.enum(PROFESSIONS),
    location: z.string().trim().max(120),
    headline: z.string().trim().max(140),
    bio: z.string().trim().max(1500),
    avatar: imageRef,
    coverImage: imageRef,
    contact: z.object({
      email: z.union([z.literal(''), emailField]).optional().default(''),
      phone: z
        .string()
        .trim()
        .max(40)
        .regex(/^[+\d\s().-]*$/, 'Enter a valid phone number')
        .optional()
        .default(''),
      website: optionalUrl,
    }),
    socials: z.object({
      instagram: optionalUrl,
      imdb: optionalUrl,
      youtube: optionalUrl,
      vimeo: optionalUrl,
      linkedin: optionalUrl,
    }),
  })
  .partial();

const yearsExperience = z.coerce.number().int().min(0).max(80).optional();

/** Which professional fields each profession may edit. */
const profileFieldsByProfession = {
  actor: z.object({
    skills: stringList(40),
    languages: stringList(),
    playingAge: z
      .object({ min: z.coerce.number().int().min(1).max(120).optional(), max: z.coerce.number().int().min(1).max(120).optional() })
      .refine((v) => !v.min || !v.max || v.min <= v.max, { message: 'Minimum must be less than maximum', path: ['max'] }),
    heightCm: z.coerce.number().int().min(50).max(250).optional(),
    representation: z.object({
      agency: optionalText(120),
      agentName: optionalText(120),
      email: z.union([z.literal(''), emailField]).optional().default(''),
      phone: optionalText(40),
    }),
  }),
  director: z.object({
    yearsExperience,
    genres: stringList(),
    specializations: stringList(),
    languages: stringList(),
  }),
  producer: z.object({
    yearsExperience,
    genres: stringList(),
    productionCompany: optionalText(120),
    languages: stringList(),
  }),
  writer: z.object({
    yearsExperience,
    genres: stringList(),
    languages: stringList(),
    specializations: stringList(),
  }),
};

export const professionalSchemaFor = (profession) => profileFieldsByProfession[profession].partial().strict();

export const showreelSchema = z.object({
  title: z.string().trim().min(1).max(120).optional().default('Showreel'),
  url: httpUrl.or(z.string().regex(/^\/uploads\/[\w.-]+$/, 'Invalid video URL')),
  provider: z.enum(['cloudinary', 'local', 'youtube', 'vimeo', 'link']).optional(),
  publicId: z.string().max(300).optional().default(''),
  thumbnail: z.string().max(2048).optional().default(''),
});

const year = z.coerce.number().int().min(1900).max(new Date().getFullYear() + 10);

export const portfolioSchemaFor = (profession) =>
  z.object({
    title: z.string().trim().min(1, 'Give your project a title').max(120),
    description: optionalText(3000),
    category: z.enum(PORTFOLIO_CATEGORIES[profession], { message: 'Choose a category' }),
    role: optionalText(120),
    year: year.optional(),
    status: z.enum(['released', 'in-production', 'in-development', 'available']).optional().default('released'),
    media: z.array(mediaAsset).max(12, 'Maximum 12 media items').optional().default([]),
    externalLinks: z
      .array(z.object({ label: optionalText(80), url: httpUrl }))
      .max(6)
      .optional()
      .default([]),
    featured: z.boolean().optional().default(false),
  });

const dateish = z
  .union([z.literal(''), z.null(), z.string().regex(/^\d{4}-\d{2}(-\d{2})?$/, 'Use YYYY-MM')])
  .optional()
  .transform((v) => (v ? new Date(v.length === 7 ? `${v}-01` : v) : undefined));

export const experienceSchema = z
  .object({
    project: z.string().trim().min(1, 'Project name is required').max(120),
    organization: optionalText(120),
    director: optionalText(120),
    role: z.string().trim().min(1, 'Role is required').max(120),
    description: optionalText(2000),
    startDate: dateish,
    endDate: dateish,
    current: z.boolean().optional().default(false),
  })
  .refine((d) => !d.startDate || !d.endDate || d.endDate >= d.startDate, {
    path: ['endDate'],
    message: 'End date must be after start date',
  });

export const seekingSchemaFor = (profession) =>
  z.object({
    categories: z.array(z.enum(SEEKING_OPTIONS[profession])).max(20).transform((l) => [...new Set(l)]),
    description: optionalText(1000),
    availability: z.enum(AVAILABILITY),
  });

export const talentQuerySchema = z.object({
  profession: z.enum(PROFESSIONS).optional(),
  q: z.string().trim().max(80).optional(),
  page: z.coerce.number().int().min(1).max(500).optional().default(1),
  limit: z.coerce.number().int().min(1).max(48).optional().default(12),
});
