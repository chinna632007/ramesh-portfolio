import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, KeyRound, Lock, Shield } from 'lucide-react';
import { loginAdmin } from '../services/api';
import { usePortfolio } from '../context/PortfolioContext';

export default function AdminLogin() {
  const navigate = useNavigate();
  const { adminUser, refreshAuth, showToast } = usePortfolio();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [warning, setWarning] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // If already authenticated via server session cookie, redirect to /admin
  if (adminUser) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setWarning('');
    setSubmitting(true);

    try {
      const res = await loginAdmin({ username: username.trim(), password });
      if (res.ok) {
        await refreshAuth();
        showToast('Signed in to owner dashboard.', 'success');
        navigate('/admin', { replace: true });
      } else {
        setError(res.error || 'Authentication failed. Please verify your credentials.');
      }
    } catch (err) {
      setError(err.message || 'An unexpected error occurred during sign-in.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="admin-login-shell">
      <div className="card admin-login-card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <Link to="/" className="btn btn-ghost btn-sm">
            <ArrowLeft size={15} />
            <span>Back to Portfolio</span>
          </Link>
          <span className="badge badge-accent">Owner Access</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          <div className="fact-icon" aria-hidden="true">
            <Shield size={20} />
          </div>
          <div>
            <h1 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '1.35rem' }}>
              Owner Sign In
            </h1>
            <p style={{ margin: '2px 0 0', fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
              Server-authenticated session with HTTP-only cookies and owner allowlist.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="form-grid">
          <div className="field-group">
            <label htmlFor="admin-user" className="field-label">
              Owner Username or Email
            </label>
            <input
              id="admin-user"
              type="text"
              required
              autoFocus
              className="field-input"
              placeholder="e.g. admin or dasariramesh372007@gmail.com"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>

          <div className="field-group">
            <label htmlFor="admin-pass" className="field-label">
              Owner Password
            </label>
            <input
              id="admin-pass"
              type="password"
              required
              className="field-input"
              placeholder="Enter owner password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && (
            <div className="admin-alert admin-alert-danger" role="alert">
              <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{error}</span>
            </div>
          )}

          {warning && (
            <div className="admin-alert admin-alert-warning" role="alert">
              <span>{warning}</span>
            </div>
          )}

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            <KeyRound size={16} />
            <span>{submitting ? 'Verifying session...' : 'Sign In to Dashboard'}</span>
          </button>
        </form>

        <div style={{ marginTop: 24, fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
          Sign-in is disabled until the owner identity, password hash, and session secret are configured on the server.
        </div>
      </div>
    </div>
  );
}
