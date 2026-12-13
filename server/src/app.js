import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import { env } from './config/env.js';
import { apiLimiter } from './middleware/rateLimit.js';
import { errorHandler, notFound } from './middleware/error.js';
import { LOCAL_UPLOAD_DIR } from './services/media.service.js';
import authRoutes from './routes/auth.routes.js';
import meRoutes from './routes/me.routes.js';
import publicRoutes from './routes/public.routes.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function createApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      // Only matters when this server also serves the built client (production single-container mode).
      contentSecurityPolicy: {
        directives: {
          'img-src': ["'self'", 'data:', 'blob:', 'https://res.cloudinary.com', 'https://i.ytimg.com'],
          'media-src': ["'self'", 'blob:', 'https://res.cloudinary.com'],
          'frame-src': ['https://www.youtube-nocookie.com', 'https://player.vimeo.com'],
          'connect-src': ["'self'"],
          'upgrade-insecure-requests': env.isProd && env.clientUrl.startsWith('https') ? [] : null,
        },
      },
    }),
  );
  app.use(cors({ origin: env.clientUrl.split(',').map((s) => s.trim()), credentials: true }));
  app.use(express.json({ limit: '200kb' }));
  app.use(cookieParser());
  if (!env.isTest) app.use(morgan(env.isProd ? 'combined' : 'dev'));

  // Locally stored uploads (only used when Cloudinary is not configured).
  app.use(
    '/uploads',
    express.static(LOCAL_UPLOAD_DIR, {
      maxAge: '7d',
      setHeaders: (res) => {
        res.set('X-Content-Type-Options', 'nosniff');
        res.set('Content-Security-Policy', "default-src 'none'; media-src 'self'; img-src 'self'");
      },
    }),
  );

  app.get('/api/health', (_req, res) => res.json({ status: 'ok', time: new Date().toISOString() }));
  app.use('/api', apiLimiter);
  app.use('/api/auth', authRoutes);
  app.use('/api/me', meRoutes);
  app.use('/api', publicRoutes);

  // In production the API can also serve the built client (single-container deploys).
  const clientDist = path.resolve(__dirname, '../../client/dist');
  if (env.isProd && fs.existsSync(clientDist)) {
    app.use(express.static(clientDist, { maxAge: '1h', index: false }));
    app.get(/^(?!\/api|\/uploads).*/, (_req, res) => res.sendFile(path.join(clientDist, 'index.html')));
  }

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
