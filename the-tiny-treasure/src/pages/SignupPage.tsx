import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Check, ChevronRight, Eye, EyeOff } from 'lucide-react';
import { BRAND } from '../config/brand';
import { useStore } from '../context/StoreContext';
import { evaluatePasswordStrength } from '../services/authPlane';
import { applySeo } from '../services/seo';

export const SignupPage: React.FC = () => {
  const { signupUser } = useStore();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [marketingOptIn, setMarketingOptIn] = useState(true);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    applySeo({
      title: `Create Account — ${BRAND.name}`,
      description: 'Create your customer account for faster WhatsApp ordering and saved bridal shortlists.',
      canonicalPath: '/signup',
      noIndex: true,
    });
  }, []);

  const strength = evaluatePasswordStrength(password);
  const strengthColor =
    strength.score <= 1 ? '#9c2b23' : strength.score === 2 ? '#c28e2c' : strength.score === 3 ? '#5a7e4a' : '#1f5342';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!/\S+@\S+\.\S+/.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (strength.score < 3) {
      setError('Please choose a stronger password (at least 8 characters, uppercase, number/symbol).');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!acceptTerms) {
      setError('Please accept the Terms & Privacy Policy to create your account.');
      return;
    }

    setLoading(true);
    const res = await signupUser({ fullName, email, phone, password, marketingOptIn });
    setLoading(false);

    if (!res.ok) {
      setError(res.error ?? 'Could not create account.');
      return;
    }
    navigate('/account', { replace: true });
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
            <li className="breadcrumb-current">Create Account</li>
          </ol>
        </div>
      </nav>

      <div className="auth-wrapper">
        <div className="auth-card">
          <span className="section-eyebrow">Join The House</span>
          <h1>Create Account</h1>
          <p className="auth-subtitle">Save your Shaadi wishlist, track inquiry refs, and hear about new bridal drops.</p>

          <form onSubmit={handleSubmit} className="form-stack" noValidate>
            {error && <div className="alert-box alert-error">{error}</div>}

            <div className="form-field">
              <label htmlFor="su-name" className="form-label">Full Name</label>
              <input id="su-name" className="field-input" required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Ayesha Siddiqui" />
            </div>

            <div className="form-field">
              <label htmlFor="su-email" className="form-label">Email Address</label>
              <input id="su-email" type="email" className="field-input" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
            </div>

            <div className="form-field">
              <label htmlFor="su-phone" className="form-label">Phone / WhatsApp (Optional — for order updates)</label>
              <input id="su-phone" type="tel" className="field-input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+92 3XX XXXXXXX" />
            </div>

            <div className="form-field">
              <label htmlFor="su-pass" className="form-label">Password</label>
              <div className="password-wrap">
                <input
                  id="su-pass"
                  type={showPass ? 'text' : 'password'}
                  className="field-input"
                  style={{ paddingRight: 40 }}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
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
              {password && (
                <>
                  <div className="strength-meter">
                    <div className="strength-fill" style={{ width: `${(strength.score / 4) * 100}%`, background: strengthColor }} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--ink-muted)' }}>
                    <span>Strength: <strong style={{ color: strengthColor }}>{strength.label}</strong></span>
                    <span style={{ display: 'inline-flex', gap: 8 }}>
                      <span style={{ color: strength.checks.length ? 'var(--accent-emerald)' : undefined }}>
                        {strength.checks.length && <Check size={10} />} 8+ chars
                      </span>
                      <span style={{ color: strength.checks.upper ? 'var(--accent-emerald)' : undefined }}>A-Z</span>
                      <span style={{ color: strength.checks.number ? 'var(--accent-emerald)' : undefined }}>0-9</span>
                    </span>
                  </div>
                </>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="su-confirm" className="form-label">Confirm Password</label>
              <input
                id="su-confirm"
                type={showPass ? 'text' : 'password'}
                className="field-input"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>

            <label className="checkbox-row">
              <input type="checkbox" checked={marketingOptIn} onChange={(e) => setMarketingOptIn(e.target.checked)} />
              <span>Email me about new arrivals, bridal capsules, and leftovers vault openings.</span>
            </label>

            <label className="checkbox-row">
              <input type="checkbox" checked={acceptTerms} onChange={(e) => setAcceptTerms(e.target.checked)} />
              <span>I agree to the Terms of Service and Privacy Policy.</span>
            </label>

            <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
              {loading ? 'Creating Account…' : 'Create Account'}
            </button>

            <p style={{ textAlign: 'center', fontSize: 13, color: 'var(--ink-secondary)' }}>
              Already have an account?{' '}
              <Link to="/login" style={{ color: 'var(--accent-gold)', fontWeight: 600 }}>Sign In</Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};
