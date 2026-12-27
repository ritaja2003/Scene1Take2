import { createApp } from './app.js';
import { connectDB } from './config/db.js';
import { env, cloudinaryEnabled } from './config/env.js';

async function main() {
  await connectDB();
  const app = createApp();
  const server = app.listen(env.port, () => {
    console.log(`[api] Scene1Take2 API listening on http://localhost:${env.port}`);
    console.log(`[api] media storage: ${cloudinaryEnabled ? 'Cloudinary' : 'local disk (set CLOUDINARY_* to enable Cloudinary)'}`);
  });
  const shutdown = (signal) => {
    console.log(`[api] ${signal} received, shutting down`);
    server.close(() => process.exit(0));
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch((err) => {
  console.error('[api] failed to start:', err);
  process.exit(1);
});
