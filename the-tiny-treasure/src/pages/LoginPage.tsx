import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ChevronRight, Eye, EyeOff, Lock } from 'lucide-react';
import { BRAND } from '../config/brand';
import { useStore } from '../context/StoreContext';
import { DEMO_HINTS } from '../services/authPlane';
import { applySeo } from '../services/seo';

export const LoginPage: React.FC = () => {
  const { authUser, loginUser } = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from || '/account';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});

  const [resetMode, setResetMode] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetSent, setResetSent] = useState(false);

  useEffect(() => {
    applySeo({
      title: `Sign In — ${BRAND.name}`,
      description: 'Sign in to your customer account to view saved jewelry and WhatsApp order inquiries.',
      canonicalPath: '/login',
      noIndex: true,
    });
  }, []);

  useEffect(() => {
    if (authUser) navigate(from, { replace: true });
  }, [authUser, from, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const errs: { email?: string; password?: string } = {};
    if (!email.trim() || !/\S+@\S+\.\S+/.test(email)) errs.email = 'Please enter a valid email address.';
    if (password.length < 6) errs.password = 'Password must be at least 6 characters.';
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setLoading(true);
    const res = await loginUser(email, password, remember);
    setLoading(false);
    if (!res.ok) {
      setError(res.error ?? 'Unable to sign in.');
      return;
    }
    navigate(from, { replace: true });
  };

  const handleReset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetEmail.trim() || !/\S+@\S+\.\S+/.test(resetEmail)) return;
    setResetSent(true);
  };

  return (
    <div>
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <div className="container">
          <ol className="breadcrumb-list">
            <li><Link to="/">Home</Link></li>
            <li><ChevronRight size={13} /></li>
            <li><Link to="/account">Account</Link></li>
            <li><ChevronRight size={13} /></li>
            <li className="breadcrumb-current">Sign In</li>
          </ol>
        </div>
      </nav>

      <div className="auth-wrapper">
        <div className="auth-card">
          <span className="section-eyebrow">Customer Portal</span>
          <h1>{resetMode ? 'Reset Password' : 'Welcome Back'}</h1>
          <p className="auth-subtitle">
            {resetMode
              ? 'Enter your email and we will queue a password reset link.'
              : `Sign in to manage your ${BRAND.name} wishlist and WhatsApp order history.`}
          </p>

          {resetMode ? (
            <form onSubmit={handleReset} className="form-stack">
              {resetSent ? (
                <div className="alert-box alert-success">
                  If an account matches <strong>{resetEmail}</strong>, reset instructions have been queued. (Demo flow — no external email sent.)
                </div>
              ) : (
                <div className="form-field">
                  <label htmlFor="reset-email" className="form-label">Email Address</label>
                  <input
                    id="reset-email"
                    type="email"
                    className="field-input"
                    required
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    placeholder="you@example.com"
                  />
                </div>
              )}
              {!resetSent && <button type="submit" className="btn btn-primary btn-block">Send Reset Link</button>}
              <button
                type="button"
                className="btn btn-outline btn-block"
                onClick={() => { setResetMode(false); setResetSent(false); }}
              >
                Back to Sign In
              </button>
            </form>
          ) : (
            <form onSubmit={handleSubmit} className="form-stack" noValidate>
              {error && <div className="alert-box alert-error">{error}</div>}

              <div className="form-field">
                <label htmlFor="login-email" className="form-label">Email Address</label>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  className="field-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ayesha@demo.pk"
                />
                {fieldErrors.email && <span className="form-error">{fieldErrors.email}</span>}
              </div>

              <div className="form-field">
                <label htmlFor="login-password" className="form-label">Password</label>
                <div className="password-wrap">
                  <input
                    id="login-password"
                    type={showPass ? 'text' : 'password'}
                    autoComplete="current-password"
                    className="field-input"
                    style={{ paddingRight: 40 }}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    aria-label={showPass ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPass((s) => !s)}
                  >
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {fieldErrors.password && <span className="form-error">{fieldErrors.password}</span>}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                <label className="checkbox-row">
                  <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
                  <span>Remember me</span>
                </label>
                <button
                  type="button"
                  style={{ fontSize: 12, color: 'var(--accent-gold)', fontWeight: 600 }}
                  onClick={() => setResetMode(true)}
                >
                  Forgot password?
                </button>
              </div>

              <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
                {loading ? 'Signing in…' : 'Sign In'}
              </button>

              <div className="alert-box alert-info" style={{ fontSize: 11.5 }}>
                <strong>Demo Customer:</strong> {DEMO_HINTS.userEmail} / <span className="mono">{DEMO_HINTS.userPass}</span>
                <div style={{ marginTop: 4, color: 'var(--ink-muted)' }}>
                  (Separate from Admin plane — staff must use <Link to="/admin/login" style={{ textDecoration: 'underline' }}>/admin/login</Link>.)
                </div>
              </div>

              <div style={{ borderTop: '1px solid var(--border-hairline)', paddingTop: 16, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <button type="button" className="btn btn-outline btn-sm" disabled title="SSO not yet enabled in demo">
                  <Lock size={13} /> Google SSO (Soon)
                </button>
                <button type="button" className="btn btn-outline btn-sm" disabled title="SSO not yet enabled in demo">
                  <Lock size={13} /> Apple ID (Soon)
                </button>
              </div>

              <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--ink-secondary)', marginTop: 4 }}>
                New to {BRAND.name}?{' '}
                <Link to="/signup" style={{ color: 'var(--accent-gold)', fontWeight: 600 }}>Create Account</Link>
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
