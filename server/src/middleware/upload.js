import multer from 'multer';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { ApiError } from '../utils/ApiError.js';

export const UPLOAD_RULES = {
  image: { maxBytes: 10 * 1024 * 1024, mimes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'] },
  video: { maxBytes: 150 * 1024 * 1024, mimes: ['video/mp4', 'video/quicktime', 'video/webm'] },
  document: { maxBytes: 20 * 1024 * 1024, mimes: ['application/pdf'] },
};

const storage = multer.diskStorage({
  destination: os.tmpdir(),
  filename: (_req, file, cb) => cb(null, `s1t-${crypto.randomUUID()}${path.extname(file.originalname).toLowerCase().slice(0, 8)}`),
});

export const uploadSingle = multer({
  storage,
  limits: { fileSize: UPLOAD_RULES.video.maxBytes, files: 1 },
  fileFilter(req, file, cb) {
    const kind = req.query.kind;
    const rule = UPLOAD_RULES[kind];
    if (!rule) return cb(ApiError.badRequest('Upload kind must be image, video or document.'));
    if (!rule.mimes.includes(file.mimetype)) {
      return cb(ApiError.badRequest(`Unsupported ${kind} format. Allowed: ${rule.mimes.map((m) => m.split('/')[1]).join(', ')}.`));
    }
    cb(null, true);
  },
}).single('file');
