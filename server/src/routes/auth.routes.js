import { Router } from 'express';
import * as auth from '../controllers/auth.controller.js';
import { optionalAuth, requireAuth, requireStepToken } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { authLimiter, otpLimiter } from '../middleware/rateLimit.js';
import * as v from '../validators/auth.validators.js';

const r = Router();

r.post('/register', authLimiter, validate(v.registerSchema), auth.register);
r.post('/login', authLimiter, validate(v.loginSchema), auth.login);
r.post('/login/verify', otpLimiter, validate(v.verifyLoginSchema), requireStepToken('mfa'), auth.verifyLogin);

r.post('/2fa/setup', otpLimiter, requireStepToken('2fa-setup'), auth.beginTwoFactorSetup);
r.post('/2fa/verify', otpLimiter, validate(v.verifySetupSchema), requireStepToken('2fa-setup'), auth.completeTwoFactorSetup);
r.get('/2fa/status', requireAuth, auth.twoFactorStatus);
r.post('/2fa/recovery-codes', otpLimiter, requireAuth, validate(v.regenerateCodesSchema), auth.regenerateRecoveryCodes);

r.post('/password/reset', authLimiter, validate(v.resetPasswordSchema), auth.resetPassword);
r.post('/password/change', authLimiter, requireAuth, validate(v.changePasswordSchema), auth.changePassword);

r.get('/me', requireAuth, auth.me);
// Same as /me but answers 200 { user: null } for guests (avoids noisy 401s on page load).
r.get('/session', optionalAuth, (req, res) => res.json({ user: req.user ? req.user.toJSON() : null }));
r.post('/logout', auth.logout);
r.post('/logout-all', requireAuth, auth.logoutAll);

export default r;
