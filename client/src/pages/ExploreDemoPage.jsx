import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Search, Sparkles, UploadCloud } from 'lucide-react';
import { api } from '../api/client.js';
import { ProfileRow } from '../components/ProfileRow.jsx';
import { UploadDropzone } from '../components/UploadDropzone.jsx';
import { ExportGuideModal } from '../components/ExportGuideModal.jsx';

export function ExploreDemoPage() {
  const [mode, setMode] = useState('demo'); // 'demo' | 'upload'
  const [demoData, setDemoData] = useState(null);
  const [demoTab, setDemoTab] = useState('freshSnakes');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Guest ephemeral upload state
  const [files, setFiles] = useState([]);
  const [guestResult, setGuestResult] = useState(null);
  const [guestTab, setGuestTab] = useState('snakes');
  const [analyzing, setAnalyzing] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);

  useEffect(() => {
    let active = true;
    api
      .getGuestDemo()
      .then((res) => {
        if (active) setDemoData(res);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleGuestAnalyze = async () => {
    setAnalyzing(true);
    setError(null);
    try {
      const res = await api.analyzeGuestFiles(files);
      setGuestResult(res);
      setGuestTab('snakes');
    } catch (err) {
      setError(err.message);
    } finally {
      setAnalyzing(false);
    }
  };

  const activeDemoList = useMemo(() => {
    if (!demoData) return [];
    const comp = demoData.comparison;
    const raw =
      demoTab === 'freshSnakes'
        ? comp.freshSnakes
        : demoTab === 'allSnakes'
          ? comp.currentAnalysis.snakes
          : demoTab === 'mutuals'
            ? comp.currentAnalysis.mutuals
            : comp.currentAnalysis.fans;

    const q = search.trim().toLowerCase();
    if (!q) return raw;
    return raw.filter(
      (p) =>
        p.username.toLowerCase().includes(q) ||
        (p.displayName && p.displayName.toLowerCase().includes(q))
    );
  }, [demoData, demoTab, search]);

  const activeGuestList = useMemo(() => {
    if (!guestResult) return [];
    const a = guestResult.analysis;
    const raw =
      guestTab === 'snakes' ? a.snakes : guestTab === 'mutuals' ? a.mutuals : a.fans;
    const q = search.trim().toLowerCase();
    if (!q) return raw;
    return raw.filter(
      (p) =>
        p.username.toLowerCase().includes(q) ||
        (p.displayName && p.displayName.toLowerCase().includes(q))
    );
  }, [guestResult, guestTab, search]);

  return (
    <div className="container" style={{ paddingTop: 32 }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          gap: 16,
          flexWrap: 'wrap',
          marginBottom: 22,
        }}
      >
        <div>
          <span className="pill pill-emerald" style={{ marginBottom: 8 }}>
            Guest Sandbox &bull; No Sign-Up Required
          </span>
          <h1>Explore Insta Snake Finder 🐍</h1>
          <p style={{ color: 'var(--text-muted)', margin: '6px 0 0' }}>
            Inspect a real Initial-vs-Current snapshot comparison or test your own JSON files
            ephemerally.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`btn ${mode === 'demo' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => {
              setMode('demo');
              setError(null);
            }}
          >
            <Sparkles size={15} /> Sample Snake Diff
          </button>
          <button
            type="button"
            className={`btn ${mode === 'upload' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => {
              setMode('upload');
              setError(null);
            }}
          >
            <UploadCloud size={15} /> Test Your Own JSON
          </button>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {mode === 'demo' && (
        <>
          {loading ? (
            <div className="card">Loading interactive Snake Finder demo...</div>
          ) : (
            demoData && (
              <>
                <div className="alert alert-info">
                  Comparing <strong>{demoData.comparison.baselineMeta.label}</strong> vs{' '}
                  <strong>{demoData.comparison.currentMeta.label}</strong> for{' '}
                  <strong>@{demoData.accountHandle}</strong> — notice how close mutual friends
                  unfollowed quietly while you kept following them!
                </div>

                <div className="grid-4" style={{ marginBottom: 20 }}>
                  <div className="stat-card">
                    <div className="stat-label">🐍 Fresh Snakes (Unfollowed You)</div>
                    <div className="stat-value" style={{ color: 'var(--snake-red)' }}>
                      {demoData.comparison.diffSummary.freshSnakesCount}
                    </div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-label">Still Following Them</div>
                    <div className="stat-value" style={{ color: 'var(--amber)' }}>
                      {demoData.comparison.diffSummary.activeBetrayersCount}
                    </div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-label">Total Not Following Back</div>
                    <div className="stat-value">
                      {demoData.comparison.currentAnalysis.summary.snakesCount}
                    </div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-label">Current Mutuals</div>
                    <div className="stat-value" style={{ color: 'var(--emerald)' }}>
                      {demoData.comparison.currentAnalysis.summary.mutualsCount}
                    </div>
                  </div>
                </div>

                <div className="card">
                  <div className="tabs">
                    <button
                      type="button"
                      className={`tab-btn ${demoTab === 'freshSnakes' ? 'active' : ''}`}
                      onClick={() => setDemoTab('freshSnakes')}
                    >
                      🐍 Fresh Snakes ({demoData.comparison.freshSnakes.length})
                    </button>
                    <button
                      type="button"
                      className={`tab-btn ${demoTab === 'allSnakes' ? 'active' : ''}`}
                      onClick={() => setDemoTab('allSnakes')}
                    >
                      All Not Following Back ({demoData.comparison.currentAnalysis.snakes.length})
                    </button>
                    <button
                      type="button"
                      className={`tab-btn ${demoTab === 'mutuals' ? 'active' : ''}`}
                      onClick={() => setDemoTab('mutuals')}
                    >
                      Mutuals ({demoData.comparison.currentAnalysis.mutuals.length})
                    </button>
                    <button
                      type="button"
                      className={`tab-btn ${demoTab === 'fans' ? 'active' : ''}`}
                      onClick={() => setDemoTab('fans')}
                    >
                      Fans ({demoData.comparison.currentAnalysis.fans.length})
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
                        placeholder="Search username or name..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="profile-list">
                    {activeDemoList.length === 0 ? (
                      <div style={{ color: 'var(--text-muted)', padding: '18px 0' }}>
                        No profiles match this filter.
                      </div>
                    ) : (
                      activeDemoList.map((profile) => (
                        <ProfileRow key={profile.username} profile={profile} />
                      ))
                    )}
                  </div>
                </div>
              </>
            )
          )}
        </>
      )}

      {mode === 'upload' && (
        <div className="card">
          <h2 style={{ marginBottom: 6 }}>Quick Guest JSON Scan</h2>
          <p style={{ color: 'var(--text-muted)', marginTop: 0, marginBottom: 18 }}>
            Nothing is saved to the database in guest mode. Want to save manual snapshots and
            compare over time?{' '}
            <Link to="/auth?mode=register" style={{ color: 'var(--emerald)', fontWeight: 600 }}>
              Create a free account
            </Link>
            .
          </p>

          <UploadDropzone
            files={files}
            onFilesChange={setFiles}
            onOpenGuide={() => setGuideOpen(true)}
          />

          <div style={{ marginTop: 16 }}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleGuestAnalyze}
              disabled={analyzing || files.length === 0}
            >
              {analyzing ? 'Scanning JSON...' : 'Analyze Uploaded JSON'}
            </button>
          </div>

          {guestResult && (
            <div style={{ marginTop: 28 }}>
              <div className="grid-4" style={{ marginBottom: 18 }}>
                <div className="stat-card">
                  <div className="stat-label">Followers</div>
                  <div className="stat-value">{guestResult.analysis.summary.followersCount}</div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">Following</div>
                  <div className="stat-value">{guestResult.analysis.summary.followingCount}</div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">🐍 Not Following Back</div>
                  <div className="stat-value" style={{ color: 'var(--snake-red)' }}>
                    {guestResult.analysis.summary.snakesCount}
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">Mutuals</div>
                  <div className="stat-value" style={{ color: 'var(--emerald)' }}>
                    {guestResult.analysis.summary.mutualsCount}
                  </div>
                </div>
              </div>

              <div className="tabs">
                <button
                  type="button"
                  className={`tab-btn ${guestTab === 'snakes' ? 'active' : ''}`}
                  onClick={() => setGuestTab('snakes')}
                >
                  🐍 Not Following Back ({guestResult.analysis.snakes.length})
                </button>
                <button
                  type="button"
                  className={`tab-btn ${guestTab === 'mutuals' ? 'active' : ''}`}
                  onClick={() => setGuestTab('mutuals')}
                >
                  Mutuals ({guestResult.analysis.mutuals.length})
                </button>
                <button
                  type="button"
                  className={`tab-btn ${guestTab === 'fans' ? 'active' : ''}`}
                  onClick={() => setGuestTab('fans')}
                >
                  Fans ({guestResult.analysis.fans.length})
                </button>
              </div>

              <div className="profile-list">
                {activeGuestList.map((profile) => (
                  <ProfileRow key={profile.username} profile={profile} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <div
        className="card"
        style={{
          marginTop: 24,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 14,
        }}
      >
        <div>
          <h3 style={{ marginBottom: 4 }}>Ready to track your own Instagram snapshots manually?</h3>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
            Save Snapshot #1 today, upload Snapshot #2 next month, and catch every new unfollower.
          </div>
        </div>
        <Link to="/auth?mode=register" className="btn btn-primary">
          Start Free Account <ArrowRight size={15} />
        </Link>
      </div>

      <ExportGuideModal open={guideOpen} onClose={() => setGuideOpen(false)} />
    </div>
  );
}
