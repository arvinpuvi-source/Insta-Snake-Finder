/**
 * Instagram Official JSON Export Parser
 *
 * Supports all official Meta / Instagram follower & following JSON export schemas:
 * - followers_1.json / followers_N.json (top-level array or { relationships_followers: [...] })
 * - following.json ({ relationships_following: [...] } or top-level array)
 * - Newer exports where username is in `title` and `href` uses `/_u/<username>`
 * - Older exports where username is in `string_list_data[0].value`
 * - Combined custom exports ({ followers: [...], following: [...] })
 * - Optional profile picture fields (`avatarUrl`, `profile_pic_url`, `profilePicUrl`) when provided
 */

const USERNAME_RE = /^[a-z0-9._]{1,60}$/;

function sanitizeAvatarUrl(raw) {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return null;
  }
  return null;
}

function extractUsernameFromHref(href) {
  if (typeof href !== 'string' || !href.trim()) return null;
  try {
    const parsed = new URL(href.trim());
    const host = parsed.hostname.toLowerCase();
    if (!host.endsWith('instagram.com')) return null;
    const segments = parsed.pathname.split('/').filter(Boolean);
    if (segments.length === 0) return null;
    const candidate = segments[0] === '_u' && segments[1] ? segments[1] : segments[0];
    const normalized = candidate.toLowerCase().replace(/^@/, '').trim();
    return USERNAME_RE.test(normalized) ? normalized : null;
  } catch {
    return null;
  }
}

function normalizeUsername(raw) {
  if (typeof raw !== 'string') return null;
  const normalized = raw.trim().replace(/^@/, '').toLowerCase();
  return USERNAME_RE.test(normalized) ? normalized : null;
}

function normalizeTimestamp(ts) {
  if (ts === null || ts === undefined || ts === '') return null;
  const num = Number(ts);
  if (!Number.isFinite(num) || num <= 0) return null;
  // Convert milliseconds to seconds if timestamp is > year 2100 in seconds
  return num > 10_000_000_000 ? Math.floor(num / 1000) : Math.floor(num);
}

function parseEntry(entry) {
  if (typeof entry === 'string') {
    const username = normalizeUsername(entry);
    if (!username) return null;
    return {
      username,
      displayName: null,
      profileUrl: `https://www.instagram.com/${username}/`,
      avatarUrl: null,
      timestamp: null,
    };
  }

  if (!entry || typeof entry !== 'object') return null;

  const listItem =
    Array.isArray(entry.string_list_data) && entry.string_list_data.length > 0
      ? entry.string_list_data[0]
      : null;

  const username =
    normalizeUsername(listItem?.value) ||
    normalizeUsername(entry.username) ||
    normalizeUsername(entry.title) ||
    extractUsernameFromHref(listItem?.href || entry.href || entry.profileUrl);

  if (!username) return null;

  const rawTitle = typeof entry.title === 'string' ? entry.title.trim() : '';
  const displayName =
    rawTitle && rawTitle.toLowerCase() !== username ? rawTitle : entry.displayName || null;

  const avatarUrl = sanitizeAvatarUrl(
    entry.avatarUrl ||
      entry.profilePicUrl ||
      entry.profile_pic_url ||
      listItem?.avatarUrl ||
      null
  );

  const timestamp = normalizeTimestamp(listItem?.timestamp ?? entry.timestamp ?? null);

  return {
    username,
    displayName,
    profileUrl: `https://www.instagram.com/${username}/`,
    avatarUrl,
    timestamp,
  };
}

function normalizeList(items) {
  const byUser = new Map();
  for (const raw of items) {
    const parsed = parseEntry(raw);
    if (!parsed) continue;
    const existing = byUser.get(parsed.username);
    if (!existing) {
      byUser.set(parsed.username, parsed);
    } else {
      byUser.set(parsed.username, {
        username: parsed.username,
        displayName: existing.displayName || parsed.displayName,
        profileUrl: existing.profileUrl,
        avatarUrl: existing.avatarUrl || parsed.avatarUrl,
        timestamp: existing.timestamp || parsed.timestamp,
      });
    }
  }
  return Array.from(byUser.values());
}

/**
 * Classify and parse an array of uploaded JSON file objects:
 * [{ fileName: string, content: string | object }]
 */
export function parseInstagramFiles(files) {
  if (!Array.isArray(files) || files.length === 0) {
    throw new Error('Please upload at least one Instagram JSON file.');
  }

  const rawFollowers = [];
  const rawFollowing = [];
  const detectedSources = [];
  let hasFollowersSource = false;
  let hasFollowingSource = false;

  for (const file of files) {
    const fileName = (file.fileName || file.originalname || 'upload.json').toLowerCase();
    let json;

    if (typeof file.content === 'string') {
      try {
        json = JSON.parse(file.content);
      } catch {
        throw new Error(`Invalid JSON syntax in "${file.fileName || 'uploaded file'}".`);
      }
    } else if (file.content && typeof file.content === 'object') {
      json = file.content;
    } else {
      throw new Error(`Empty or unreadable file "${file.fileName || 'uploaded file'}".`);
    }

    if (Array.isArray(json)) {
      if (fileName.includes('following') && !fileName.includes('follower')) {
        rawFollowing.push(...json);
        hasFollowingSource = true;
        detectedSources.push({ fileName, kind: 'following', count: json.length });
      } else {
        rawFollowers.push(...json);
        hasFollowersSource = true;
        detectedSources.push({ fileName, kind: 'followers', count: json.length });
      }
      continue;
    }

    if (json && typeof json === 'object') {
      let matched = false;

      if (Array.isArray(json.relationships_followers)) {
        rawFollowers.push(...json.relationships_followers);
        hasFollowersSource = true;
        detectedSources.push({
          fileName,
          kind: 'followers',
          count: json.relationships_followers.length,
        });
        matched = true;
      }

      if (Array.isArray(json.relationships_following)) {
        rawFollowing.push(...json.relationships_following);
        hasFollowingSource = true;
        detectedSources.push({
          fileName,
          kind: 'following',
          count: json.relationships_following.length,
        });
        matched = true;
      }

      if (Array.isArray(json.followers)) {
        rawFollowers.push(...json.followers);
        hasFollowersSource = true;
        detectedSources.push({ fileName, kind: 'followers', count: json.followers.length });
        matched = true;
      }

      if (Array.isArray(json.following)) {
        rawFollowing.push(...json.following);
        hasFollowingSource = true;
        detectedSources.push({ fileName, kind: 'following', count: json.following.length });
        matched = true;
      }

      if (!matched) {
        throw new Error(
          `Unrecognized Instagram JSON structure in "${file.fileName || fileName}". Expected followers_1.json or following.json.`
        );
      }
    }
  }

  if (!hasFollowersSource || !hasFollowingSource) {
    const missing = !hasFollowersSource && !hasFollowingSource
      ? 'followers and following JSON files'
      : !hasFollowersSource
        ? 'a followers JSON file (e.g. followers_1.json)'
        : 'a following JSON file (e.g. following.json)';
    throw new Error(`Missing ${missing}. Upload both to find who is not following you back.`);
  }

  const followers = normalizeList(rawFollowers);
  const following = normalizeList(rawFollowing);

  return {
    followers,
    following,
    detectedSources,
  };
}
