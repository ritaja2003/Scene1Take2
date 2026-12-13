export type Profession = 'actor' | 'director' | 'producer' | 'writer';
export type Availability = 'available' | 'open-to-offers' | 'busy';

export interface ImageRef {
  url: string;
  publicId?: string;
}

export interface User {
  id: string;
  name: string;
  email?: string;
  username: string;
  profession: Profession | null;
  age?: number;
  avatar?: ImageRef;
  coverImage?: ImageRef;
  location?: string;
  headline?: string;
  bio?: string;
  contact?: { email?: string; phone?: string; website?: string };
  socials?: { instagram?: string; imdb?: string; youtube?: string; vimeo?: string; linkedin?: string };
  onboardingComplete: boolean;
  twoFactor?: { enabled: boolean; enabledAt?: string };
  createdAt?: string;
}

export interface MediaAsset {
  id?: string;
  url: string;
  publicId?: string;
  kind: 'image' | 'video' | 'document' | 'embed';
  provider?: 'cloudinary' | 'local' | 'youtube' | 'vimeo' | 'link';
  name?: string;
  thumbnail?: string;
}

export interface Showreel {
  id: string;
  title: string;
  url: string;
  provider: MediaAsset['provider'];
  publicId?: string;
  thumbnail?: string;
  primary: boolean;
}

export interface ProfessionalProfile {
  id: string;
  profession: Profession;
  languages: string[];
  genres: string[];
  specializations: string[];
  yearsExperience?: number;
  showreels: Showreel[];
  skills: string[];
  playingAge?: { min?: number; max?: number };
  heightCm?: number;
  representation?: { agency?: string; agentName?: string; email?: string; phone?: string };
  productionCompany?: string;
}

export interface PortfolioItem {
  id: string;
  title: string;
  description: string;
  category: string;
  role: string;
  year?: number;
  status: 'released' | 'in-production' | 'in-development' | 'available';
  media: MediaAsset[];
  externalLinks: { label: string; url: string }[];
  featured: boolean;
  cover?: string;
}

export interface ExperienceItem {
  id: string;
  project: string;
  organization: string;
  director: string;
  role: string;
  description: string;
  startDate?: string;
  endDate?: string;
  current: boolean;
}

export interface Seeking {
  categories: string[];
  description: string;
  availability: Availability;
  updatedAt?: string;
}

export interface ProfileBundle {
  user: User;
  profile: ProfessionalProfile | null;
  portfolio: PortfolioItem[];
  experience: ExperienceItem[];
  seeking: Seeking | null;
}

export interface Meta {
  professions: Profession[];
  portfolioCategories: Record<Profession, string[]>;
  seekingOptions: Record<Profession, string[]>;
  availability: Availability[];
  suggestions: { skills: string[]; genres: string[]; writingSpecializations: string[]; directorSpecializations: string[] };
  uploads: { storage: 'cloudinary' | 'local'; limits: Record<string, { maxBytes: number; mimes: string[] }> };
}

export interface TalentCard {
  id: string;
  name: string;
  username: string;
  profession: Profession;
  avatar?: ImageRef;
  coverImage?: ImageRef;
  location?: string;
  headline?: string;
  tags: string[];
  yearsExperience?: number;
  availability: Availability | null;
}
