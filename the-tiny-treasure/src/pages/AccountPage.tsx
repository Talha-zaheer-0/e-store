import React, { useEffect } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { ChevronRight, ExternalLink, LogOut, ShieldCheck } from 'lucide-react';
import { BRAND } from '../config/brand';
import { useStore } from '../context/StoreContext';
import { formatPkr, formatUtcAndKarachi } from '../services/formatters';
import { applySeo } from '../services/seo';
import { ProductCard } from '../components/ProductCard';

export const AccountPage: React.FC = () => {
  const { authUser, logoutUser, wishlist, products, orderIntents } = useStore();
  const location = useLocation();

  useEffect(() => {
    applySeo({
      title: `My Account — ${BRAND.name}`,
      description: 'Manage your saved jewelry wishlist and WhatsApp order inquiry references.',
      canonicalPath: '/account',
      noIndex: true,
    });
  }, []);

  if (!authUser) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  const savedProducts = products.filter((p) => wishlist.includes(p.id));

  return (
    <div>
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <div className="container">
          <ol className="breadcrumb-list">
            <li><Link to="/">Home</Link></li>
            <li><ChevronRight size={13} /></li>
            <li className="breadcrumb-current">My Account</li>
          </ol>
        </div>
      </nav>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="section-eyebrow">Protected Customer Dashboard</span>
              <h1 className="section-title">Welcome, {authUser.fullName}</h1>
            </div>
            <button type="button" className="btn btn-outline btn-sm" onClick={logoutUser}>
              <LogOut size={14} /> Sign Out
            </button>
          </div>

          <div className="account-grid">
            <aside className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <h2 style={{ fontSize: 22, marginBottom: 4 }}>Profile</h2>
                <p style={{ fontSize: 13, color: 'var(--ink-secondary)' }}>{authUser.email}</p>
                {authUser.phone && <p style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>{authUser.phone}</p>}
              </div>

              <div style={{ paddingTop: 12, borderTop: '1px solid var(--border-hairline)', fontSize: 11.5, color: 'var(--ink-muted)', display: 'flex', flexDirection: 'column', gap: 4 }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: 'var(--accent-emerald)', fontWeight: 600 }}>
                  <ShieldCheck size={13} /> Isolated User Plane
                </span>
                <span className="mono">iss: {authUser.issuer}</span>
                <span className="mono">aud: {authUser.audience}</span>
                <span>Marketing opt-in: {authUser.marketingOptIn ? 'Yes' : 'No'}</span>
              </div>
            </aside>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
              <div className="panel">
                <h2 style={{ fontSize: 24, marginBottom: 14 }}>WhatsApp Order Inquiries ({orderIntents.length})</h2>
                {orderIntents.length === 0 ? (
                  <p style={{ fontSize: 13.5, color: 'var(--ink-secondary)' }}>
                    No order intents logged yet. Add items to your bag and click <strong>Purchase via WhatsApp</strong> to record a verified inquiry ref.
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {orderIntents.map((ord) => {
                      const ts = formatUtcAndKarachi(ord.createdAt);
                      return (
                        <div key={ord.inquiryRef} style={{ border: '1px solid var(--border-hairline)', padding: 14, borderRadius: 'var(--radius-xs)' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                            <span className="mono" style={{ fontWeight: 700 }}>{ord.inquiryRef}</span>
                            <span className="status-pill status-published">{ord.status}</span>
                          </div>
                          <div style={{ fontSize: 12, color: 'var(--ink-muted)', marginTop: 4 }}>
                            {ts.pkt} · {ord.items.length} item line(s) · <strong>{formatPkr(ord.totalPkr)}</strong>
                          </div>
                          <div style={{ marginTop: 10 }}>
                            <a href={ord.whatsappUrl} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp btn-sm">
                              <ExternalLink size={12} /> Reopen WhatsApp Summary
                            </a>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div>
                <h2 style={{ fontSize: 26, marginBottom: 16 }}>Saved Wishlist ({savedProducts.length})</h2>
                {savedProducts.length === 0 ? (
                  <div className="panel">
                    <p style={{ fontSize: 13.5, color: 'var(--ink-secondary)', marginBottom: 12 }}>
                      Your wishlist is currently empty.
                    </p>
                    <Link to="/collections/bridals" className="btn btn-primary btn-sm">Browse Bridals</Link>
                  </div>
                ) : (
                  <div className="product-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))' }}>
                    {savedProducts.map((p) => (
                      <ProductCard key={p.id} product={p} />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
