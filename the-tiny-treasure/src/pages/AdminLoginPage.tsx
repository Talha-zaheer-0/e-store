import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, KeyRound, ShieldCheck } from 'lucide-react';
import { BRAND } from '../config/brand';
import { useAdmin } from '../context/AdminContext';
import { DEMO_HINTS } from '../services/authPlane';
import { applySeo } from '../services/seo';

export const AdminLoginPage: React.FC = () => {
  const { adminUser, loginStepOne, loginStepTwoTotp } = useAdmin();
  const navigate = useNavigate();

  const [step, setStep] = useState<'credentials' | 'mfa'>('credentials');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [totp, setTotp] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    applySeo({
      title: `Admin Gateway — ${BRAND.name}`,
      description: 'Isolated Admin CMS authentication plane.',
      canonicalPath: '/admin/login',
      noIndex: true,
    });
  }, []);

  useEffect(() => {
    if (adminUser) navigate('/admin', { replace: true });
  }, [adminUser, navigate]);

  const handlePrimary = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = loginStepOne(email, password);
    if (!res.ok) {
      setError(res.error ?? 'Authentication rejected.');
      return;
    }
    setStep('mfa');
  };

  const handleMfa = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = loginStepTwoTotp(email, totp);
    if (!res.ok) {
      setError(res.error ?? 'MFA verification failed.');
      return;
    }
    navigate('/admin', { replace: true });
  };

  return (
    <div className="admin-auth-bg">
      <div className="admin-auth-card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
          <span className="admin-plane-badge" style={{ margin: 0, background: '#f3ebdc', color: '#7f5e27' }}>
            <ShieldCheck size={12} /> Isolated Admin Plane
          </span>
          <Link to="/" style={{ fontSize: 12, color: 'var(--ink-muted)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <ArrowLeft size={13} /> Storefront
          </Link>
        </div>

        <h1 style={{ fontSize: 32, marginBottom: 6 }}>
          {step === 'credentials' ? 'Admin CMS Gateway' : 'MFA / TOTP Verification'}
        </h1>
        <p style={{ fontSize: 13, color: 'var(--ink-secondary)', marginBottom: 22 }}>
          {step === 'credentials'
            ? 'Distinct issuer (admin.thetinytreasure.pk), separate session store, and mandatory hardware/TOTP MFA.'
            : 'Enter the 6-digit authenticator code to complete elevated session creation.'}
        </p>

        {error && <div className="alert-box alert-error" style={{ marginBottom: 16 }}>{error}</div>}

        {step === 'credentials' ? (
          <form onSubmit={handlePrimary} className="form-stack">
            <div className="form-field">
              <label htmlFor="adm-email" className="form-label">Admin Identity Email</label>
              <input
                id="adm-email"
                type="email"
                className="field-input"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ops-lead@thetinytreasure.pk"
              />
            </div>
            <div className="form-field">
              <label htmlFor="adm-pass" className="form-label">Password</label>
              <input
                id="adm-pass"
                type="password"
                className="field-input"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
              />
            </div>
            <button type="submit" className="btn btn-primary btn-block">
              Continue to MFA
            </button>
            <div className="alert-box alert-info" style={{ fontSize: 11.5 }}>
              <strong>Demo Admin:</strong> <span className="mono">{DEMO_HINTS.adminEmail}</span><br />
              <strong>Password:</strong> <span className="mono">{DEMO_HINTS.adminPass}</span> · <strong>TOTP:</strong> <span className="mono">{DEMO_HINTS.adminTotp}</span>
            </div>
          </form>
        ) : (
          <form onSubmit={handleMfa} className="form-stack">
            <div className="form-field">
              <label htmlFor="adm-totp" className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <KeyRound size={14} /> 6-Digit TOTP Code
              </label>
              <input
                id="adm-totp"
                type="text"
                inputMode="numeric"
                maxLength={6}
                className="field-input mono"
                style={{ fontSize: 20, letterSpacing: '0.28em', textAlign: 'center' }}
                value={totp}
                onChange={(e) => setTotp(e.target.value.replace(/\D/g, ''))}
                placeholder="110226"
                required
              />
            </div>
            <button type="submit" className="btn btn-gold btn-block">Verify & Open Console</button>
            <button type="button" className="btn btn-outline btn-block" onClick={() => setStep('credentials')}>
              Back
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
