import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeSingleSnapshot, compareSnapshots } from '../src/services/analyzer.js';
import {
  SAMPLE_BASELINE_SNAPSHOT,
  SAMPLE_CURRENT_SNAPSHOT,
} from '../src/data/sampleSnapshots.js';

test('analyzeSingleSnapshot computes snakes, mutuals, fans, and whitelist', () => {
  const result = analyzeSingleSnapshot(SAMPLE_CURRENT_SNAPSHOT, ['natgeo', 'nike']);
  assert.equal(result.summary.followersCount, 7);
  assert.equal(result.summary.followingCount, 10);
  // Not following back in SAMPLE_CURRENT_SNAPSHOT: rohan_verma, neha_travels, arjun_lifts, siddharth_vlogs (4 snakes) + natgeo, nike (2 whitelisted)
  assert.equal(result.summary.snakesCount, 4);
  assert.equal(result.summary.whitelistedCount, 2);
  assert.equal(result.summary.mutualsCount, 4);
  assert.equal(result.summary.fansCount, 3);
});

test('compareSnapshots detects mutual friends who unfollowed in later phase', () => {
  const diff = compareSnapshots(SAMPLE_BASELINE_SNAPSHOT, SAMPLE_CURRENT_SNAPSHOT, [
    'natgeo',
    'nike',
  ]);

  assert.equal(diff.diffSummary.freshSnakesCount, 3);
  assert.equal(diff.diffSummary.activeBetrayersCount, 3);
  assert.deepEqual(
    diff.freshSnakes.map((s) => s.username).sort(),
    ['arjun_lifts', 'neha_travels', 'rohan_verma']
  );
  assert.ok(diff.freshSnakes.every((s) => s.stillFollowingThem && s.wasMutual));
  assert.equal(diff.diffSummary.newFollowersCount, 2);
});
