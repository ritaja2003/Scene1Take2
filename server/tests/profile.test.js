import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { app, onboard, signup } from './helpers.js';

describe('protected routes', () => {
  it('rejects unauthenticated access to private endpoints', async () => {
    for (const [method, url] of [['get', '/api/me/profile'], ['post', '/api/me/onboarding'], ['get', '/api/profiles/someone'], ['post', '/api/media/upload?kind=image']]) {
      const res = await request(app)[method](url);
      expect(res.status, url).toBe(401);
    }
  });

  it('requires onboarding before profile editing', async () => {
    const { agent } = await signup();
    expect((await agent.get('/api/me/profile')).status).toBe(403);
  });
});

describe('onboarding', () => {
  it('validates and stores core details, creating a profession profile', async () => {
    const { agent } = await signup();
    const bad = await agent.post('/api/me/onboarding').send({ name: 'M', age: 9, profession: 'chef', location: '', bio: 'short' });
    expect(bad.status).toBe(400);
    expect(Object.keys(bad.body.error.fields)).toEqual(expect.arrayContaining(['name', 'age', 'profession', 'location', 'bio']));

    const user = await onboard(agent, 'director');
    expect(user).toMatchObject({ profession: 'director', age: 27, onboardingComplete: true });

    const bundle = await agent.get('/api/me/profile');
    expect(bundle.status).toBe(200);
    expect(bundle.body.profile.profession).toBe('director');
    expect(bundle.body.seeking).toMatchObject({ categories: [], availability: 'available' });
  });
});

describe('profession-specific profiles', () => {
  it('lets actors set skills, representation and showreels', async () => {
    const { agent } = await signup();
    await onboard(agent, 'actor');
    const res = await agent.patch('/api/me/profile').send({
      skills: ['Acting', 'Dancing', 'Acting'],
      languages: ['English', 'Hindi'],
      playingAge: { min: 22, max: 30 },
      representation: { agency: 'Northlight Talent', agentName: 'R. Shah', email: 'agent@northlight.example' },
    });
    expect(res.status).toBe(200);
    expect(res.body.profile.skills).toEqual(['Acting', 'Dancing']);

    const reel = await agent.post('/api/me/showreels').send({ title: 'Drama Reel', url: 'https://youtu.be/dQw4w9WgXcQ' });
    expect(reel.status).toBe(201);
    expect(reel.body.profile.showreels[0]).toMatchObject({
      provider: 'youtube',
      url: 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ',
      primary: true,
    });

    const id = reel.body.profile.showreels[0].id;
    const del = await agent.delete(`/api/me/showreels/${id}`);
    expect(del.body.profile.showreels).toHaveLength(0);
  });

  it('rejects fields that do not belong to the profession', async () => {
    const { agent } = await signup();
    await onboard(agent, 'writer');
    const res = await agent.patch('/api/me/profile').send({ productionCompany: 'Nope Films' });
    expect(res.status).toBe(400);
    const ok = await agent.patch('/api/me/profile').send({ specializations: ['Feature Screenplays'], genres: ['Drama'], yearsExperience: 6 });
    expect(ok.status).toBe(200);
  });

  it('producers can store a production company', async () => {
    const { agent } = await signup();
    await onboard(agent, 'producer');
    const res = await agent.patch('/api/me/profile').send({ productionCompany: 'Ember & Ash Pictures', yearsExperience: 12 });
    expect(res.body.profile).toMatchObject({ productionCompany: 'Ember & Ash Pictures', yearsExperience: 12 });
  });

  it('updates basics and switching profession prunes incompatible seeking options', async () => {
    const { agent } = await signup();
    await onboard(agent, 'actor');
    await agent.put('/api/me/seeking').send({ categories: ['film-auditions', 'collaborations'], availability: 'open-to-offers', description: '' });
    const res = await agent.patch('/api/me').send({ headline: 'Actor & voice artist', profession: 'director', contact: { phone: '+91 98765 43210' } });
    expect(res.status).toBe(200);
    expect(res.body.user).toMatchObject({ headline: 'Actor & voice artist', profession: 'director' });
    const seeking = await agent.get('/api/me/seeking');
    expect(seeking.body.seeking.categories).toEqual([]);
  });
});

describe('seeking', () => {
  it('validates options against the profession', async () => {
    const { agent } = await signup();
    await onboard(agent, 'actor');
    const bad = await agent.put('/api/me/seeking').send({ categories: ['funding-partners'], availability: 'available' });
    expect(bad.status).toBe(400);
    const ok = await agent.put('/api/me/seeking').send({ categories: ['film-auditions', 'web-series'], availability: 'busy', description: 'Available from March.' });
    expect(ok.body.seeking).toMatchObject({ categories: ['film-auditions', 'web-series'], availability: 'busy' });
  });
});

describe('portfolio & experience', () => {
  it('supports CRUD with ownership checks', async () => {
    const a = await signup();
    await onboard(a.agent, 'actor');
    const b = await signup({ name: 'Other Person', email: 'other@example.com' });
    await onboard(b.agent, 'actor');

    const bad = await a.agent.post('/api/me/portfolio').send({ title: '', category: 'documentary' });
    expect(bad.status).toBe(400);

    const created = await a.agent.post('/api/me/portfolio').send({
      title: 'The Salt Road',
      category: 'short-film',
      role: 'Lead — Ira',
      year: 2025,
      description: 'A coastal drama about inheritance.',
      media: [{ url: 'https://vimeo.com/76979871', kind: 'embed' }],
      externalLinks: [{ label: 'Festival page', url: 'https://example.com/salt-road' }],
    });
    expect(created.status).toBe(201);
    expect(created.body.item.media[0]).toMatchObject({ provider: 'vimeo', url: 'https://player.vimeo.com/video/76979871' });
    const id = created.body.item.id;

    expect((await b.agent.put(`/api/me/portfolio/${id}`).send({ title: 'Hijack', category: 'short-film' })).status).toBe(404);
    expect((await b.agent.delete(`/api/me/portfolio/${id}`)).status).toBe(404);

    const updated = await a.agent.put(`/api/me/portfolio/${id}`).send({ title: 'The Salt Road (Director’s Cut)', category: 'short-film', year: 2026 });
    expect(updated.body.item.title).toMatch(/Director’s Cut/);

    const exp = await a.agent.post('/api/me/experience').send({
      project: 'Monsoon Letters', organization: 'Blue Lotus Studios', director: 'K. Varma', role: 'Supporting', startDate: '2024-02', endDate: '2024-06',
    });
    expect(exp.status).toBe(201);
    const badDates = await a.agent.post('/api/me/experience').send({ project: 'X', role: 'Y', startDate: '2024-06', endDate: '2024-01' });
    expect(badDates.status).toBe(400);

    const bundle = await b.agent.get(`/api/profiles/${a.user.username}`);
    expect(bundle.status).toBe(200);
    expect(bundle.body.portfolio).toHaveLength(1);
    expect(bundle.body.experience[0]).toMatchObject({ project: 'Monsoon Letters' });
    expect(JSON.stringify(bundle.body)).not.toMatch(/passwordHash|secret|recoveryCodes/);

    expect((await a.agent.delete(`/api/me/portfolio/${id}`)).status).toBe(200);
  });
});

describe('talent directory', () => {
  it('lists onboarded members publicly with filters', async () => {
    const a = await signup();
    await onboard(a.agent, 'actor');
    const b = await signup({ name: 'Theo Grant', email: 'theo@example.com' });
    await onboard(b.agent, 'writer', { name: 'Theo Grant', location: 'London, UK' });
    await signup({ name: 'Not Onboarded', email: 'no@example.com' });

    const all = await request(app).get('/api/talent');
    expect(all.body.total).toBe(2);
    const writers = await request(app).get('/api/talent?profession=writer');
    expect(writers.body.items.map((i) => i.name)).toEqual(['Theo Grant']);
    const search = await request(app).get('/api/talent?q=london');
    expect(search.body.total).toBe(1);
    expect(all.body.items[0]).not.toHaveProperty('contact');
  });
});
