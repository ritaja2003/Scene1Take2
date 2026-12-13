import mongoose from 'mongoose';
import { PORTFOLIO_CATEGORIES } from '../constants/professions.js';
import { mediaAssetSchema, linkSchema, cleanJSON } from './shared.js';

const ALL_CATEGORIES = [...new Set(Object.values(PORTFOLIO_CATEGORIES).flat())];

const portfolioSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, minlength: 1, maxlength: 120 },
    description: { type: String, trim: true, maxlength: 3000, default: '' },
    category: { type: String, enum: ALL_CATEGORIES, required: true },
    role: { type: String, trim: true, maxlength: 120, default: '' }, // role played / credit
    year: { type: Number, min: 1900, max: 2100 },
    status: { type: String, enum: ['released', 'in-production', 'in-development', 'available'], default: 'released' },
    media: { type: [mediaAssetSchema], default: [], validate: [(v) => v.length <= 12, 'Maximum 12 media items'] },
    externalLinks: { type: [linkSchema], default: [], validate: [(v) => v.length <= 6, 'Maximum 6 links'] },
    featured: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);

portfolioSchema.index({ user: 1, order: 1, createdAt: -1 });

/** First image (poster/still) to use as card cover. */
portfolioSchema.virtual('cover').get(function cover() {
  const image = this.media?.find((m) => m.kind === 'image');
  if (image) return image.url;
  return this.media?.find((m) => m.thumbnail)?.thumbnail || '';
});

cleanJSON(portfolioSchema);

export const Portfolio = mongoose.model('Portfolio', portfolioSchema);
