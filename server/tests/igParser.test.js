import test from 'node:test';
import assert from 'node:assert/strict';
import { parseInstagramFiles } from '../src/services/igParser.js';

test('parses official Meta followers_1.json array + following.json object', () => {
  const followersJson = JSON.stringify([
    {
      title: '',
      string_list_data: [
        { href: 'https://www.instagram.com/priya_art', value: 'priya_art', timestamp: 1735000000 },
      ],
    },
    {
      title: 'rohan_v',
      string_list_data: [
        { href: 'https://www.instagram.com/_u/rohan_v', timestamp: 1735000100 },
      ],
    },
  ]);

  const followingJson = JSON.stringify({
    relationships_following: [
      {
        title: 'priya_art',
        string_list_data: [
          { href: 'https://www.instagram.com/_u/priya_art', timestamp: 1735000200 },
        ],
      },
      {
        title: '',
        string_list_data: [
          { href: 'https://www.instagram.com/snake_user', value: 'Snake_User', timestamp: 1735000300 },
        ],
      },
    ],
  });

  const parsed = parseInstagramFiles([
    { fileName: 'followers_1.json', content: followersJson },
    { fileName: 'following.json', content: followingJson },
  ]);

  assert.equal(parsed.followers.length, 2);
  assert.equal(parsed.following.length, 2);
  assert.deepEqual(
    parsed.followers.map((f) => f.username).sort(),
    ['priya_art', 'rohan_v']
  );
  const snake = parsed.following.find((f) => f.username === 'snake_user');
  assert.equal(snake.profileUrl, 'https://www.instagram.com/snake_user/');
});

test('sanitizes unsafe avatar URLs and deduplicates split followers files', () => {
  const f1 = JSON.stringify([
    { username: 'alex_m', avatarUrl: 'javascript:alert(1)' },
    { username: 'sam_k', avatarUrl: 'https://cdn.example.com/sam.jpg' },
  ]);
  const f2 = JSON.stringify([{ username: 'alex_m', avatarUrl: 'https://cdn.example.com/alex.jpg' }]);
  const following = JSON.stringify({ relationships_following: ['alex_m'] });

  const parsed = parseInstagramFiles([
    { fileName: 'followers_1.json', content: f1 },
    { fileName: 'followers_2.json', content: f2 },
    { fileName: 'following.json', content: following },
  ]);

  assert.equal(parsed.followers.length, 2);
  const alex = parsed.followers.find((f) => f.username === 'alex_m');
  assert.equal(alex.avatarUrl, 'https://cdn.example.com/alex.jpg');
});

test('throws helpful error when following.json is missing', () => {
  assert.throws(
    () =>
      parseInstagramFiles([
        { fileName: 'followers_1.json', content: JSON.stringify(['alex_m']) },
      ]),
    /Missing a following JSON file/
  );
});
