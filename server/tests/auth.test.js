import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { app, PASSWORD, signup, totp } from './helpers.js';
import { User } from '../src/models/User.js';

describe('registration', () => {
  it('validates input and returns field errors', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'A', email: 'not-an-email', password: 'weak', confirmPassword: 'nope' });
    expect(res.status).toBe(400);
    expect(Object.keys(res.body.error.fields)).toEqual(expect.arrayContaining(['name', 'email', 'password', 'confirmPassword']));
  });

  it('creates an account, stores a bcrypt hash and rejects duplicate emails', async () => {
    const body = { name: 'Arjun Mehta', email: 'Arjun@Example.com', password: PASSWORD, confirmPassword: PASSWORD };
    const res = await request(app).post('/api/auth/register').send(body);
    expect(res.status).toBe(201);
    expect(res.body.stepToken).toBeTruthy();
    expect(res.body.user).toEqual({ name: 'Arjun Mehta', email: 'arjun@example.com' });

    const stored = await User.findOne({ email: 'arjun@example.com' }).select('+passwordHash');
    expect(stored.passwordHash).toMatch(/^\$2[aby]\$12\$/);
    expect(stored.username).toBe('arjun-mehta');

    const dup = await request(app).post('/api/auth/register').send(body);
    expect(dup.status).toBe(409);
  });

  it('a signup step token cannot be used as a session', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Arjun Mehta', email: 'arjun@example.com', password: PASSWORD, confirmPassword: PASSWORD });
    const me = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${res.body.stepToken}`);
    expect(me.status).toBe(401);
  });
});

describe('two-factor enrolment', () => {
  it('returns a QR code, rejects bad codes, activates with a valid code and issues recovery codes', async () => {
    const agent = request.agent(app);
    const reg = await agent.post('/api/auth/register').send({ name: 'Lena Park', email: 'lena@example.com', password: PASSWORD, confirmPassword: PASSWORD });
    const setup = await agent.post('/api/auth/2fa/setup').send({ stepToken: reg.body.stepToken });
    expect(setup.status).toBe(200);
    const again = await agent.post('/api/auth/2fa/setup').send({ stepToken: reg.body.stepToken });
    expect(again.body.manualKey).toBe(setup.body.manualKey); // idempotent until activated
    expect(setup.body.qrCode).toMatch(/^data:image\/png;base64,/);
    expect(setup.body.otpauthUrl).toMatch(/^otpauth:\/\/totp\/Scene1Take2:lena%40example\.com\?/);

    // Secret is encrypted at rest, never stored in plain text.
    const raw = await User.findOne({ email: 'lena@example.com' }).select('+twoFactor.pendingSecret').lean();
    expect(raw.twoFactor.pendingSecret).not.toContain(setup.body.manualKey.replace(/\s/g, ''));

    const bad = await agent.post('/api/auth/2fa/verify').send({ stepToken: reg.body.stepToken, code: '000000' });
    expect(bad.status).toBe(400);

    const ok = await agent.post('/api/auth/2fa/verify').send({ stepToken: reg.body.stepToken, code: await totp(setup.body.manualKey) });
    expect(ok.status).toBe(200);
    expect(ok.body.recoveryCodes).toHaveLength(10);
    expect(ok.body.user.twoFactor).toEqual({ enabled: true, enabledAt: expect.any(String) });
    expect(JSON.stringify(ok.body)).not.toMatch(/secret/i);
    expect(ok.headers['set-cookie'][0]).toMatch(/s1t_session=.*HttpOnly/);

    const me = await agent.get('/api/auth/me');
    expect(me.status).toBe(200);
    expect(me.body.user.email).toBe('lena@example.com');
    expect(me.body.user).not.toHaveProperty('passwordHash');
  });
});

describe('two-factor enrolment concurrency', () => {
  it('concurrent setup calls return the same secret', async () => {
    const reg = await request(app).post('/api/auth/register').send({ name: 'Race Case', email: 'race@example.com', password: PASSWORD, confirmPassword: PASSWORD });
    const [a, b] = await Promise.all([
      request(app).post('/api/auth/2fa/setup').send({ stepToken: reg.body.stepToken }),
      request(app).post('/api/auth/2fa/setup').send({ stepToken: reg.body.stepToken }),
    ]);
    expect(a.body.manualKey).toBe(b.body.manualKey);
  });
});

describe('login', () => {
  it('requires password then TOTP, and blocks code replay', async () => {
    const { manualKey } = await signup();
    const agent = request.agent(app);

    const wrong = await agent.post('/api/auth/login').send({ email: 'maya@example.com', password: 'Wrong12345' });
    expect(wrong.status).toBe(401);

    const step1 = await agent.post('/api/auth/login').send({ email: 'maya@example.com', password: PASSWORD, remember: true });
    expect(step1.status).toBe(200);
    expect(step1.body.next).toBe('2fa-verify');
    expect(step1.headers['set-cookie']).toBeUndefined(); // no session until 2FA passes

    // The code used during enrolment has already been consumed → replay rejected.
    const replay = await agent.post('/api/auth/login/verify').send({ stepToken: step1.body.stepToken, code: await totp(manualKey) });
    expect(replay.status).toBe(400);

    const code = await totp(manualKey, 1);
    const step2 = await agent.post('/api/auth/login/verify').send({ stepToken: step1.body.stepToken, code, remember: true });
    expect(step2.status).toBe(200);
    expect(step2.headers['set-cookie'][0]).toMatch(/Max-Age=2592000/);
    expect((await agent.get('/api/auth/me')).status).toBe(200);

    const again = await request(app).post('/api/auth/login/verify').send({ stepToken: step1.body.stepToken, code });
    expect(again.status).toBe(400);
  });

  it('accepts a recovery code exactly once', async () => {
    const { recoveryCodes } = await signup();
    const step1 = await request(app).post('/api/auth/login').send({ email: 'maya@example.com', password: PASSWORD });
    const use = await request(app).post('/api/auth/login/verify').send({ stepToken: step1.body.stepToken, recoveryCode: recoveryCodes[0].toLowerCase() });
    expect(use.status).toBe(200);
    expect(use.body.recoveryCodesRemaining).toBe(9);
    const reuse = await request(app).post('/api/auth/login/verify').send({ stepToken: step1.body.stepToken, recoveryCode: recoveryCodes[0] });
    expect(reuse.status).toBe(400);
  });

  it('routes users with unfinished 2FA back to enrolment', async () => {
    await request(app).post('/api/auth/register').send({ name: 'Sam Lee', email: 'sam@example.com', password: PASSWORD, confirmPassword: PASSWORD });
    const res = await request(app).post('/api/auth/login').send({ email: 'sam@example.com', password: PASSWORD });
    expect(res.body.next).toBe('2fa-setup');
  });

  it('locks the account after repeated failures', async () => {
    await signup();
    for (let i = 0; i < 5; i++) {
      await request(app).post('/api/auth/login').send({ email: 'maya@example.com', password: 'Wrong12345' });
    }
    const locked = await request(app).post('/api/auth/login').send({ email: 'maya@example.com', password: PASSWORD });
    expect(locked.status).toBe(423);
  });

  it('session endpoint reports guests without an error', async () => {
    const res = await request(app).get('/api/auth/session');
    expect(res.status).toBe(200);
    expect(res.body.user).toBeNull();
  });

  it('logout clears the session', async () => {
    const { agent } = await signup();
    await agent.post('/api/auth/logout');
    expect((await agent.get('/api/auth/me')).status).toBe(401);
  });
});

describe('account recovery', () => {
  it('resets the password with an authenticator code and revokes old sessions', async () => {
    const { agent, manualKey } = await signup();
    const res = await request(app).post('/api/auth/password/reset').send({
      email: 'maya@example.com',
      code: await totp(manualKey, 1),
      password: 'NewSpotlight99',
      confirmPassword: 'NewSpotlight99',
    });
    expect(res.status).toBe(200);
    expect((await agent.get('/api/auth/me')).status).toBe(401); // old cookie revoked

    const login = await request(app).post('/api/auth/login').send({ email: 'maya@example.com', password: 'NewSpotlight99' });
    expect(login.body.next).toBe('2fa-verify');
  });

  it('gives a generic error for unknown accounts or bad codes', async () => {
    const res = await request(app).post('/api/auth/password/reset').send({
      email: 'ghost@example.com', code: '123456', password: 'NewSpotlight99', confirmPassword: 'NewSpotlight99',
    });
    expect(res.status).toBe(400);
    expect(res.body.error.message).toMatch(/couldn't verify/);
  });

  it('regenerates recovery codes with a fresh TOTP code', async () => {
    const { agent, manualKey, recoveryCodes } = await signup();
    const res = await agent.post('/api/auth/2fa/recovery-codes').send({ code: await totp(manualKey, 1) });
    expect(res.status).toBe(200);
    expect(res.body.recoveryCodes).toHaveLength(10);
    expect(res.body.recoveryCodes).not.toContain(recoveryCodes[0]);
    const status = await agent.get('/api/auth/2fa/status');
    expect(status.body).toMatchObject({ enabled: true, recoveryCodesRemaining: 10 });
  });

  it('changes password with the current password', async () => {
    const { agent } = await signup();
    const bad = await agent.post('/api/auth/password/change').send({ currentPassword: 'nope', password: 'Another1234', confirmPassword: 'Another1234' });
    expect(bad.status).toBe(400);
    const ok = await agent.post('/api/auth/password/change').send({ currentPassword: PASSWORD, password: 'Another1234', confirmPassword: 'Another1234' });
    expect(ok.status).toBe(200);
    expect((await agent.get('/api/auth/me')).status).toBe(200); // fresh cookie issued
  });
});
