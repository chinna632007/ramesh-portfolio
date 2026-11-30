import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, KeyRound, Lock, ShieldCheck } from 'lucide-react';
import {
  hasPasscodeConfigured,
  isAdminAuthenticated,
  resetLocalPasscode,
  setupPasscode,
  verifyPasscode,
} from '../services/auth';
import { usePortfolio } from '../context/PortfolioContext';

export default function AdminLogin() {
  const navigate = useNavigate();
  const { showToast } = usePortfolio();
  const [configured, setConfigured] = useState(() => hasPasscodeConfigured());
  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (isAdminAuthenticated()) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      if (!configured) {
        if (passcode.trim().length < 4) {
          setError('Please choose a local passcode of at least 4 characters.');
          return;
        }
        if (passcode !== confirmPasscode) {
          setError('Passcodes do not match.');
          return;
        }
        const res = await setupPasscode(passcode);
        if (res.ok) {
          showToast('Local dashboard passcode created. Welcome!', 'success');
          navigate('/admin', { replace: true });
        } else {
          setError(res.error);
        }
      } else {
        const res = await verifyPasscode(passcode);
        if (res.ok) {
          showToast('Signed in to portfolio dashboard.', 'success');
          navigate('/admin', { replace: true });
        } else {
          setError(res.error);
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPasscode = () => {
    resetLocalPasscode();
    setConfigured(false);
    setPasscode('');
    setConfirmPasscode('');
    setError('');
    showToast('Local passcode cleared. Create a new passcode below.', 'info');
  };

  return (
    <div className="admin-login-shell">
      <div className="card admin-login-card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <Link to="/" className="btn btn-ghost btn-sm">
            <ArrowLeft size={15} />
            <span>Back to Portfolio</span>
          </Link>
          <span className="badge badge-accent">Local Dashboard</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
          <div className="fact-icon" aria-hidden="true">
            {configured ? <Lock size={20} /> : <ShieldCheck size={20} />}
          </div>
          <div>
            <h1 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '1.35rem' }}>
              {configured ? 'Dashboard Sign In' : 'First-Time Passcode Setup'}
            </h1>
            <p style={{ margin: '2px 0 0', fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
              {configured
                ? 'Enter your local passcode to customize your portfolio.'
                : 'Set a personal local passcode stored in this browser (no hardcoded password).'}
            </p>
          </div>
        </div>

        <div className="admin-alert admin-alert-warning" style={{ marginBottom: 20 }}>
          <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>Frontend-Only Security Notice:</strong> This portfolio has no backend server. A browser-side passcode is for basic personal convenience only and can be bypassed by inspecting browser storage or source code.
          </div>
        </div>

        <form onSubmit={handleSubmit} className="form-grid">
          <div className="field-group">
            <label htmlFor="admin-passcode" className="field-label">
              {configured ? 'Local Passcode' : 'Create Local Passcode (min 4 characters)'}
            </label>
            <input
              id="admin-passcode"
              type="password"
              required
              minLength={4}
              autoFocus
              className="field-input"
              placeholder={configured ? 'Enter passcode' : 'Choose a passcode'}
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
            />
          </div>

          {!configured && (
            <div className="field-group">
              <label htmlFor="admin-passcode-confirm" className="field-label">
                Confirm Local Passcode
              </label>
              <input
                id="admin-passcode-confirm"
                type="password"
                required
                minLength={4}
                className="field-input"
                placeholder="Re-enter passcode"
                value={confirmPasscode}
                onChange={(e) => setConfirmPasscode(e.target.value)}
              />
            </div>
          )}

          {error && (
            <div className="admin-alert admin-alert-danger" role="alert">
              <span>{error}</span>
            </div>
          )}

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            <KeyRound size={16} />
            <span>
              {submitting
                ? 'Checking...'
                : configured
                  ? 'Unlock Dashboard'
                  : 'Create Passcode & Enter'}
            </span>
          </button>
        </form>

        {configured && (
          <div style={{ marginTop: 18, textAlign: 'center' }}>
            <button
              type="button"
              onClick={handleResetPasscode}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--text-muted)',
                fontSize: '0.82rem',
                textDecoration: 'underline',
              }}
            >
              Forgot local passcode? Reset passcode on this browser
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
