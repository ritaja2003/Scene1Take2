import mongoose from 'mongoose';

export const mediaAssetSchema = new mongoose.Schema(
  {
    url: { type: String, required: true, trim: true, maxlength: 2048 },
    publicId: { type: String, default: '' }, // Cloudinary public_id or local filename; used for deletion
    kind: { type: String, enum: ['image', 'video', 'document', 'embed'], required: true },
    provider: { type: String, enum: ['cloudinary', 'local', 'youtube', 'vimeo', 'link'], default: 'link' },
    name: { type: String, default: '', maxlength: 200 },
    thumbnail: { type: String, default: '' },
  },
  { _id: true },
);

export const linkSchema = new mongoose.Schema(
  {
    label: { type: String, trim: true, maxlength: 80, default: '' },
    url: { type: String, trim: true, required: true, maxlength: 2048 },
  },
  { _id: false },
);

export const imageRefSchema = new mongoose.Schema(
  { url: { type: String, default: '' }, publicId: { type: String, default: '' } },
  { _id: false },
);

/** Strips internal fields when sending documents to clients. */
export function cleanJSON(schema, hidden = []) {
  schema.set('toJSON', {
    virtuals: true,
    versionKey: false,
    transform(_doc, ret) {
      ret.id = String(ret._id);
      delete ret._id;
      for (const key of hidden) delete ret[key];
      return ret;
    },
  });
}

cleanJSON(mediaAssetSchema);
