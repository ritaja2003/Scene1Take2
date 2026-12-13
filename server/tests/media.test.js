import { describe, it, expect } from 'vitest';
import { app, onboard, signup } from './helpers.js';

const PNG = Buffer.from(
  '89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d49444154789c6360000002000154a24f5d0000000049454e44ae426082',
  'hex',
);

describe('media uploads', () => {
  it('stores a valid image and rejects spoofed or unsupported files', async () => {
    const { agent } = await signup();
    await onboard(agent);

    const ok = await agent.post('/api/media/upload?kind=image').attach('file', PNG, { filename: 'headshot.png', contentType: 'image/png' });
    expect(ok.status).toBe(201);
    expect(ok.body.asset).toMatchObject({ kind: 'image', provider: 'local', name: 'headshot.png' });
    expect(ok.body.asset.url).toMatch(/\/uploads\/s1t-.+\.png$/);

    const served = await agent.get(new URL(ok.body.asset.url, 'http://x').pathname);
    expect(served.status).toBe(200);

    const spoofed = await agent
      .post('/api/media/upload?kind=image')
      .attach('file', Buffer.from('#!/bin/sh\necho pwned'), { filename: 'evil.png', contentType: 'image/png' });
    expect(spoofed.status).toBe(400);

    const wrongType = await agent.post('/api/media/upload?kind=image').attach('file', Buffer.from('%PDF-1.4'), { filename: 'a.pdf', contentType: 'application/pdf' });
    expect(wrongType.status).toBe(400);

    const pdf = await agent.post('/api/media/upload?kind=document').attach('file', Buffer.from('%PDF-1.4\n%fake'), { filename: 'script.pdf', contentType: 'application/pdf' });
    expect(pdf.status).toBe(201);

    const noKind = await agent.post('/api/media/upload').attach('file', PNG, { filename: 'a.png', contentType: 'image/png' });
    expect(noKind.status).toBe(400);
  });
});
