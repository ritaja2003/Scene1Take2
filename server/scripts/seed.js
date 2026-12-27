/**
 * Seeds demo profiles for local development.
 *   npm run seed            — adds demo users (skips ones that exist)
 *   npm run seed -- --reset — removes demo users first
 * All demo accounts share one password and one TOTP secret, printed at the end.
 * Refuses to run when NODE_ENV=production.
 */
import { generateSecret, generate } from 'otplib';
import { env } from '../src/config/env.js';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { Experience, Portfolio, Profile, Seeking, User } from '../src/models/index.js';
import { encryptSecret, generateRecoveryCodes } from '../src/services/totp.service.js';

if (env.isProd) {
  console.error('Refusing to seed demo data in production.');
  process.exit(1);
}

const PASSWORD = process.env.SEED_PASSWORD || 'Scene1Take2!2026';
const DEMO_DOMAIN = 'demo.scene1take2.dev';

const PEOPLE = [
  {
    name: 'Amara Okonkwo', profession: 'actor', age: 29, location: 'Lagos · London', headline: 'Classically trained, screen-hungry',
    bio: 'RADA graduate with ten years on stage and a growing slate of screen work across the UK and West Africa. Drawn to quiet, character-driven drama and anything with a sword fight.',
    profile: { skills: ['Acting', 'Stage Combat', 'Singing', 'Accents & Dialects'], languages: ['English', 'Yoruba', 'French'], playingAge: { min: 24, max: 32 }, heightCm: 172, representation: { agency: 'Northlight Talent', agentName: 'R. Shah', email: 'bookings@northlight.example' }, showreels: [{ title: 'Drama Reel 2026', url: 'https://player.vimeo.com/video/76979871', provider: 'vimeo', primary: true }] },
    seeking: { categories: ['film-auditions', 'television-roles', 'theatre'], availability: 'open-to-offers', description: 'Available for shoots in Europe and West Africa from March.' },
    work: [
      { title: 'The Salt Road', category: 'short-film', role: 'Lead — Ira', year: 2025, description: 'A coastal drama about inheritance and grief. Official selection, Lagos Film Festival.' },
      { title: 'Measure for Measure', category: 'theatre', role: 'Isabella', year: 2024, description: 'Six-week run at a London fringe theatre.' },
      { title: 'Harbour Lights', category: 'television', role: 'Guest — Dr. Ade', year: 2023 },
    ],
    experience: [{ project: 'Monsoon Letters', organization: 'Blue Lotus Studios', director: 'K. Varma', role: 'Supporting — Meera', startDate: '2024-02-01', endDate: '2024-06-01' }],
  },
  {
    name: 'Julian Reyes', profession: 'director', age: 38, location: 'Mexico City', headline: 'Intimate stories, epic landscapes',
    bio: 'Director of two features and nine shorts. My work sits where documentary meets magical realism — real people, real places, and the stories they carry.',
    profile: { yearsExperience: 14, genres: ['Drama', 'Documentary', 'Fantasy'], specializations: ['Narrative Features', 'Documentary'], languages: ['Spanish', 'English'] },
    seeking: { categories: ['cinematographers', 'producers', 'actors'], availability: 'available', description: 'Packaging my third feature; looking for a DP and co-producers.' },
    work: [
      { title: 'Dust & Saints', category: 'feature-film', role: 'Writer / Director', year: 2024, description: 'A pilgrimage across the Sonoran desert.' },
      { title: 'Las Mareas', category: 'documentary', role: 'Director', year: 2021 },
    ],
    experience: [{ project: 'Dust & Saints', organization: 'Altamar Films', role: 'Director', startDate: '2022-01-01', endDate: '2024-03-01' }],
  },
  {
    name: 'Priya Raman', profession: 'producer', age: 41, location: 'Mumbai', headline: 'Bridging indie voices and global screens',
    bio: 'Founder of Ember & Ash Pictures. Eleven productions across feature, series and documentary, with a focus on South Asian stories told for the world.',
    profile: { productionCompany: 'Ember & Ash Pictures', yearsExperience: 16, genres: ['Drama', 'Thriller', 'Biopic'], languages: ['Hindi', 'Tamil', 'English'] },
    seeking: { categories: ['writers', 'directors', 'funding-partners', 'co-producers'], availability: 'available', description: 'Developing a limited series — open to writer submissions.' },
    work: [
      { title: 'Monsoon Letters', category: 'feature-film', role: 'Producer', year: 2025, status: 'in-production' },
      { title: 'The Weavers', category: 'documentary', role: 'Executive Producer', year: 2022 },
    ],
    experience: [{ project: 'The Weavers', organization: 'Ember & Ash Pictures', role: 'Executive Producer', startDate: '2020-05-01', endDate: '2022-08-01' }],
  },
  {
    name: 'Elias Novak', profession: 'writer', age: 34, location: 'Prague · Berlin', headline: 'Science fiction with a human heartbeat',
    bio: 'Screenwriter and novelist. Four optioned scripts, one published novel, and a soft spot for stories set at the edge of the known universe.',
    profile: { yearsExperience: 9, genres: ['Science Fiction', 'Thriller'], specializations: ['Feature Screenplays', 'Adaptations'], languages: ['Czech', 'German', 'English'] },
    seeking: { categories: ['producers', 'directors', 'script-collaborations'], availability: 'open-to-offers', description: 'Contained sci-fi feature available — 96 pages.' },
    work: [
      { title: 'Event Horizon Hotel', category: 'feature-film-script', role: 'Writer', year: 2025, status: 'available', description: 'A night porter at a space-station hotel discovers time runs differently on every floor.' },
      { title: 'Small Gravity', category: 'published-work', role: 'Author', year: 2022 },
    ],
    experience: [{ project: 'Kepler Nights', organization: 'Northlight Pictures', role: 'Screenwriter (optioned)', startDate: '2023-04-01', current: true }],
  },
];

async function main() {
  await connectDB();
  if (process.argv.includes('--reset')) {
    const demo = await User.find({ email: new RegExp(`@${DEMO_DOMAIN.replace(/\./g, '\\.')}$`) }).select('_id');
    const ids = demo.map((u) => u._id);
    await Promise.all([Profile, Portfolio, Experience, Seeking].map((M) => M.deleteMany({ user: { $in: ids } })));
    await User.deleteMany({ _id: { $in: ids } });
    console.log(`Removed ${ids.length} demo users.`);
  }

  const secret = generateSecret();
  for (const p of PEOPLE) {
    const email = `${p.name.split(' ')[0].toLowerCase()}@${DEMO_DOMAIN}`;
    if (await User.exists({ email })) {
      console.log(`· ${email} exists, skipping`);
      continue;
    }
    const user = new User({
      name: p.name, email, username: await User.generateUsername(p.name), profession: p.profession, age: p.age, location: p.location,
      headline: p.headline, bio: p.bio, onboardingComplete: true, contact: { email },
      twoFactor: { enabled: true, enabledAt: new Date(), secret: encryptSecret(secret), recoveryCodes: generateRecoveryCodes().hashes },
    });
    await user.setPassword(PASSWORD);
    await user.save();
    await Profile.create({ user: user._id, profession: p.profession, ...p.profile });
    await Seeking.create({ user: user._id, ...p.seeking });
    await Portfolio.insertMany(p.work.map((w, i) => ({ ...w, user: user._id, order: i })));
    await Experience.insertMany(p.experience.map((e) => ({ ...e, user: user._id })));
    console.log(`✓ ${p.profession.padEnd(8)} ${email}  → /p/${user.username}`);
  }

  console.log(`\nDemo password: ${PASSWORD}`);
  console.log(`Demo TOTP secret (add to your authenticator app): ${secret}`);
  console.log(`Current code: ${await generate({ secret })}`);
  console.log('Note: running the seed again with new users generates a new secret for those users only.');
  await disconnectDB();
}

main().catch(async (err) => {
  console.error(err);
  await disconnectDB();
  process.exit(1);
});
