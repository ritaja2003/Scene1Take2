import type { Profession } from './types';

/** Illustrative sample profiles for the landing page (fictional people). */
export const FEATURED_TALENT: {
  name: string;
  profession: Profession;
  location: string;
  headline: string;
  credits: string;
  tags: string[];
  palette: [string, string];
}[] = [
  {
    name: 'Amara Okonkwo',
    profession: 'actor',
    location: 'Lagos · London',
    headline: 'Classically trained, screen-hungry',
    credits: '14 credits · 3 festival selections',
    tags: ['Drama', 'Stage Combat', 'Yoruba'],
    palette: ['#8a4b2a', '#1a0f0b'],
  },
  {
    name: 'Julian Reyes',
    profession: 'director',
    location: 'Mexico City',
    headline: 'Intimate stories, epic landscapes',
    credits: '2 features · 9 shorts',
    tags: ['Drama', 'Documentary', 'Magical Realism'],
    palette: ['#2f4a52', '#0a1214'],
  },
  {
    name: 'Priya Raman',
    profession: 'producer',
    location: 'Mumbai',
    headline: 'Bridging indie voices and global screens',
    credits: '11 productions · Ember & Ash Pictures',
    tags: ['Feature Film', 'Web Series', 'Co-production'],
    palette: ['#6b2f36', '#140a0c'],
  },
  {
    name: 'Elias Novak',
    profession: 'writer',
    location: 'Prague · Berlin',
    headline: 'Science fiction with a human heartbeat',
    credits: '4 optioned scripts · 1 published novel',
    tags: ['Sci-Fi', 'Thriller', 'Adaptation'],
    palette: ['#4a4030', '#0f0d09'],
  },
  {
    name: 'Sofia Lindqvist',
    profession: 'actor',
    location: 'Stockholm',
    headline: 'Voice, movement and a lot of silence',
    credits: '8 credits · 2 lead roles',
    tags: ['Physical Theatre', 'Voice Acting', 'Swedish'],
    palette: ['#3d4b63', '#0b0e14'],
  },
  {
    name: 'Kwame Asante',
    profession: 'director',
    location: 'Accra · Toronto',
    headline: 'Music videos that play like short films',
    credits: '40+ music videos · 3 commercials',
    tags: ['Music Video', 'Commercial', 'Afrofuturism'],
    palette: ['#5c4423', '#120d06'],
  },
];

export const OPPORTUNITIES: {
  type: 'Audition' | 'Collaboration' | 'Crew Call' | 'Script Call';
  title: string;
  production: string;
  location: string;
  deadline: string;
  tags: string[];
  seeking: Profession;
}[] = [
  {
    type: 'Audition',
    title: 'Lead — “Ira”, late 20s',
    production: 'The Salt Road · Independent feature',
    location: 'Goa, India',
    deadline: 'Closes in 12 days',
    tags: ['Feature Film', 'Paid', 'English / Konkani'],
    seeking: 'actor',
  },
  {
    type: 'Script Call',
    title: 'Contained sci-fi thriller, under 100 pages',
    production: 'Northlight Pictures · Development slate',
    location: 'Remote',
    deadline: 'Rolling submissions',
    tags: ['Screenplay', 'Option deal'],
    seeking: 'writer',
  },
  {
    type: 'Collaboration',
    title: 'Director for a 6-part documentary series',
    production: 'Tidewater Docs',
    location: 'Lisbon, Portugal',
    deadline: 'Closes in 3 weeks',
    tags: ['Documentary', 'Series', 'Travel'],
    seeking: 'director',
  },
  {
    type: 'Crew Call',
    title: 'Co-producer with festival distribution experience',
    production: 'Monsoon Letters · Feature drama',
    location: 'Mumbai · London',
    deadline: 'Closes in 9 days',
    tags: ['Co-production', 'Festival Strategy'],
    seeking: 'producer',
  },
];
