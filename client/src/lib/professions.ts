import type { Profession } from './types';

export interface ProfessionConfig {
  id: Profession;
  label: string;
  plural: string;
  tagline: string;
  description: string;
  workTitle: string;
  workSubtitle: string;
  experienceTitle: string;
  seekingTitle: string;
  seekingPrompt: string;
  roleLabel: string; // label for the portfolio "role" field
  showreel: boolean;
  documents: boolean; // allow PDF uploads in portfolio
  accent: string; // tailwind gradient fragment for subtle per-profession tint
}

export const PROFESSIONS: Record<Profession, ProfessionConfig> = {
  actor: {
    id: 'actor',
    label: 'Actor',
    plural: 'Actors',
    tagline: 'In front of the lens',
    description: 'Headshots, showreels and credits that cast you before the audition even begins.',
    workTitle: 'My Work',
    workSubtitle: 'Films, theatre, commercials and photoshoots',
    experienceTitle: 'Past Experience',
    seekingTitle: 'Currently Seeking',
    seekingPrompt: 'What roles and opportunities are you open to?',
    roleLabel: 'Role played',
    showreel: true,
    documents: false,
    accent: 'from-gold-500/25',
  },
  director: {
    id: 'director',
    label: 'Director',
    plural: 'Directors',
    tagline: 'The vision behind the frame',
    description: 'Showcase your filmography and find the cast and crew to bring the next story to life.',
    workTitle: 'My Work',
    workSubtitle: 'Films, documentaries, commercials and music videos directed',
    experienceTitle: 'Past Experience',
    seekingTitle: 'Currently Seeking',
    seekingPrompt: 'Who are you looking to collaborate with?',
    roleLabel: 'Your credit',
    showreel: true,
    documents: false,
    accent: 'from-ember-500/25',
  },
  producer: {
    id: 'producer',
    label: 'Producer',
    plural: 'Producers',
    tagline: 'Where stories get made',
    description: 'Present your slate, attract collaborators and discover the talent behind your next production.',
    workTitle: 'Productions',
    workSubtitle: 'Previous and current productions',
    experienceTitle: 'Past Experience',
    seekingTitle: 'Currently Seeking',
    seekingPrompt: 'What does your next production need?',
    roleLabel: 'Producer credit',
    showreel: false,
    documents: false,
    accent: 'from-sage-400/20',
  },
  writer: {
    id: 'writer',
    label: 'Writer',
    plural: 'Writers',
    tagline: 'It all begins on the page',
    description: 'Share screenplays, pitches and published work with the people who can bring them to screen.',
    workTitle: 'My Work',
    workSubtitle: 'Screenplays, scripts, series concepts and published work',
    experienceTitle: 'Writing Credits',
    seekingTitle: 'Currently Seeking',
    seekingPrompt: 'What kind of collaboration are you after?',
    roleLabel: 'Credit (e.g. Writer, Co-writer)',
    showreel: false,
    documents: true,
    accent: 'from-gold-300/20',
  },
};

export const PROFESSION_LIST = Object.values(PROFESSIONS);
