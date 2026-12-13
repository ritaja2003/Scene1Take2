import mongoose from 'mongoose';
import { cleanJSON } from './shared.js';

const experienceSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    project: { type: String, required: true, trim: true, maxlength: 120 },
    organization: { type: String, trim: true, maxlength: 120, default: '' }, // production house / company
    director: { type: String, trim: true, maxlength: 120, default: '' },
    role: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, trim: true, maxlength: 2000, default: '' },
    startDate: { type: Date },
    endDate: { type: Date },
    current: { type: Boolean, default: false },
  },
  { timestamps: true },
);

experienceSchema.pre('validate', function ensureDateOrder() {
  if (this.startDate && this.endDate && this.endDate < this.startDate) {
    this.invalidate('endDate', 'End date must be after start date');
  }
  if (this.current) this.endDate = undefined;
});

experienceSchema.index({ user: 1, startDate: -1 });

cleanJSON(experienceSchema);

export const Experience = mongoose.model('Experience', experienceSchema);
