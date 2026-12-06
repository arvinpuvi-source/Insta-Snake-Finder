import { env } from './config/env.js';
import { createApp } from './app.js';
import { closeDatabase, initDatabase } from './db/repository.js';

async function start() {
  await initDatabase({
    mongoUri: env.mongoUri,
    nodeEnv: env.nodeEnv,
  });

  const app = createApp();

  const server = app.listen(env.port, () => {
    console.log(`🐍 Insta Snake Finder API running on http://localhost:${env.port}`);
  });

  const shutdown = async () => {
    server.close();
    await closeDatabase();
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
