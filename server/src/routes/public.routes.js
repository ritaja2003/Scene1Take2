import { Router } from 'express';
import { z } from 'zod';
import * as profile from '../controllers/profile.controller.js';
import { getMeta } from '../controllers/meta.controller.js';
import { upload } from '../controllers/media.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { uploadSingle } from '../middleware/upload.js';
import { uploadLimiter } from '../middleware/rateLimit.js';
import { talentQuerySchema } from '../validators/profile.validators.js';

const r = Router();

r.get('/meta', getMeta);
r.get('/talent', validate(talentQuerySchema, 'query'), profile.listTalent);
r.get(
  '/profiles/:username',
  requireAuth,
  validate(z.object({ username: z.string().trim().min(1).max(60).regex(/^[a-z0-9-]+$/i) }), 'params'),
  profile.getProfileByUsername,
);
r.post('/media/upload', uploadLimiter, requireAuth, uploadSingle, upload);

export default r;
