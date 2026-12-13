// Single source of truth for profession-specific vocabularies.
// The client fetches these from GET /api/meta so both sides stay in sync.

export const PROFESSIONS = ['actor', 'director', 'producer', 'writer'];

export const PORTFOLIO_CATEGORIES = {
  actor: ['short-film', 'feature-film', 'theatre', 'advertisement', 'television', 'web-series', 'photoshoot', 'other'],
  director: ['feature-film', 'short-film', 'documentary', 'advertisement', 'music-video', 'theatre', 'web-series', 'other'],
  producer: ['feature-film', 'short-film', 'documentary', 'television', 'web-series', 'advertisement', 'theatre', 'other'],
  writer: ['screenplay', 'short-film-script', 'feature-film-script', 'web-series-concept', 'theatre-script', 'published-work', 'other'],
};

export const SEEKING_OPTIONS = {
  actor: ['film-auditions', 'television-roles', 'theatre', 'short-films', 'web-series', 'advertisements', 'voice-work', 'collaborations'],
  director: ['actors', 'screenwriters', 'producers', 'cinematographers', 'editors', 'production-teams', 'composers', 'other-collaborators'],
  producer: ['actors', 'directors', 'writers', 'production-crew', 'funding-partners', 'co-producers', 'distributors', 'other-collaborators'],
  writer: ['directors', 'producers', 'production-houses', 'script-collaborations', 'writing-opportunities', 'script-doctoring'],
};

export const AVAILABILITY = ['available', 'open-to-offers', 'busy'];

export const ACTOR_SKILL_SUGGESTIONS = [
  'Acting', 'Method Acting', 'Improvisation', 'Dancing', 'Singing', 'Martial Arts', 'Stage Combat',
  'Voice Acting', 'Accents & Dialects', 'Horse Riding', 'Swimming', 'Comedy', 'Motion Capture',
];

export const GENRES = [
  'Drama', 'Thriller', 'Comedy', 'Science Fiction', 'Horror', 'Romance', 'Action', 'Documentary',
  'Fantasy', 'Crime', 'Historical', 'Musical', 'Animation', 'Experimental', 'Biopic', 'Family',
];

export const WRITING_SPECIALIZATIONS = [
  'Feature Screenplays', 'Short Films', 'Television Pilots', 'Episodic TV', 'Web Series',
  'Stage Plays', 'Adaptations', 'Dialogue Polish', 'Story Development', 'Novels', 'Poetry & Lyrics',
];

export const DIRECTOR_SPECIALIZATIONS = [
  'Narrative Features', 'Short Films', 'Documentary', 'Commercials', 'Music Videos',
  'Theatre', 'Television', 'Branded Content', 'Experimental',
];

/** Turns `feature-film` into `Feature Film` (client does the same for display). */
export const labelize = (slug) => slug.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ');
