/**
 * Relationship Analysis & Two-Snapshot Snake Diff Engine
 */

function toMap(list = []) {
  const map = new Map();
  for (const item of list) {
    if (item && item.username) {
      map.set(item.username, item);
    }
  }
  return map;
}

function sortByTimestampDescThenUsername(a, b) {
  const ta = a.timestamp || 0;
  const tb = b.timestamp || 0;
  if (tb !== ta) return tb - ta;
  return a.username.localeCompare(b.username);
}

/**
 * Analyze a single snapshot (Followers vs Following)
 */
export function analyzeSingleSnapshot(snapshot, whitelistUsernames = []) {
  const whitelist = new Set(whitelistUsernames.map((u) => u.toLowerCase()));
  const followerMap = toMap(snapshot.followers);
  const followingMap = toMap(snapshot.following);

  const snakes = [];
  const whitelistedNonFollowers = [];
  const mutuals = [];
  const fans = [];

  for (const [username, profile] of followingMap.entries()) {
    const followsBack = followerMap.has(username);
    if (followsBack) {
      const followerEntry = followerMap.get(username);
      mutuals.push({
        ...profile,
        avatarUrl: profile.avatarUrl || followerEntry?.avatarUrl || null,
        followedBackAt: followerEntry?.timestamp || null,
        status: 'mutual',
        isWhitelisted: whitelist.has(username),
      });
    } else {
      const isWhitelisted = whitelist.has(username);
      const entry = {
        ...profile,
        status: isWhitelisted ? 'whitelisted' : 'snake',
        isWhitelisted,
      };
      if (isWhitelisted) {
        whitelistedNonFollowers.push(entry);
      } else {
        snakes.push(entry);
      }
    }
  }

  for (const [username, profile] of followerMap.entries()) {
    if (!followingMap.has(username)) {
      fans.push({
        ...profile,
        status: 'fan',
        isWhitelisted: whitelist.has(username),
      });
    }
  }

  snakes.sort(sortByTimestampDescThenUsername);
  whitelistedNonFollowers.sort(sortByTimestampDescThenUsername);
  mutuals.sort(sortByTimestampDescThenUsername);
  fans.sort(sortByTimestampDescThenUsername);

  const followersCount = followerMap.size;
  const followingCount = followingMap.size;
  const ratio = followingCount > 0 ? Number((followersCount / followingCount).toFixed(2)) : followersCount;

  return {
    summary: {
      followersCount,
      followingCount,
      snakesCount: snakes.length,
      whitelistedCount: whitelistedNonFollowers.length,
      mutualsCount: mutuals.length,
      fansCount: fans.length,
      ratio,
      followBackRate:
        followingCount > 0 ? Math.round((mutuals.length / followingCount) * 100) : 0,
    },
    snakes,
    whitelistedNonFollowers,
    mutuals,
    fans,
  };
}

/**
 * Compare an older baseline snapshot against a newer current snapshot.
 * Detects "Fresh Snakes" — people who followed you initially and later unfollowed you!
 */
export function compareSnapshots(baselineSnapshot, currentSnapshot, whitelistUsernames = []) {
  const whitelist = new Set(whitelistUsernames.map((u) => u.toLowerCase()));

  const baseFollowers = toMap(baselineSnapshot.followers);
  const baseFollowing = toMap(baselineSnapshot.following);
  const currFollowers = toMap(currentSnapshot.followers);
  const currFollowing = toMap(currentSnapshot.following);

  const freshSnakes = [];
  const newFollowers = [];
  const youUnfollowed = [];
  const newFollowing = [];

  // People who followed you in baseline, no longer follow you in current
  for (const [username, baseProfile] of baseFollowers.entries()) {
    if (!currFollowers.has(username)) {
      const stillFollowingThem = currFollowing.has(username);
      const wasMutual = baseFollowing.has(username);
      const currFollowEntry = currFollowing.get(username);
      freshSnakes.push({
        ...baseProfile,
        avatarUrl: currFollowEntry?.avatarUrl || baseProfile.avatarUrl || null,
        stillFollowingThem,
        wasMutual,
        isWhitelisted: whitelist.has(username),
        status: stillFollowingThem ? 'betrayer_snake' : 'unfollowed_you',
      });
    }
  }

  // Prioritize active betrayers (people you still follow who unfollowed you)
  freshSnakes.sort((a, b) => {
    if (a.stillFollowingThem !== b.stillFollowingThem) {
      return a.stillFollowingThem ? -1 : 1;
    }
    if (a.wasMutual !== b.wasMutual) {
      return a.wasMutual ? -1 : 1;
    }
    return a.username.localeCompare(b.username);
  });

  // People who follow you now but didn't in baseline
  for (const [username, currProfile] of currFollowers.entries()) {
    if (!baseFollowers.has(username)) {
      newFollowers.push({
        ...currProfile,
        youFollowBack: currFollowing.has(username),
        status: 'new_follower',
      });
    }
  }

  // Accounts you unfollowed between baseline and current
  for (const [username, baseProfile] of baseFollowing.entries()) {
    if (!currFollowing.has(username)) {
      youUnfollowed.push({
        ...baseProfile,
        stillFollowsYou: currFollowers.has(username),
        status: 'you_unfollowed',
      });
    }
  }

  // Accounts you newly followed between baseline and current
  for (const [username, currProfile] of currFollowing.entries()) {
    if (!baseFollowing.has(username)) {
      newFollowing.push({
        ...currProfile,
        followsYouBack: currFollowers.has(username),
        status: 'new_following',
      });
    }
  }

  const currentAnalysis = analyzeSingleSnapshot(currentSnapshot, whitelistUsernames);

  return {
    baselineMeta: {
      id: baselineSnapshot._id || baselineSnapshot.id || 'baseline',
      label: baselineSnapshot.label,
      capturedAt: baselineSnapshot.capturedAt || baselineSnapshot.createdAt,
      followersCount: baseFollowers.size,
      followingCount: baseFollowing.size,
    },
    currentMeta: {
      id: currentSnapshot._id || currentSnapshot.id || 'current',
      label: currentSnapshot.label,
      capturedAt: currentSnapshot.capturedAt || currentSnapshot.createdAt,
      followersCount: currFollowers.size,
      followingCount: currFollowing.size,
    },
    diffSummary: {
      freshSnakesCount: freshSnakes.length,
      activeBetrayersCount: freshSnakes.filter((s) => s.stillFollowingThem).length,
      newFollowersCount: newFollowers.length,
      youUnfollowedCount: youUnfollowed.length,
      newFollowingCount: newFollowing.length,
      netFollowerChange: currFollowers.size - baseFollowers.size,
    },
    freshSnakes,
    newFollowers,
    youUnfollowed,
    newFollowing,
    currentAnalysis,
  };
}
