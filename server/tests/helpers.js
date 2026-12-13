import request from 'supertest';
import { generate } from 'otplib';
import { createApp } from '../src/app.js';

export const app = createApp();

export const PASSWORD = 'Spotlight2026';

/** Builds a TOTP code for a manual key, optionally shifted by whole 30s steps. */
export const totp = (manualKey, stepOffset = 0) =>
  generate({ secret: manualKey.replace(/\s/g, ''), epoch: Math.floor(Date.now() / 1000) + stepOffset * 30 });

/** Runs the full signup + 2FA enrolment flow. Returns an authenticated agent and secrets. */
export async function signup({ name = 'Maya Okafor', email = 'maya@example.com' } = {}) {
  const agent = request.agent(app);
  const reg = await agent.post('/api/auth/register').send({ name, email, password: PASSWORD, confirmPassword: PASSWORD });
  if (reg.status !== 201) throw new Error(`register failed: ${JSON.stringify(reg.body)}`);
  const setup = await agent.post('/api/auth/2fa/setup').send({ stepToken: reg.body.stepToken });
  const manualKey = setup.body.manualKey;
  const verify = await agent.post('/api/auth/2fa/verify').send({ stepToken: reg.body.stepToken, code: await totp(manualKey) });
  if (verify.status !== 200) throw new Error(`2fa verify failed: ${JSON.stringify(verify.body)}`);
  return { agent, manualKey, recoveryCodes: verify.body.recoveryCodes, user: verify.body.user };
}

export async function onboard(agent, profession = 'actor', extra = {}) {
  const res = await agent.post('/api/me/onboarding').send({
    name: 'Maya Okafor',
    age: 27,
    profession,
    location: 'Mumbai, India',
    bio: 'Stage-trained performer with a love for quiet, character-driven drama.',
    ...extra,
  });
  if (res.status !== 200) throw new Error(`onboarding failed: ${JSON.stringify(res.body)}`);
  return res.body.user;
}
