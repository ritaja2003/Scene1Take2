import * as C from '../constants/professions.js';
import { cloudinaryEnabled } from '../config/env.js';
import { UPLOAD_RULES } from '../middleware/upload.js';

export function getMeta(_req, res) {
  res.set('Cache-Control', 'public, max-age=300');
  res.json({
    professions: C.PROFESSIONS,
    portfolioCategories: C.PORTFOLIO_CATEGORIES,
    seekingOptions: C.SEEKING_OPTIONS,
    availability: C.AVAILABILITY,
    suggestions: {
      skills: C.ACTOR_SKILL_SUGGESTIONS,
      genres: C.GENRES,
      writingSpecializations: C.WRITING_SPECIALIZATIONS,
      directorSpecializations: C.DIRECTOR_SPECIALIZATIONS,
    },
    uploads: {
      storage: cloudinaryEnabled ? 'cloudinary' : 'local',
      limits: Object.fromEntries(Object.entries(UPLOAD_RULES).map(([k, v]) => [k, { maxBytes: v.maxBytes, mimes: v.mimes }])),
    },
  });
}
