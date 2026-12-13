import { describe, it, expect } from 'vitest';
import { isEmail, isPasswordValid, passwordStrength } from '../lib/validation';
import { labelize, parseVideoLink, dateRange, initials } from '../lib/format';
import { professionalPayload } from '../components/profile/ProfessionalFields';

describe('validation', () => {
  it('validates emails', () => {
    expect(isEmail('a@b.co')).toBe(true);
    expect(isEmail('nope@')).toBe(false);
    expect(isEmail('with space@x.com')).toBe(false);
  });
  it('mirrors the server password policy', () => {
    expect(isPasswordValid('Spotlight2026')).toBe(true);
    expect(isPasswordValid('spotlight2026')).toBe(false);
    expect(isPasswordValid('Short1')).toBe(false);
  });
  it('scores password strength and penalises common passwords', () => {
    expect(passwordStrength('').score).toBe(0);
    expect(passwordStrength('Password123!').score).toBe(1);
    expect(passwordStrength('Tr0ub4dor&Horse!').label).toBe('Excellent');
  });
});

describe('format', () => {
  it('labelizes slugs and builds initials', () => {
    expect(labelize('feature-film')).toBe('Feature Film');
    expect(initials('amara okonkwo')).toBe('AO');
  });
  it('parses YouTube and Vimeo links into embeds', () => {
    expect(parseVideoLink('https://www.youtube.com/watch?v=dQw4w9WgXcQ')?.embedUrl).toBe('https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ');
    expect(parseVideoLink('https://youtu.be/dQw4w9WgXcQ')?.provider).toBe('youtube');
    expect(parseVideoLink('https://vimeo.com/76979871')?.embedUrl).toBe('https://player.vimeo.com/video/76979871');
    expect(parseVideoLink('https://example.com/video.mp4')).toBeNull();
  });
  it('formats experience date ranges', () => {
    expect(dateRange('2024-02-01T00:00:00Z', undefined, true)).toBe('Feb 2024 — Present');
    expect(dateRange('2024-02-01T00:00:00Z', '2024-06-01T00:00:00Z')).toBe('Feb 2024 — Jun 2024');
  });
});

describe('professionalPayload', () => {
  it('only sends fields the profession may edit', () => {
    const draft = { skills: ['Acting'], productionCompany: 'X', yearsExperience: 4, genres: ['Drama'] };
    expect(Object.keys(professionalPayload('actor', draft))).not.toContain('productionCompany');
    expect(professionalPayload('producer', draft)).toMatchObject({ productionCompany: 'X', yearsExperience: 4 });
    expect(Object.keys(professionalPayload('writer', draft))).not.toContain('skills');
  });
});
