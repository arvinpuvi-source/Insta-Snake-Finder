import React, { useState } from 'react';
import { ExternalLink, Shield, ShieldOff } from 'lucide-react';

function getInitials(username) {
  const clean = (username || '?').replace(/[^a-zA-Z0-9]/g, '');
  return (clean.slice(0, 2) || '?').toUpperCase();
}

function formatUnixDate(ts) {
  if (!ts) return null;
  try {
    return new Date(ts * 1000).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return null;
  }
}

function renderBadges(profile) {
  const badges = [];
  if (profile.status === 'betrayer_snake') {
    badges.push(
      <span key="betrayer" className="pill pill-red">
        🐍 Unfollowed You (Still Following)
      </span>
    );
  } else if (profile.status === 'unfollowed_you') {
    badges.push(
      <span key="unfollowed" className="pill pill-amber">
        Unfollowed You
      </span>
    );
  } else if (profile.status === 'snake') {
    badges.push(
      <span key="snake" className="pill pill-red">
        🐍 Not Following Back
      </span>
    );
  } else if (profile.status === 'whitelisted') {
    badges.push(
      <span key="safe" className="pill pill-blue">
        <Shield size={11} /> Safe-Listed
      </span>
    );
  } else if (profile.status === 'mutual') {
    badges.push(
      <span key="mutual" className="pill pill-emerald">
        Mutual Friend
      </span>
    );
  } else if (profile.status === 'fan') {
    badges.push(
      <span key="fan" className="pill pill-blue">
        Follows You
      </span>
    );
  } else if (profile.status === 'new_follower') {
    badges.push(
      <span key="newf" className="pill pill-emerald">
        New Follower
      </span>
    );
  } else if (profile.status === 'you_unfollowed') {
    badges.push(
      <span key="youunf" className="pill pill-muted">
        You Unfollowed
      </span>
    );
  }

  if (profile.wasMutual && profile.status === 'betrayer_snake') {
    badges.push(
      <span key="wasmut" className="pill pill-amber">
        Was Mutual Before
      </span>
    );
  }

  return badges;
}

export function ProfileRow({
  profile,
  showWhitelistAction = false,
  onToggleWhitelist,
  whitelistLoading = false,
}) {
  const [imgError, setImgError] = useState(false);
  const showAvatarImg = Boolean(profile.avatarUrl && !imgError);
  const formattedDate = formatUnixDate(profile.timestamp);

  return (
    <div className="profile-row">
      <div className="profile-main">
        {showAvatarImg ? (
          <img
            src={profile.avatarUrl}
            alt={`@${profile.username} avatar`}
            className="avatar"
            onError={() => setImgError(true)}
            loading="lazy"
          />
        ) : (
          <div className="avatar-fallback" title="Profile picture unavailable in JSON export">
            {getInitials(profile.username)}
          </div>
        )}

        <div className="profile-meta">
          <div className="profile-username">
            <span>@{profile.username}</span>
            {profile.displayName && (
              <span style={{ color: 'var(--text-muted)', fontWeight: 500, fontSize: '0.86rem' }}>
                {profile.displayName}
              </span>
            )}
            {renderBadges(profile)}
          </div>

          <div className="profile-sub">
            {formattedDate && <span>Recorded: {formattedDate}</span>}
            {!profile.avatarUrl && (
              <span style={{ color: 'var(--text-dim)' }}>Avatar not included in IG JSON</span>
            )}
          </div>
        </div>
      </div>

      <div className="profile-actions">
        {showWhitelistAction && onToggleWhitelist && (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onToggleWhitelist(profile)}
            disabled={whitelistLoading}
            title={
              profile.isWhitelisted
                ? 'Remove from Safe-List'
                : 'Mark as Safe-Listed (e.g. celebrity/brand)'
            }
          >
            {profile.isWhitelisted ? (
              <>
                <ShieldOff size={13} /> Un-Safe-List
              </>
            ) : (
              <>
                <Shield size={13} /> Safe-List
              </>
            )}
          </button>
        )}

        <a
          href={profile.profileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-secondary btn-sm"
        >
          View Profile <ExternalLink size={13} />
        </a>
      </div>
    </div>
  );
}
