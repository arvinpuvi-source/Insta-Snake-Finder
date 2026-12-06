import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Download, Search } from 'lucide-react';
import { api } from '../api/client.js';
import { ProfileRow } from '../components/ProfileRow.jsx';

export function AnalysisPage({ mode }) {
  const { snapshotId, accountId, baselineId, currentId } = useParams();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [payload, setPayload] = useState(null);
  const [activeTab, setActiveTab] = useState(mode === 'compare' ? 'freshSnakes' : 'snakes');
  const [search, setSearch] = useState('');
  const [whitelistBusy, setWhitelistBusy] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (mode === 'compare') {
        const res = await api.compareSnapshots({ accountId, baselineId, currentId });
        setPayload(res);
      } else {
        const res = await api.getSnapshotAnalysis(snapshotId);
        setPayload(res);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [mode, snapshotId, accountId, baselineId, currentId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleToggleWhitelist = async (profile) => {
    const targetAccountId = payload?.account?.id || accountId;
    if (!targetAccountId) return;

    setWhitelistBusy(true);
    try {
      if (profile.isWhitelisted) {
        await api.removeWhitelist(targetAccountId, profile.username);
      } else {
        await api.addWhitelist(targetAccountId, {
          username: profile.username,
          reason: 'Safe-listed via analysis',
        });
      }
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setWhitelistBusy(false);
    }
  };

  const handleExport = async (format) => {
    const targetSnapshotId = mode === 'compare' ? currentId : snapshotId;
    try {
      await api.downloadExport(targetSnapshotId, format);
    } catch (err) {
      setError(err.message);
    }
  };

  const analysis = useMemo(() => {
    if (!payload) return null;
    return mode === 'compare' ? payload.comparison.currentAnalysis : payload.analysis;
  }, [payload, mode]);

  const activeList = useMemo(() => {
    if (!payload || !analysis) return [];
    let raw = [];
    if (mode === 'compare') {
      const comp = payload.comparison;
      if (activeTab === 'freshSnakes') raw = comp.freshSnakes;
      else if (activeTab === 'newFollowers') raw = comp.newFollowers;
      else if (activeTab === 'youUnfollowed') raw = comp.youUnfollowed;
      else if (activeTab === 'snakes') raw = analysis.snakes;
      else if (activeTab === 'mutuals') raw = analysis.mutuals;
      else if (activeTab === 'fans') raw = analysis.fans;
      else if (activeTab === 'whitelisted') raw = analysis.whitelistedNonFollowers;
    } else {
      if (activeTab === 'snakes') raw = analysis.snakes;
      else if (activeTab === 'mutuals') raw = analysis.mutuals;
      else if (activeTab === 'fans') raw = analysis.fans;
      else if (activeTab === 'whitelisted') raw = analysis.whitelistedNonFollowers;
    }

    const q = search.trim().toLowerCase();
    if (!q) return raw;
    return raw.filter(
      (p) =>
        p.username.toLowerCase().includes(q) ||
        (p.displayName && p.displayName.toLowerCase().includes(q))
    );
  }, [payload, analysis, mode, activeTab, search]);

  return (
    <div className="container" style={{ paddingTop: 28 }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 12,
          flexWrap: 'wrap',
          marginBottom: 18,
        }}
      >
        <Link to="/dashboard" className="btn btn-secondary btn-sm">
          <ArrowLeft size={14} /> Back to Dashboard
        </Link>

        {payload && (
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => handleExport('csv')}
            >
              <Download size={14} /> Export CSV
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => handleExport('json')}
            >
              <Download size={14} /> Export JSON
            </button>
          </div>
        )}
      </div>

      {loading && <div className="card">Analyzing Instagram relationships...</div>}
      {error && <div className="alert alert-error">{error}</div>}

      {!loading && payload && analysis && (
        <>
          <div style={{ marginBottom: 18 }}>
            <span className="pill pill-emerald" style={{ marginBottom: 8 }}>
              @{payload.account?.handle || 'account'}
            </span>
            {mode === 'compare' ? (
              <>
                <h1>
                  Snake Diff: {payload.comparison.baselineMeta.label} &rarr;{' '}
                  {payload.comparison.currentMeta.label}
                </h1>
                <p style={{ color: 'var(--text-muted)', margin: '6px 0 0' }}>
                  Showing everyone who unfollowed you between these two manual snapshots.
                </p>
              </>
            ) : (
              <>
                <h1>{payload.snapshot.label}</h1>
                <p style={{ color: 'var(--text-muted)', margin: '6px 0 0' }}>
                  Captured {new Date(payload.snapshot.capturedAt).toLocaleString()}
                  {payload.snapshot.notes ? ` • ${payload.snapshot.notes}` : ''}
                </p>
              </>
            )}
          </div>

          {mode === 'compare' ? (
            <div className="grid-4" style={{ marginBottom: 20 }}>
              <div className="stat-card">
                <div className="stat-label">🐍 Fresh Snakes (Unfollowed You)</div>
                <div className="stat-value" style={{ color: 'var(--snake-red)' }}>
                  {payload.comparison.diffSummary.freshSnakesCount}
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-label">You Still Follow Them</div>
                <div className="stat-value" style={{ color: 'var(--amber)' }}>
                  {payload.comparison.diffSummary.activeBetrayersCount}
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-label">New Followers Gained</div>
                <div className="stat-value" style={{ color: 'var(--emerald)' }}>
                  +{payload.comparison.diffSummary.newFollowersCount}
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Current Not-Following-Back</div>
                <div className="stat-value">{analysis.summary.snakesCount}</div>
              </div>
            </div>
          ) : (
            <div className="grid-4" style={{ marginBottom: 20 }}>
              <div className="stat-card">
                <div className="stat-label">Followers</div>
                <div className="stat-value">{analysis.summary.followersCount}</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Following</div>
                <div className="stat-value">{analysis.summary.followingCount}</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">🐍 Not Following Back</div>
                <div className="stat-value" style={{ color: 'var(--snake-red)' }}>
                  {analysis.summary.snakesCount}
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Mutual Friends</div>
                <div className="stat-value" style={{ color: 'var(--emerald)' }}>
                  {analysis.summary.mutualsCount}
                </div>
              </div>
            </div>
          )}

          <div className="card">
            <div className="tabs">
              {mode === 'compare' && (
                <button
                  type="button"
                  className={`tab-btn ${activeTab === 'freshSnakes' ? 'active' : ''}`}
                  onClick={() => setActiveTab('freshSnakes')}
                >
                  🐍 Fresh Snakes ({payload.comparison.freshSnakes.length})
                </button>
              )}
              <button
                type="button"
                className={`tab-btn ${activeTab === 'snakes' ? 'active' : ''}`}
                onClick={() => setActiveTab('snakes')}
              >
                Not Following Back ({analysis.snakes.length})
              </button>
              <button
                type="button"
                className={`tab-btn ${activeTab === 'mutuals' ? 'active' : ''}`}
                onClick={() => setActiveTab('mutuals')}
              >
                Mutuals ({analysis.mutuals.length})
              </button>
              <button
                type="button"
                className={`tab-btn ${activeTab === 'fans' ? 'active' : ''}`}
                onClick={() => setActiveTab('fans')}
              >
                Fans ({analysis.fans.length})
              </button>
              {mode === 'compare' && (
                <button
                  type="button"
                  className={`tab-btn ${activeTab === 'newFollowers' ? 'active' : ''}`}
                  onClick={() => setActiveTab('newFollowers')}
                >
                  New Followers ({payload.comparison.newFollowers.length})
                </button>
              )}
              <button
                type="button"
                className={`tab-btn ${activeTab === 'whitelisted' ? 'active' : ''}`}
                onClick={() => setActiveTab('whitelisted')}
              >
                Safe-Listed ({analysis.whitelistedNonFollowers.length})
              </button>
            </div>

            <div className="field" style={{ maxWidth: 360 }}>
              <div style={{ position: 'relative' }}>
                <Search
                  size={15}
                  style={{
                    position: 'absolute',
                    left: 12,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--text-dim)',
                  }}
                />
                <input
                  className="input"
                  style={{ paddingLeft: 36 }}
                  placeholder="Search @username or name..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            <div className="profile-list">
              {activeList.length === 0 ? (
                <div style={{ color: 'var(--text-muted)', padding: '16px 0' }}>
                  No accounts found in this category.
                </div>
              ) : (
                activeList.map((profile) => (
                  <ProfileRow
                    key={profile.username}
                    profile={profile}
                    showWhitelistAction={
                      activeTab === 'snakes' ||
                      activeTab === 'whitelisted' ||
                      activeTab === 'freshSnakes'
                    }
                    onToggleWhitelist={handleToggleWhitelist}
                    whitelistLoading={whitelistBusy}
                  />
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
