import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  FileJson,
  GitCompare,
  Lock,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { DeveloperProfile } from '../components/DeveloperProfile.jsx';

export function LandingPage() {
  const { isAuthenticated } = useAuth();

  return (
    <div>
      <section className="hero container">
        <span className="pill pill-emerald">
          <ShieldCheck size={14} /> 100% Password-Free &bull; Official Instagram JSON Analysis
        </span>

        <h1>
          Spot the <span style={{ color: 'var(--emerald)' }}>Snakes</span> Who Followed You First,
          Then Quietly Unfollowed.
        </h1>

        <p>
          You followed them back. They followed you in the initial phase — then silently unfollowed
          later. Upload your official Instagram JSON export, save manual snapshots over time, and
          uncover every one-sided follow and silent unfollower in seconds.
        </p>

        <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
          <Link to="/explore" className="btn btn-primary">
            Explore Live Snake Demo <ArrowRight size={16} />
          </Link>
          {isAuthenticated ? (
            <Link to="/dashboard" className="btn btn-secondary">
              Go to My Dashboard
            </Link>
          ) : (
            <Link to="/auth?mode=register" className="btn btn-secondary">
              Create Free Account
            </Link>
          )}
        </div>
      </section>

      <section className="container" style={{ marginTop: 12 }}>
        <div className="grid-3">
          <div className="card">
            <div className="pill pill-emerald" style={{ marginBottom: 12 }}>
              <FileJson size={14} /> Step 1 &bull; Official JSON
            </div>
            <h3 style={{ marginBottom: 8 }}>Upload Your IG Export</h3>
            <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '0.93rem' }}>
              Drop <code>followers_1.json</code> and <code>following.json</code> from Meta Accounts
              Center. Supports split follower files and all recent Instagram JSON schemas.
            </p>
          </div>

          <div className="card">
            <div className="pill pill-amber" style={{ marginBottom: 12 }}>
              <GitCompare size={14} /> Step 2 &bull; Manual Snapshots
            </div>
            <h3 style={{ marginBottom: 8 }}>Compare Initial vs Later</h3>
            <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '0.93rem' }}>
              Save manual snapshots whenever you check in. Compare Snapshot A vs Snapshot B to
              catch former mutuals who unfollowed while you still follow them.
            </p>
          </div>

          <div className="card">
            <div className="pill pill-blue" style={{ marginBottom: 12 }}>
              <Users size={14} /> Step 3 &bull; Clear Profiles
            </div>
            <h3 style={{ marginBottom: 8 }}>Username, Avatar &amp; Link</h3>
            <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '0.93rem' }}>
              Inspect every account with its username, profile picture (where available), direct
              Instagram link, and Safe-List tagging so brands never clutter your results.
            </p>
          </div>
        </div>
      </section>

      <section className="container" style={{ marginTop: 34 }}>
        <div
          className="card"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 20,
            flexWrap: 'wrap',
            borderColor: 'var(--border-strong)',
            background:
              'linear-gradient(135deg, rgba(34, 197, 94, 0.08), rgba(18, 28, 25, 0.96))',
          }}
        >
          <div style={{ maxWidth: 640 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
              <Lock size={16} color="var(--emerald)" />
              <strong style={{ color: '#86efac', fontSize: '0.9rem' }}>
                Built for Real-World Account Safety
              </strong>
            </div>
            <h2 style={{ marginBottom: 6 }}>Never risk your Instagram account with shady logins.</h2>
            <p style={{ color: 'var(--text-muted)', margin: 0 }}>
              Third-party apps that ask for your IG password trigger locks and bans. Insta Snake
              Finder works strictly from authorized JSON data exports — safe, manual, and free to
              use.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <Link to="/explore" className="btn btn-primary">
              Try Guest Sandbox <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>
      <DeveloperProfile />
    </div>
  );
}
