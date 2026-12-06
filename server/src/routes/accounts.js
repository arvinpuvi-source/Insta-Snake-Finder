import express from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.js';
import { APP_LIMITS } from '../config/plans.js';
import { db } from '../db/repository.js';

const router = express.Router();
router.use(requireAuth);

const createAccountSchema = z.object({
  handle: z
    .string()
    .trim()
    .transform((v) => v.replace(/^@/, '').toLowerCase())
    .refine((v) => /^[a-z0-9._]{1,60}$/.test(v), {
      message: 'Please enter a valid Instagram handle (letters, numbers, periods, underscores).',
    }),
  displayLabel: z.string().trim().max(80).optional().default(''),
  accessRole: z.enum(['owner', 'authorized_manager']).optional().default('owner'),
  ownershipAttested: z.literal(true, {
    errorMap: () => ({
      message: 'You must confirm you own or are authorized to analyze this Instagram account.',
    }),
  }),
});

router.get('/', async (req, res, next) => {
  try {
    const accounts = await db.accounts.findByUser(req.user.id);

    const accountsWithCounts = await Promise.all(
      accounts.map(async (acc) => {
        const [snapshotCount, latestSnapshot] = await Promise.all([
          db.snapshots.countByAccount(acc.id, req.user.id),
          db.snapshots.findLatestMetaByAccount(acc.id),
        ]);
        return {
          ...acc,
          snapshotCount,
          latestSnapshot,
        };
      })
    );

    res.json({ accounts: accountsWithCounts });
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const parsed = createAccountSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0].message });
    }

    const currentCount = await db.accounts.countByUser(req.user.id);
    if (currentCount >= APP_LIMITS.maxAccounts) {
      return res.status(400).json({
        error: `You can manage up to ${APP_LIMITS.maxAccounts} Instagram accounts per workspace.`,
      });
    }

    const existing = await db.accounts.findByUserAndHandle(req.user.id, parsed.data.handle);
    if (existing) {
      return res
        .status(409)
        .json({ error: `@${parsed.data.handle} is already added to your workspace.` });
    }

    const account = await db.accounts.create({
      userId: req.user.id,
      handle: parsed.data.handle,
      displayLabel: parsed.data.displayLabel || `@${parsed.data.handle}`,
      accessRole: parsed.data.accessRole,
      ownershipAttested: parsed.data.ownershipAttested,
    });

    res.status(201).json({
      account: {
        ...account,
        snapshotCount: 0,
        latestSnapshot: null,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.delete('/:accountId', async (req, res, next) => {
  try {
    const deleted = await db.accounts.deleteByIdAndUser(req.params.accountId, req.user.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Authorized Instagram account not found.' });
    }

    res.json({ deleted: true, id: req.params.accountId });
  } catch (err) {
    next(err);
  }
});

router.get('/:accountId/whitelist', async (req, res, next) => {
  try {
    const account = await db.accounts.findByIdAndUser(req.params.accountId, req.user.id);
    if (!account) {
      return res.status(404).json({ error: 'Account not found.' });
    }

    const entries = await db.whitelists.findByAccount(account.id, req.user.id);
    res.json({ whitelist: entries });
  } catch (err) {
    next(err);
  }
});

const whitelistSchema = z.object({
  username: z
    .string()
    .trim()
    .transform((v) => v.replace(/^@/, '').toLowerCase())
    .refine((v) => /^[a-z0-9._]{1,60}$/.test(v), 'Invalid Instagram username'),
  reason: z.string().trim().max(100).optional().default('Safe-listed'),
});

router.post('/:accountId/whitelist', async (req, res, next) => {
  try {
    const account = await db.accounts.findByIdAndUser(req.params.accountId, req.user.id);
    if (!account) {
      return res.status(404).json({ error: 'Account not found.' });
    }

    const parsed = whitelistSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0].message });
    }

    const entry = await db.whitelists.upsert({
      userId: req.user.id,
      igAccountId: account.id,
      username: parsed.data.username,
      reason: parsed.data.reason,
    });

    res.status(201).json({ entry });
  } catch (err) {
    next(err);
  }
});

router.delete('/:accountId/whitelist/:username', async (req, res, next) => {
  try {
    const username = req.params.username.replace(/^@/, '').toLowerCase();
    await db.whitelists.deleteOne({
      igAccountId: req.params.accountId,
      userId: req.user.id,
      username,
    });
    res.json({ deleted: true, username });
  } catch (err) {
    next(err);
  }
});

export default router;
