
import { env } from './config/env.js';
import { createApp } from './createApp.js';
import { closeDatabase } from './db/repository.js';

const app = createApp();

const server = app.listen(env.port, () => {
  console.log(
    `🐍 Insta Snake Finder API running on http://localhost:${env.port}`
  );
});

const shutdown = async () => {
  server.close(async () => {
    await closeDatabase();
    process.exit(0);
  });
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
