import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { env } from './config/env.js';
import authRoutes from './routes/auth.js';
import guestRoutes from './routes/guest.js';
import accountRoutes from './routes/accounts.js';
import snapshotRoutes from './routes/snapshots.js';
import { errorHandler } from './middleware/errorHandler.js';
import { initDatabase } from './db/repository.js';


export function createApp() {
  const app = express();

  app.set('trust proxy', 1);

let databasePromise;

app.use(async (req, res, next) => {
  try {
    if (!databasePromise) {
      databasePromise = initDatabase({
        mongoUri: env.mongoUri,
        nodeEnv: env.nodeEnv,
      });
    }

    await databasePromise;
    next();
  } catch (error) {
    databasePromise = null;
    next(error);
  }
});


  app.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  app.use(
    cors({
      origin: env.nodeEnv === 'production' ? env.clientUrl : true,
      credentials: true,
    })
  );

  app.use(express.json({ limit: '2mb' }));

  const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many requests, please try again shortly.' },
  });

  app.use('/api', apiLimiter);

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'Insta Snake Finder API', timestamp: new Date().toISOString() });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/guest', guestRoutes);
  app.use('/api/accounts', accountRoutes);
  app.use('/api/snapshots', snapshotRoutes);

  app.use(errorHandler);
  return app;
}
