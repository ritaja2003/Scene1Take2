import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// Repository-root .env (shared by server and client). Real environment variables take precedence.
dotenv.config({ path: path.resolve(__dirname, '../../../.env'), quiet: true });

const isTest = process.env.NODE_ENV === 'test';
const isProd = process.env.NODE_ENV === 'production';

function required(name, fallbackForDev) {
  const value = process.env[name];
  if (value) return value;
  if (!isProd && fallbackForDev !== undefined) return fallbackForDev;
  throw new Error(`Missing required environment variable: ${name}`);
}

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd,
  isTest,
  port: Number(process.env.PORT) || 5000,
  mongoUri: required('MONGODB_URI', 'mongodb://127.0.0.1:27017/scene1take2'),
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  jwtSecret: required('JWT_SECRET', 'dev-only-jwt-secret-change-me-please-0123456789'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  // 32-byte key (64 hex chars) used to encrypt TOTP secrets at rest (AES-256-GCM).
  totpEncryptionKey: required(
    'TOTP_ENCRYPTION_KEY',
    '0f1e2d3c4b5a69788796a5b4c3d2e1f00f1e2d3c4b5a69788796a5b4c3d2e1f0',
  ),
  totpIssuer: process.env.TOTP_ISSUER || 'Scene1Take2',
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
    apiKey: process.env.CLOUDINARY_API_KEY || '',
    apiSecret: process.env.CLOUDINARY_API_SECRET || '',
    folder: process.env.CLOUDINARY_FOLDER || 'scene1take2',
  },
  // Public base URL of this API, used to build absolute URLs for locally stored uploads.
  publicApiUrl: process.env.PUBLIC_API_URL || '',
};

if (!/^[0-9a-fA-F]{64}$/.test(env.totpEncryptionKey)) {
  throw new Error('TOTP_ENCRYPTION_KEY must be 64 hex characters (32 bytes).');
}

export const cloudinaryEnabled = Boolean(
  env.cloudinary.cloudName && env.cloudinary.apiKey && env.cloudinary.apiSecret,
);
