import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createApp } from '../src/createApp.js';
import { closeDatabase, initDatabase, resetLocalStore } from '../src/db/repository.js';

let app;

test.before(async () => {
  resetLocalStore();
  await initDatabase({ nodeEnv: 'test', memoryOnly: true });
  app = createApp();
});

test.after(async () => {
  await closeDatabase();
});

test('Guest demo and ephemeral JSON upload work without auth', async () => {
  const demoRes = await request(app).get('/api/guest/demo');
  assert.equal(demoRes.status, 200);
  assert.equal(demoRes.body.comparison.diffSummary.freshSnakesCount, 3);

  const followersBuf = Buffer.from(JSON.stringify([{ username: 'friend_1' }]));
  const followingBuf = Buffer.from(
    JSON.stringify({ relationships_following: ['friend_1', 'snake_1'] })
  );

  const uploadRes = await request(app)
    .post('/api/guest/analyze')
    .attach('files', followersBuf, 'followers_1.json')
    .attach('files', followingBuf, 'following.json');

  assert.equal(uploadRes.status, 200);
  assert.equal(uploadRes.body.analysis.summary.snakesCount, 1);
  assert.equal(uploadRes.body.analysis.snakes[0].username, 'snake_1');
});

test('Full owner flow: register, add accounts, upload 2 snapshots, compare, whitelist, and export CSV', async () => {
  const testEmail = `snakehunter-${Date.now()}@example.com`;
  // 1. Register user
  const regRes = await request(app).post('/api/auth/register').send({
    name: 'Test User',
    email: testEmail,
    password: 'Password123!',
  });
  assert.equal(regRes.status, 201);
  const token = regRes.body.token;

  // 2. Add 1st authorized account
  const acc1 = await request(app)
    .post('/api/accounts')
    .set('Authorization', `Bearer ${token}`)
    .send({
      handle: '@my_ig_handle',
      displayLabel: 'Main Account',
      accessRole: 'owner',
      ownershipAttested: true,
    });
  assert.equal(acc1.status, 201);
  const accountId = acc1.body.account.id;
  assert.equal(acc1.body.account.handle, 'my_ig_handle');

  // 3. Can add 2nd authorized account in Normal v1 release
  const acc2 = await request(app)
    .post('/api/accounts')
    .set('Authorization', `Bearer ${token}`)
    .send({
      handle: 'second_handle',
      ownershipAttested: true,
    });
  assert.equal(acc2.status, 201);

  // 4. Upload Initial Phase snapshot
  const snap1 = await request(app)
    .post('/api/snapshots')
    .set('Authorization', `Bearer ${token}`)
    .field('accountId', accountId)
    .field('label', 'Initial Phase')
    .field('capturedAt', '2026-01-10T00:00:00.000Z')
    .attach('files', Buffer.from(JSON.stringify(['bestie', 'close_friend'])), 'followers_1.json')
    .attach(
      'files',
      Buffer.from(JSON.stringify({ relationships_following: ['bestie', 'close_friend'] })),
      'following.json'
    );
  assert.equal(snap1.status, 201);

  // 5. Upload Later Phase snapshot where close_friend unfollowed!
  const snap2 = await request(app)
    .post('/api/snapshots')
    .set('Authorization', `Bearer ${token}`)
    .field('accountId', accountId)
    .field('label', 'Later Phase')
    .field('capturedAt', '2026-06-10T00:00:00.000Z')
    .attach('files', Buffer.from(JSON.stringify(['bestie'])), 'followers_1.json')
    .attach(
      'files',
      Buffer.from(JSON.stringify({ relationships_following: ['bestie', 'close_friend'] })),
      'following.json'
    );
  assert.equal(snap2.status, 201);

  // 6. Compare snapshots
  const compareRes = await request(app)
    .get(
      `/api/snapshots/compare?accountId=${accountId}&baselineId=${snap1.body.snapshot.id}&currentId=${snap2.body.snapshot.id}`
    )
    .set('Authorization', `Bearer ${token}`);
  assert.equal(compareRes.status, 200);
  assert.equal(compareRes.body.comparison.diffSummary.freshSnakesCount, 1);
  assert.equal(compareRes.body.comparison.freshSnakes[0].username, 'close_friend');
  assert.equal(compareRes.body.comparison.freshSnakes[0].stillFollowingThem, true);

  // 7. Safe-List / Whitelist and CSV Export work directly in Normal v1
  const whitelistRes = await request(app)
    .post(`/api/accounts/${accountId}/whitelist`)
    .set('Authorization', `Bearer ${token}`)
    .send({ username: 'close_friend', reason: 'Actually deactivated' });
  assert.equal(whitelistRes.status, 201);

  const exportRes = await request(app)
    .get(`/api/snapshots/${snap2.body.snapshot.id}/export?format=csv`)
    .set('Authorization', `Bearer ${token}`);
  assert.equal(exportRes.status, 200);
  assert.match(exportRes.headers['content-type'], /text\/csv/);
});
