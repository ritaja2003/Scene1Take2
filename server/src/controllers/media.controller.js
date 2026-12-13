import { ApiError } from '../utils/ApiError.js';
import { storeUpload } from '../services/media.service.js';

// POST /api/media/upload?kind=image|video|document  (multipart field: file)
export async function upload(req, res) {
  if (!req.file) throw ApiError.badRequest('Choose a file to upload.');
  const asset = await storeUpload(req.file, req.query.kind);
  res.status(201).json({ asset });
}
