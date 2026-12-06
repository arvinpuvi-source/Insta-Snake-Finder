import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export function AuthPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialMode = searchParams.get('mode') === 'login' ? 'login' : 'register';
  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const { login, register } = useAuth();
  const navigate = useNavigate();

  const toggleMode = (next) => {
    setMode(next);
    setSearchParams({ mode: next });
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      if (mode === 'register') {
        await register(name, email, password);
      } else {
        await login(email, password);
      }
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container" style={{ paddingTop: 48, maxWidth: 480 }}>
      <div className="card">
        <div style={{ textAlign: 'center', marginBottom: 20 }}>
          <span className="pill pill-emerald" style={{ marginBottom: 10 }}>
            <ShieldCheck size={13} /> Authorized Accounts Only
          </span>
          <h2>{mode === 'register' ? 'Create Your Account' : 'Welcome Back'}</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', margin: '6px 0 0' }}>
            {mode === 'register'
              ? 'Save manual Instagram JSON snapshots and track unfollowers over time.'
              : 'Sign in to access your saved Instagram snapshots.'}
          </p>
        </div>

        <div className="tabs" style={{ justifyContent: 'center' }}>
          <button
            type="button"
            className={`tab-btn ${mode === 'register' ? 'active' : ''}`}
            onClick={() => toggleMode('register')}
          >
            Sign Up Free
          </button>
          <button
            type="button"
            className={`tab-btn ${mode === 'login' ? 'active' : ''}`}
            onClick={() => toggleMode('login')}
          >
            Sign In
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          {mode === 'register' && (
            <div className="field">
              <label htmlFor="auth-name">Your Name</label>
              <input
                id="auth-name"
                className="input"
                type="text"
                required
                minLength={2}
                placeholder="Alex Morgan"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
          )}

          <div className="field">
            <label htmlFor="auth-email">Email Address</label>
            <input
              id="auth-email"
              className="input"
              type="email"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="auth-password">Password</label>
            <input
              id="auth-password"
              className="input"
              type="password"
              required
              minLength={mode === 'register' ? 8 : 1}
              placeholder={mode === 'register' ? 'At least 8 characters' : 'Your password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: 6 }}
            disabled={busy}
          >
            {busy
              ? 'Please wait...'
              : mode === 'register'
                ? 'Create Free Account'
                : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}
