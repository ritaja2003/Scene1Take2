import mongoose from 'mongoose';
import { PROFESSIONS } from '../constants/professions.js';
import { cleanJSON } from './shared.js';

/**
 * Profession-specific professional details (1:1 with User).
 * Core identity (name, age, avatar, bio, location) lives on User; this holds the craft details.
 * Which fields are editable is governed per profession by validators/profile.validators.js.
 */
const showreelSchema = new mongoose.Schema({
  title: { type: String, trim: true, maxlength: 120, default: 'Showreel' },
  url: { type: String, required: true, trim: true, maxlength: 2048 },
  provider: { type: String, enum: ['cloudinary', 'local', 'youtube', 'vimeo', 'link'], default: 'link' },
  publicId: { type: String, default: '' },
  thumbnail: { type: String, default: '' },
  primary: { type: Boolean, default: false },
});

const stringList = (max = 30) => ({
  type: [{ type: String, trim: true, maxlength: 60 }],
  default: [],
  validate: [(v) => v.length <= max, `Maximum ${max} items`],
});

const profileSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    profession: { type: String, enum: PROFESSIONS, required: true },

    // Shared across several professions
    languages: stringList(),
    genres: stringList(),
    specializations: stringList(),
    yearsExperience: { type: Number, min: 0, max: 80 },
    showreels: { type: [showreelSchema], default: [], validate: [(v) => v.length <= 6, 'Maximum 6 showreels'] },

    // Actor
    skills: stringList(40),
    playingAge: {
      min: { type: Number, min: 1, max: 120 },
      max: { type: Number, min: 1, max: 120 },
    },
    heightCm: { type: Number, min: 50, max: 250 },
    representation: {
      agency: { type: String, trim: true, maxlength: 120, default: '' },
      agentName: { type: String, trim: true, maxlength: 120, default: '' },
      email: { type: String, trim: true, lowercase: true, maxlength: 254, default: '' },
      phone: { type: String, trim: true, maxlength: 40, default: '' },
    },

    // Producer
    productionCompany: { type: String, trim: true, maxlength: 120, default: '' },
  },
  { timestamps: true },
);

cleanJSON(showreelSchema);
cleanJSON(profileSchema);

export const Profile = mongoose.model('Profile', profileSchema);
