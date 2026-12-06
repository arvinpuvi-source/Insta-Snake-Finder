import express from 'express';
import multer from 'multer';
import { requireAuth } from '../middleware/auth.js';
import { APP_LIMITS } from '../config/plans.js';
import { db } from '../db/repository.js';
import { parseInstagramFiles } from '../services/igParser.js';
import { analyzeSingleSnapshot, compareSnapshots } from '../services/analyzer.js';

const router = express.Router();
router.use(requireAuth);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024, files: 10 },
});

function sanitizeCsvCell(value) {
  const str = String(value ?? '');
  const neutralized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

router.get('/', async (req, res, next) => {
  try {
    const { accountId } = req.query;
    if (!accountId) {
      return res.status(400).json({ error: 'accountId query parameter is required.' });
    }

    const account = await db.accounts.findByIdAndUser(accountId, req.user.id);
    if (!account) {
      return res.status(404).json({ error: 'Authorized Instagram account not found.' });
    }

    const snapshots = await db.snapshots.findMetaByAccount(account.id, req.user.id);

    res.json({
      account: { id: account.id, handle: account.handle, displayLabel: account.displayLabel },
      snapshots,
    });
  } catch (err) {
    next(err);
  }
});

router.post('/', upload.array('files', 10), async (req, res, next) => {
  try {
    const { accountId, label, notes = '', capturedAt } = req.body;

    if (!accountId) {
      return res.status(400).json({ error: 'Please select an authorized Instagram account.' });
    }
    if (!label || !label.trim()) {
      return res
        .status(400)
        .json({ error: 'Please give this manual snapshot a label (e.g. "Dec 2026 Check").' });
    }
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: 'Please upload your followers and following JSON files.' });
    }

    const account = await db.accounts.findByIdAndUser(accountId, req.user.id);
    if (!account) {
      return res.status(404).json({ error: 'Authorized Instagram account not found.' });
    }

    const existingCount = await db.snapshots.countByAccount(account.id, req.user.id);
    if (existingCount >= APP_LIMITS.maxSnapshotsPerAccount) {
      return res.status(400).json({
        error: `Snapshot limit of ${APP_LIMITS.maxSnapshotsPerAccount} reached for this account. Delete an older snapshot to add a new one.`,
      });
    }

    const parsedFiles = req.files.map((f) => ({
      fileName: f.originalname,
      content: f.buffer.toString('utf8'),
    }));

    let parsedData;
    try {
      parsedData = parseInstagramFiles(parsedFiles);
    } catch (parseErr) {
      return res.status(400).json({ error: parseErr.message });
    }

    const analysis = analyzeSingleSnapshot({
      followers: parsedData.followers,
      following: parsedData.following,
    });

    const parsedDate = capturedAt ? new Date(capturedAt) : new Date();
    const validDate = Number.isNaN(parsedDate.getTime()) ? new Date() : parsedDate;

    const snapshot = await db.snapshots.create({
      userId: req.user.id,
      igAccountId: account.id,
      label: label.trim().slice(0, 100),
      notes: String(notes).trim().slice(0, 300),
      capturedAt: validDate,
      followers: parsedData.followers,
      following: parsedData.following,
      summary: {
        followersCount: analysis.summary.followersCount,
        followingCount: analysis.summary.followingCount,
        snakesCount: analysis.summary.snakesCount,
        mutualsCount: analysis.summary.mutualsCount,
        fansCount: analysis.summary.fansCount,
      },
      sourceFiles: parsedData.detectedSources.map((s) => s.fileName),
    });

    res.status(201).json({
      snapshot: {
        id: snapshot.id,
        label: snapshot.label,
        notes: snapshot.notes,
        capturedAt: snapshot.capturedAt,
        summary: snapshot.summary,
        sourceFiles: snapshot.sourceFiles,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.get('/compare', async (req, res, next) => {
  try {
    const { accountId, baselineId, currentId } = req.query;
    if (!accountId || !baselineId || !currentId) {
      return res.status(400).json({
        error: 'accountId, baselineId, and currentId are required.',
      });
    }

    if (baselineId === currentId) {
      return res.status(400).json({ error: 'Please choose two different snapshots to compare.' });
    }

    const account = await db.accounts.findByIdAndUser(accountId, req.user.id);
    if (!account) {
      return res.status(404).json({ error: 'Authorized account not found.' });
    }

    const [baseline, current] = await Promise.all([
      db.snapshots.findByIdAccountAndUser(baselineId, account.id, req.user.id),
      db.snapshots.findByIdAccountAndUser(currentId, account.id, req.user.id),
    ]);

    if (!baseline || !current) {
      return res.status(404).json({ error: 'One or both snapshots could not be found.' });
    }

    const whitelist = await db.whitelists.findByAccount(account.id, req.user.id);
    const whitelistUsernames = whitelist.map((w) => w.username);

    const comparison = compareSnapshots(baseline, current, whitelistUsernames);
    res.json({
      account: { id: account.id, handle: account.handle, displayLabel: account.displayLabel },
      comparison,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const snapshot = await db.snapshots.findByIdAndUser(req.params.id, req.user.id);
    if (!snapshot) {
      return res.status(404).json({ error: 'Snapshot not found.' });
    }

    const account = await db.accounts.findByIdAndUser(snapshot.igAccountId, req.user.id);
    const whitelist = await db.whitelists.findByAccount(snapshot.igAccountId, req.user.id);
    const whitelistUsernames = whitelist.map((w) => w.username);

    const analysis = analyzeSingleSnapshot(snapshot, whitelistUsernames);

    res.json({
      account: account
        ? { id: account.id, handle: account.handle, displayLabel: account.displayLabel }
        : null,
      snapshot: {
        id: snapshot.id,
        label: snapshot.label,
        notes: snapshot.notes,
        capturedAt: snapshot.capturedAt,
        sourceFiles: snapshot.sourceFiles,
      },
      analysis,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/:id/export', async (req, res, next) => {
  try {
    const snapshot = await db.snapshots.findByIdAndUser(req.params.id, req.user.id);
    if (!snapshot) {
      return res.status(404).json({ error: 'Snapshot not found.' });
    }

    const whitelist = await db.whitelists.findByAccount(snapshot.igAccountId, req.user.id);
    const analysis = analyzeSingleSnapshot(
      snapshot,
      whitelist.map((w) => w.username)
    );

    const format = req.query.format === 'json' ? 'json' : 'csv';
    if (format === 'json') {
      res.setHeader('Content-Disposition', `attachment; filename="snake-report-${snapshot.id}.json"`);
      return res.json({
        label: snapshot.label,
        capturedAt: snapshot.capturedAt,
        summary: analysis.summary,
        snakes: analysis.snakes,
        mutuals: analysis.mutuals,
        fans: analysis.fans,
      });
    }

    const rows = [
      ['Category', 'Username', 'Display Name', 'Profile Link', 'Avatar URL', 'Timestamp']
        .map(sanitizeCsvCell)
        .join(','),
      ...analysis.snakes.map((p) =>
        [
          'Snake (Not Following Back)',
          p.username,
          p.displayName || '',
          p.profileUrl,
          p.avatarUrl || '',
          p.timestamp || '',
        ]
          .map(sanitizeCsvCell)
          .join(',')
      ),
      ...analysis.mutuals.map((p) =>
        ['Mutual', p.username, p.displayName || '', p.profileUrl, p.avatarUrl || '', p.timestamp || '']
          .map(sanitizeCsvCell)
          .join(',')
      ),
      ...analysis.fans.map((p) =>
        [
          'Fan (Follows You)',
          p.username,
          p.displayName || '',
          p.profileUrl,
          p.avatarUrl || '',
          p.timestamp || '',
        ]
          .map(sanitizeCsvCell)
          .join(',')
      ),
    ];

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="snake-report-${snapshot.id}.csv"`);
    res.send(rows.join('\n'));
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const deleted = await db.snapshots.deleteByIdAndUser(req.params.id, req.user.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Snapshot not found.' });
    }
    res.json({ deleted: true, id: req.params.id });
  } catch (err) {
    next(err);
  }
});

export default router;
