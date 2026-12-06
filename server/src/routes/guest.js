import express from 'express';
import multer from 'multer';
import {
  SAMPLE_BASELINE_SNAPSHOT,
  SAMPLE_CURRENT_SNAPSHOT,
} from '../data/sampleSnapshots.js';
import { analyzeSingleSnapshot, compareSnapshots } from '../services/analyzer.js';
import { parseInstagramFiles } from '../services/igParser.js';

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024, files: 10 },
});

/**
 * GET /api/guest/demo
 * Pre-loaded guest exploration showing Initial Phase vs Current Phase Snake Diff
 */
router.get('/demo', (req, res) => {
  const baselineAnalysis = analyzeSingleSnapshot(SAMPLE_BASELINE_SNAPSHOT, ['natgeo', 'nike']);
  const comparison = compareSnapshots(SAMPLE_BASELINE_SNAPSHOT, SAMPLE_CURRENT_SNAPSHOT, [
    'natgeo',
    'nike',
  ]);

  res.json({
    mode: 'guest_demo',
    accountHandle: 'demo_creator',
    baselineAnalysis,
    comparison,
  });
});

/**
 * POST /api/guest/analyze
 * Ephemeral JSON upload analysis for guests exploring the website (not saved to DB)
 */
router.post('/analyze', upload.array('files', 10), (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        error: 'Please upload your followers_1.json and following.json files.',
      });
    }

    const parsedFiles = req.files.map((f) => ({
      fileName: f.originalname,
      content: f.buffer.toString('utf8'),
    }));

    const { followers, following, detectedSources } = parseInstagramFiles(parsedFiles);
    const analysis = analyzeSingleSnapshot({ followers, following });

    res.json({
      mode: 'guest_ephemeral',
      detectedSources,
      analysis,
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

export default router;
