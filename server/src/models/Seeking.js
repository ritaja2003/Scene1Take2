import mongoose from 'mongoose';
import { AVAILABILITY, SEEKING_OPTIONS } from '../constants/professions.js';
import { cleanJSON } from './shared.js';

const ALL_OPTIONS = [...new Set(Object.values(SEEKING_OPTIONS).flat())];

const seekingSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    categories: {
      type: [{ type: String, enum: ALL_OPTIONS }],
      default: [],
    },
    description: { type: String, trim: true, maxlength: 1000, default: '' },
    availability: { type: String, enum: AVAILABILITY, default: 'available' },
  },
  { timestamps: true },
);

cleanJSON(seekingSchema);

export const Seeking = mongoose.model('Seeking', seekingSchema);
