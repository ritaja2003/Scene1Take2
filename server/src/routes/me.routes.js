import { Router } from 'express';
import { z } from 'zod';
import * as profile from '../controllers/profile.controller.js';
import * as portfolio from '../controllers/portfolio.controller.js';
import * as experience from '../controllers/experience.controller.js';
import { requireAuth, requireOnboarded } from '../middleware/auth.js';
import { validate, validateWith } from '../middleware/validate.js';
import {
  experienceSchema,
  onboardingSchema,
  portfolioSchemaFor,
  professionalSchemaFor,
  seekingSchemaFor,
  showreelSchema,
  updateBasicsSchema,
} from '../validators/profile.validators.js';
import { objectId } from '../validators/common.js';

const r = Router();
r.use(requireAuth);

const idParam = validate(z.object({ id: objectId }), 'params');

r.post('/onboarding', validate(onboardingSchema), profile.completeOnboarding);

r.use(requireOnboarded);
r.get('/profile', profile.getMyProfile);
r.patch('/', validate(updateBasicsSchema), profile.updateBasics);
r.patch('/profile', validateWith((req) => professionalSchemaFor(req.user.profession)), profile.updateProfessional);

r.post('/showreels', validate(showreelSchema), profile.addShowreel);
r.patch('/showreels/:id/primary', idParam, profile.setPrimaryShowreel);
r.delete('/showreels/:id', idParam, profile.removeShowreel);

r.get('/seeking', profile.getSeeking);
r.put('/seeking', validateWith((req) => seekingSchemaFor(req.user.profession)), profile.updateSeeking);

r.get('/portfolio', portfolio.listMine);
r.post('/portfolio', validateWith((req) => portfolioSchemaFor(req.user.profession)), portfolio.create);
r.put('/portfolio/order', validate(z.object({ ids: z.array(objectId).max(100) })), portfolio.reorder);
r.put('/portfolio/:id', idParam, validateWith((req) => portfolioSchemaFor(req.user.profession)), portfolio.update);
r.delete('/portfolio/:id', idParam, portfolio.remove);

r.get('/experience', experience.listMine);
r.post('/experience', validate(experienceSchema), experience.create);
r.put('/experience/:id', idParam, validate(experienceSchema), experience.update);
r.delete('/experience/:id', idParam, experience.remove);

export default r;
