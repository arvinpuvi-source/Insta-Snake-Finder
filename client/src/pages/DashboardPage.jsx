import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Camera,
  GitCompare,
  Plus,
  ShieldCheck,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { UploadDropzone } from '../components/UploadDropzone.jsx';
import { ExportGuideModal } from '../components/ExportGuideModal.jsx';

export function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [accounts, setAccounts] = useState([]);
  const [selectedAccountId, setSelectedAccountId] = useState('');
  const [snapshots, setSnapshots] = useState([]);
  const [loadingAccounts, setLoadingAccounts] = useState(true);
  const [loadingSnapshots, setLoadingSnapshots] = useState(false);

  // Add account form
  const [showAddAccount, setShowAddAccount] = useState(false);
  const [newHandle, setNewHandle] = useState('');
  const [newLabel, setNewLabel] = useState('');
  const [accessRole, setAccessRole] = useState('owner');
  const [attested, setAttested] = useState(true);
  const [addingAccount, setAddingAccount] = useState(false);

  // Upload snapshot form
  const [snapLabel, setSnapLabel] = useState('');
  const [snapNotes, setSnapNotes] = useState('');
  const [snapFiles, setSnapFiles] = useState([]);
  const [uploadingSnap, setUploadingSnap] = useState(false);

  // Compare selector
  const [baselineId, setBaselineId] = useState('');
  const [currentId, setCurrentId] = useState('');

  const [guideOpen, setGuideOpen] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const loadAccounts = useCallback(async () => {
    setLoadingAccounts(true);
    try {
      const res = await api.getAccounts();
      setAccounts(res.accounts);
      setSelectedAccountId((prev) => {
        if (prev && res.accounts.some((a) => a.id === prev)) return prev;
        return res.accounts[0]?.id || '';
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingAccounts(false);
    }
  }, []);

  const loadSnapshots = useCallback(async (accountId) => {
    if (!accountId) {
      setSnapshots([]);
      return;
    }
    setLoadingSnapshots(true);
    try {
      const res = await api.getSnapshots(accountId);
      setSnapshots(res.snapshots);
      if (res.snapshots.length >= 2) {
        setCurrentId(res.snapshots[0].id);
        setBaselineId(res.snapshots[1].id);
      } else {
        setCurrentId(res.snapshots[0]?.id || '');
        setBaselineId('');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingSnapshots(false);
    }
  }, []);

  useEffect(() => {
    loadAccounts();
  }, [loadAccounts]);

  useEffect(() => {
    loadSnapshots(selectedAccountId);
  }, [selectedAccountId, loadSnapshots]);

  const handleAddAccount = async (e) => {
    e.preventDefault();
    setAddingAccount(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await api.createAccount({
        handle: newHandle,
        displayLabel: newLabel,
        accessRole,
        ownershipAttested: attested,
      });
      setNewHandle('');
      setNewLabel('');
      setShowAddAccount(false);
      setSuccess(`Authorized account @${res.account.handle} added.`);
      await loadAccounts();
      setSelectedAccountId(res.account.id);
    } catch (err) {
      setError(err.message);
    } finally {
      setAddingAccount(false);
    }
  };

  const handleDeleteAccount = async (acc) => {
    if (!window.confirm(`Remove @${acc.handle} and all its saved snapshots?`)) return;
    setError(null);
    try {
      await api.deleteAccount(acc.id);
      setSuccess(`Removed @${acc.handle}.`);
      await loadAccounts();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleUploadSnapshot = async (e) => {
    e.preventDefault();
    if (!selectedAccountId) return;
    setUploadingSnap(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await api.uploadSnapshot({
        accountId: selectedAccountId,
        label: snapLabel,
        notes: snapNotes,
        files: snapFiles,
      });
      setSnapLabel('');
      setSnapNotes('');
      setSnapFiles([]);
      setSuccess(`Saved snapshot "${res.snapshot.label}".`);
      await Promise.all([loadSnapshots(selectedAccountId), loadAccounts()]);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploadingSnap(false);
    }
  };

  const handleDeleteSnapshot = async (snap) => {
    if (!window.confirm(`Delete snapshot "${snap.label}"?`)) return;
    setError(null);
    try {
      await api.deleteSnapshot(snap.id);
      setSuccess(`Deleted snapshot "${snap.label}".`);
      await Promise.all([loadSnapshots(selectedAccountId), loadAccounts()]);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRunCompare = () => {
    if (!baselineId || !currentId || baselineId === currentId) {
      setError('Please select two different snapshots to compare.');
      return;
    }
    navigate(`/analysis/compare/${selectedAccountId}/${baselineId}/${currentId}`);
  };

  const selectedAccount = accounts.find((a) => a.id === selectedAccountId);

  return (
    <div className="container" style={{ paddingTop: 30 }}>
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
            <ShieldCheck size={13} /> Owner Workspace
          </span>
          <h1>Snake Finder Dashboard 🐍</h1>
          <p style={{ color: 'var(--text-muted)', margin: '4px 0 0' }}>
            Welcome, {user?.name}. Manage authorized Instagram accounts and manual JSON snapshots.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => setShowAddAccount((s) => !s)}
        >
          <UserPlus size={16} /> Add Authorized IG Account
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {showAddAccount && (
        <form className="card" style={{ marginBottom: 22 }} onSubmit={handleAddAccount}>
          <h3 style={{ marginBottom: 14 }}>Register Authorized Instagram Account</h3>
          <div className="grid-3">
            <div className="field">
              <label htmlFor="ig-handle">Instagram Handle</label>
              <input
                id="ig-handle"
                className="input"
                required
                placeholder="e.g. alex_m (without @)"
                value={newHandle}
                onChange={(e) => setNewHandle(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="ig-label">Display Label (Optional)</label>
              <input
                id="ig-label"
                className="input"
                placeholder="Personal / Creator Page"
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="ig-role">Account Access Role</label>
              <select
                id="ig-role"
                className="select"
                value={accessRole}
                onChange={(e) => setAccessRole(e.target.value)}
              >
                <option value="owner">Account Owner</option>
                <option value="authorized_manager">Authorized Account Manager</option>
              </select>
            </div>
          </div>

          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              fontSize: '0.88rem',
              color: 'var(--text-muted)',
              marginBottom: 16,
              cursor: 'pointer',
            }}
          >
            <input
              type="checkbox"
              checked={attested}
              onChange={(e) => setAttested(e.target.checked)}
              required
            />
            I confirm I am the owner or authorized to upload and analyze official JSON exports for
            this account.
          </label>

          <div style={{ display: 'flex', gap: 10 }}>
            <button type="submit" className="btn btn-primary" disabled={addingAccount}>
              {addingAccount ? 'Adding...' : 'Save Account'}
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setShowAddAccount(false)}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {loadingAccounts ? (
        <div className="card">Loading your authorized accounts...</div>
      ) : accounts.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 42 }}>
          <h2 style={{ marginBottom: 8 }}>Add Your First Authorized Instagram Account</h2>
          <p style={{ color: 'var(--text-muted)', maxWidth: 520, margin: '0 auto 18px' }}>
            Start by registering the Instagram handle you own or manage, then upload your official
            followers and following JSON files as your first manual snapshot.
          </p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setShowAddAccount(true)}
          >
            <Plus size={16} /> Add Instagram Handle
          </button>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 22 }}>
          {/* Account Switcher */}
          <div className="card">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 12,
                flexWrap: 'wrap',
              }}
            >
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.88rem', fontWeight: 600 }}>
                  Authorized Accounts ({accounts.length}):
                </span>
                {accounts.map((acc) => (
                  <button
                    key={acc.id}
                    type="button"
                    className={`tab-btn ${acc.id === selectedAccountId ? 'active' : ''}`}
                    onClick={() => setSelectedAccountId(acc.id)}
                  >
                    @{acc.handle}
                    <span className="pill pill-muted" style={{ padding: '2px 7px' }}>
                      {acc.snapshotCount}
                    </span>
                  </button>
                ))}
              </div>

              {selectedAccount && (
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => handleDeleteAccount(selectedAccount)}
                >
                  <Trash2 size={13} /> Remove @{selectedAccount.handle}
                </button>
              )}
            </div>
          </div>

          <div className="grid-2">
            {/* Manual Snapshot Upload */}
            <form className="card" onSubmit={handleUploadSnapshot}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                <Camera size={18} color="var(--emerald)" /> Upload Manual Snapshot
              </h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', margin: '0 0 14px' }}>
                Saving to <strong>@{selectedAccount?.handle}</strong> ({snapshots.length}{' '}
                saved)
              </p>

              <div className="field">
                <label htmlFor="snap-label">Snapshot Name</label>
                <input
                  id="snap-label"
                  className="input"
                  required
                  placeholder="e.g. Initial Phase — Jan 2026"
                  value={snapLabel}
                  onChange={(e) => setSnapLabel(e.target.value)}
                />
              </div>

              <div className="field">
                <label htmlFor="snap-notes">Notes (Optional)</label>
                <input
                  id="snap-notes"
                  className="input"
                  placeholder="Before college fest / clean-up check"
                  value={snapNotes}
                  onChange={(e) => setSnapNotes(e.target.value)}
                />
              </div>

              <UploadDropzone
                files={snapFiles}
                onFilesChange={setSnapFiles}
                onOpenGuide={() => setGuideOpen(true)}
              />

              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: '100%', marginTop: 16 }}
                disabled={uploadingSnap || snapFiles.length === 0}
              >
                {uploadingSnap ? 'Parsing & Saving Snapshot...' : 'Save Manual Snapshot'}
              </button>
            </form>

            {/* Compare Snapshots (Snake Diff) */}
            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  <GitCompare size={18} color="var(--amber)" /> Snake Diff Comparison
                </h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', margin: 0 }}>
                  Compare an earlier snapshot (Initial Phase) against a newer snapshot to catch
                  friends who unfollowed you after you followed them back.
                </p>
              </div>

              {snapshots.length < 2 ? (
                <div className="card-subtle" style={{ color: 'var(--text-muted)' }}>
                  Upload at least <strong>2 manual snapshots</strong> for @{selectedAccount?.handle}{' '}
                  to run a time-based Snake Diff comparison.
                </div>
              ) : (
                <>
                  <div className="field">
                    <label htmlFor="baseline-select">Initial / Baseline Snapshot</label>
                    <select
                      id="baseline-select"
                      className="select"
                      value={baselineId}
                      onChange={(e) => setBaselineId(e.target.value)}
                    >
                      {snapshots.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.label} ({new Date(s.capturedAt).toLocaleDateString()})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="field">
                    <label htmlFor="current-select">Later / Current Snapshot</label>
                    <select
                      id="current-select"
                      className="select"
                      value={currentId}
                      onChange={(e) => setCurrentId(e.target.value)}
                    >
                      {snapshots.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.label} ({new Date(s.capturedAt).toLocaleDateString()})
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handleRunCompare}
                  >
                    Find Snakes Between Snapshots 🐍
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Saved Snapshot History */}
          <div className="card">
            <h3 style={{ marginBottom: 14 }}>
              Manual Snapshot History — @{selectedAccount?.handle}
            </h3>

            {loadingSnapshots ? (
              <div style={{ color: 'var(--text-muted)' }}>Loading snapshots...</div>
            ) : snapshots.length === 0 ? (
              <div style={{ color: 'var(--text-muted)' }}>
                No snapshots saved yet. Upload your Instagram JSON files on the left!
              </div>
            ) : (
              <div className="profile-list">
                {snapshots.map((snap) => (
                  <div key={snap.id} className="profile-row">
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '1rem' }}>{snap.label}</div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.84rem', marginTop: 2 }}>
                        Captured {new Date(snap.capturedAt).toLocaleString()}
                        {snap.notes ? ` • ${snap.notes}` : ''}
                      </div>
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
                        <span className="pill pill-muted">
                          {snap.summary?.followersCount ?? 0} Followers
                        </span>
                        <span className="pill pill-muted">
                          {snap.summary?.followingCount ?? 0} Following
                        </span>
                        <span className="pill pill-red">
                          🐍 {snap.summary?.snakesCount ?? 0} Not Following Back
                        </span>
                        <span className="pill pill-emerald">
                          {snap.summary?.mutualsCount ?? 0} Mutuals
                        </span>
                      </div>
                    </div>

                    <div className="profile-actions">
                      <Link to={`/analysis/snapshot/${snap.id}`} className="btn btn-primary btn-sm">
                        Inspect Snapshot
                      </Link>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDeleteSnapshot(snap)}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <ExportGuideModal open={guideOpen} onClose={() => setGuideOpen(false)} />
    </div>
  );
}
