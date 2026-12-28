import React, { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  Activity,
  Archive,
  ArrowDown,
  ArrowUp,
  BarChart3,
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  FileCheck2,
  Layers,
  LogOut,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Tag,
} from 'lucide-react';
import { BRAND } from '../config/brand';
import { useAdmin } from '../context/AdminContext';
import { useStore } from '../context/StoreContext';
import { ANOMALY_ALERTS, DAILY_GOOGLE_STATS, TOP_SEO_QUERIES } from '../data/statsSeed';
import { formatPkr, formatUtcAndKarachi } from '../services/formatters';
import { applySeo } from '../services/seo';

type AdminTab = 'sections' | 'banners' | 'catalog' | 'seo' | 'audit';

export const AdminDashboardPage: React.FC = () => {
  const {
    adminUser,
    logoutAdmin,
    draftSections,
    hasUnpublishedChanges,
    publishedVersion,
    historyCount,
    reorderSection,
    toggleSectionEnabled,
    archiveSection,
    restoreSection,
    publishDrafts,
    rollbackLastPublish,
    banners,
    toggleBanner,
    updateBannerWindow,
    cmsCategories,
    addCategory,
    cmsProducts,
    updateProductPricing,
    auditLogs,
  } = useAdmin();
  const { orderIntents, pushToast } = useStore();

  const [tab, setTab] = useState<AdminTab>('sections');
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');
  const [catError, setCatError] = useState<string | null>(null);
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [editPrice, setEditPrice] = useState('');
  const [editCompare, setEditCompare] = useState('');
  const [editStock, setEditStock] = useState<'In Stock' | 'Low Stock' | 'Out of Stock'>('In Stock');
  const [priceError, setPriceError] = useState<string | null>(null);

  useEffect(() => {
    applySeo({
      title: `Admin CMS & Security Console — ${BRAND.name}`,
      description: 'Isolated CMS console.',
      canonicalPath: '/admin',
      noIndex: true,
    });
  }, []);

  if (!adminUser) {
    return <Navigate to="/admin/login" replace />;
  }

  const orderedSections = [...draftSections].sort((a, b) => a.order - b.order);
  const coreProducts = cmsProducts.filter((p) => !p.isLeftover);
  const leftoversCount = cmsProducts.filter((p) => p.isLeftover).length;
  const latestStat = DAILY_GOOGLE_STATS[DAILY_GOOGLE_STATS.length - 1];
  const maxClicks = Math.max(...DAILY_GOOGLE_STATS.map((s) => s.gscClicks));

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    setCatError(null);
    const res = addCategory(newCatName, newCatDesc, '/images/necklace-choker.jpg');
    if (!res.ok) {
      setCatError(res.error ?? 'Failed to add category.');
      return;
    }
    setNewCatName('');
    setNewCatDesc('');
  };

  const openPriceEdit = (id: string, price: number, compare?: number, stock?: 'In Stock' | 'Low Stock' | 'Out of Stock') => {
    setPriceError(null);
    setEditingPriceId(id);
    setEditPrice(String(price));
    setEditCompare(compare ? String(compare) : '');
    setEditStock(stock ?? 'In Stock');
  };

  const savePriceEdit = (id: string) => {
    const p = Number(editPrice);
    const c = editCompare.trim() ? Number(editCompare) : undefined;
    const res = updateProductPricing(id, p, c, editStock);
    if (!res.ok) {
      setPriceError(res.error ?? 'Bounds check rejected.');
      return;
    }
    setEditingPriceId(null);
    setPriceError(null);
  };

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <div className="admin-brand-title">{BRAND.name}</div>
          <span className="admin-plane-badge">
            <ShieldCheck size={11} /> aud: admin-cms
          </span>
          <div style={{ fontSize: 11.5, color: '#b3a89b', marginTop: 10 }}>
            {adminUser.displayName}<br />
            <span className="mono" style={{ fontSize: 10.5 }}>{adminUser.email}</span>
          </div>
        </div>

        <nav className="admin-nav" aria-label="Admin navigation">
          <button type="button" className={`admin-nav-btn ${tab === 'sections' ? 'active' : ''}`} onClick={() => setTab('sections')}>
            <Layers size={16} /> Sections & Publish
          </button>
          <button type="button" className={`admin-nav-btn ${tab === 'banners' ? 'active' : ''}`} onClick={() => setTab('banners')}>
            <CalendarClock size={16} /> Time-Bound Galleries
          </button>
          <button type="button" className={`admin-nav-btn ${tab === 'catalog' ? 'active' : ''}`} onClick={() => setTab('catalog')}>
            <Tag size={16} /> Catalog, Sales & Leftovers
          </button>
          <button type="button" className={`admin-nav-btn ${tab === 'seo' ? 'active' : ''}`} onClick={() => setTab('seo')}>
            <BarChart3 size={16} /> Google Stats & Bot Health
          </button>
          <button type="button" className={`admin-nav-btn ${tab === 'audit' ? 'active' : ''}`} onClick={() => setTab('audit')}>
            <FileCheck2 size={16} /> Immutable Audit Log
          </button>
        </nav>

        <div style={{ borderTop: '1px solid rgba(255,255,255,0.12)', paddingTop: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <Link to="/" className="admin-nav-btn" style={{ justifyContent: 'space-between' }}>
            <span>View Live Storefront</span>
            <ExternalLink size={14} />
          </Link>
          <button type="button" className="admin-nav-btn" onClick={logoutAdmin}>
            <LogOut size={15} /> Sign Out Admin
          </button>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div>
            <span className="section-eyebrow" style={{ marginBottom: 2 }}>
              {BRAND.engineeringStandard} · MFA Verified
            </span>
            <h1 style={{ fontSize: 28 }}>
              {tab === 'sections' && 'Homepage Sections CMS'}
              {tab === 'banners' && 'Time-Bound Campaign Galleries'}
              {tab === 'catalog' && 'Categories, Discounts & Leftovers'}
              {tab === 'seo' && 'Daily Google Stats (GSC + GA4) & Bot Mitigation'}
              {tab === 'audit' && 'Immutable Admin Audit Log'}
            </h1>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            {hasUnpublishedChanges && (
              <span className="status-pill status-draft">Unpublished Draft</span>
            )}
            <button
              type="button"
              className="btn btn-outline btn-sm"
              disabled={historyCount === 0}
              onClick={rollbackLastPublish}
            >
              <RotateCcw size={13} /> Rollback ({historyCount})
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                const res = publishDrafts();
                if (!res.ok) pushToast(res.error ?? 'Publish failed', 'error');
              }}
            >
              <CheckCircle2 size={13} /> Publish v{publishedVersion + 1}
            </button>
          </div>
        </header>

        <div className="admin-content">
          {/* KPIs */}
          <div className="admin-kpi-grid">
            <div className="admin-kpi-card">
              <div className="admin-kpi-label">Active Categories</div>
              <div className="admin-kpi-value">{cmsCategories.length}</div>
              <div className="admin-kpi-meta">Zero slug collisions</div>
            </div>
            <div className="admin-kpi-card">
              <div className="admin-kpi-label">Leftovers Sync Count</div>
              <div className="admin-kpi-value">{leftoversCount}</div>
              <div className="admin-kpi-meta">Matches storefront X of {leftoversCount}</div>
            </div>
            <div className="admin-kpi-card">
              <div className="admin-kpi-label">WhatsApp Order Intents</div>
              <div className="admin-kpi-value">{orderIntents.length}</div>
              <div className="admin-kpi-meta">Logged pre-redirect</div>
            </div>
            <div className="admin-kpi-card">
              <div className="admin-kpi-label">GSC Daily Clicks (Lag 24h)</div>
              <div className="admin-kpi-value">{latestStat.gscClicks.toLocaleString()}</div>
              <div className="admin-kpi-meta">Avg Pos #{latestStat.avgPosition} · {latestStat.botFilteredPercent}% bot filtered</div>
            </div>
          </div>

          {/* SECTIONS CMS */}
          {tab === 'sections' && (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Section Block</th>
                    <th>Status</th>
                    <th>Version</th>
                    <th>Schedule (UTC / PKT)</th>
                    <th style={{ textAlign: 'right' }}>Controls</th>
                  </tr>
                </thead>
                <tbody>
                  {orderedSections.map((sec, idx) => {
                    const sched = formatUtcAndKarachi(sec.schedule?.endsAtUtc);
                    return (
                      <tr key={sec.id}>
                        <td className="mono">#{sec.order}</td>
                        <td>
                          <div style={{ fontWeight: 600 }}>{sec.title}</div>
                          <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>{sec.subtitle}</div>
                        </td>
                        <td>
                          <span className={`status-pill status-${sec.status}`}>
                            {sec.enabled ? sec.status : 'hidden'}
                          </span>
                        </td>
                        <td className="mono">v{sec.version}</td>
                        <td style={{ fontSize: 11.5, color: 'var(--ink-secondary)' }}>
                          {sec.schedule?.endsAtUtc ? (
                            <>
                              <div>{sched.pkt}</div>
                              <div className="mono" style={{ fontSize: 10.5, color: 'var(--ink-muted)' }}>{sched.utc}</div>
                            </>
                          ) : 'Always live'}
                        </td>
                        <td>
                          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 6 }}>
                            <button type="button" className="btn btn-outline btn-sm" style={{ padding: '0 8px' }} aria-label="Move section up" disabled={idx === 0} onClick={() => reorderSection(sec.id, 'up')}>
                              <ArrowUp size={13} />
                            </button>
                            <button type="button" className="btn btn-outline btn-sm" style={{ padding: '0 8px' }} aria-label="Move section down" disabled={idx === orderedSections.length - 1} onClick={() => reorderSection(sec.id, 'down')}>
                              <ArrowDown size={13} />
                            </button>
                            <button type="button" className="btn btn-outline btn-sm" style={{ padding: '0 10px' }} onClick={() => toggleSectionEnabled(sec.id)}>
                              {sec.enabled ? <><EyeOff size={13} /> Hide</> : <><Eye size={13} /> Show</>}
                            </button>
                            {sec.status !== 'archived' ? (
                              <button type="button" className="btn btn-outline btn-sm" style={{ padding: '0 10px', color: 'var(--accent-burgundy)' }} onClick={() => archiveSection(sec.id)}>
                                <Archive size={13} /> Archive
                              </button>
                            ) : (
                              <button type="button" className="btn btn-outline btn-sm" style={{ padding: '0 10px' }} onClick={() => restoreSection(sec.id)}>
                                Restore
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* TIME-BOUND BANNERS */}
          {tab === 'banners' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 18 }}>
              {banners.map((b) => {
                const startFmt = formatUtcAndKarachi(b.startsAtUtc);
                const endFmt = formatUtcAndKarachi(b.endsAtUtc);
                return (
                  <div key={b.id} className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    <img src={b.image} alt={b.name} style={{ width: '100%', height: 150, objectFit: 'cover', borderRadius: 'var(--radius-xs)' }} />
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <h2 style={{ fontSize: 22 }}>{b.name}</h2>
                      <span className={`status-pill status-${b.status}`}>{b.status}</span>
                    </div>
                    <p style={{ fontSize: 12.5, color: 'var(--ink-secondary)' }}>{b.subcopy}</p>
                    <div style={{ fontSize: 11.5, background: 'var(--bg-canvas)', padding: 10, borderRadius: 'var(--radius-xs)', display: 'flex', flexDirection: 'column', gap: 4 }}>
                      <div><strong>Start:</strong> {startFmt.pkt} <span className="mono">({startFmt.utc})</span></div>
                      <div><strong>End:</strong> {endFmt.pkt} <span className="mono">({endFmt.utc})</span></div>
                    </div>
                    <div style={{ display: 'flex', gap: 8, marginTop: 'auto' }}>
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => toggleBanner(b.id)}>
                        {b.enabled ? 'Disable Banner' : 'Enable Banner'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => updateBannerWindow(b.id, new Date(Date.now() - 86400000).toISOString(), new Date(Date.now() + 30 * 86400000).toISOString())}
                      >
                        Activate 30d Window
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* CATALOG & SALES */}
          {tab === 'catalog' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
              <form onSubmit={handleAddCategory} className="panel" style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'flex-end' }}>
                <div className="form-field" style={{ flex: '1 1 200px' }}>
                  <label htmlFor="new-cat-name" className="form-label">Add Category (slug collision guarded)</label>
                  <input id="new-cat-name" className="field-input" value={newCatName} onChange={(e) => setNewCatName(e.target.value)} placeholder="e.g., Payal Anklets" required />
                </div>
                <div className="form-field" style={{ flex: '2 1 260px' }}>
                  <label htmlFor="new-cat-desc" className="form-label">Description</label>
                  <input id="new-cat-desc" className="field-input" value={newCatDesc} onChange={(e) => setNewCatDesc(e.target.value)} placeholder="Short SEO summary" />
                </div>
                <button type="submit" className="btn btn-primary" style={{ height: 42 }}>Add Category</button>
                {catError && <div className="alert-box alert-error" style={{ width: '100%' }}>{catError}</div>}
              </form>

              {priceError && <div className="alert-box alert-error">{priceError}</div>}

              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Category</th>
                      <th>Sale Price</th>
                      <th>Compare-At</th>
                      <th>Discount</th>
                      <th>Stock</th>
                      <th style={{ textAlign: 'right' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {coreProducts.slice(0, 12).map((p) => {
                      const isEdit = editingPriceId === p.id;
                      return (
                        <tr key={p.id}>
                          <td style={{ fontWeight: 600 }}>{p.title}</td>
                          <td>{p.categoryName}</td>
                          <td>
                            {isEdit ? (
                              <input type="number" className="field-input" style={{ width: 96, padding: 6 }} value={editPrice} onChange={(e) => setEditPrice(e.target.value)} />
                            ) : (
                              formatPkr(p.price)
                            )}
                          </td>
                          <td>
                            {isEdit ? (
                              <input type="number" className="field-input" style={{ width: 96, padding: 6 }} value={editCompare} onChange={(e) => setEditCompare(e.target.value)} />
                            ) : (
                              p.compareAtPrice ? formatPkr(p.compareAtPrice) : '—'
                            )}
                          </td>
                          <td>{p.discountPercent ? `${p.discountPercent}%` : '—'}</td>
                          <td>
                            {isEdit ? (
                              <select className="field-select" style={{ padding: 6 }} value={editStock} onChange={(e) => setEditStock(e.target.value as 'In Stock' | 'Low Stock' | 'Out of Stock')}>
                                <option value="In Stock">In Stock</option>
                                <option value="Low Stock">Low Stock</option>
                                <option value="Out of Stock">Out of Stock</option>
                              </select>
                            ) : (
                              <span className={`badge ${p.stockStatus === 'In Stock' ? 'badge-stock' : 'badge-low'}`}>
                                {p.stockStatus}
                              </span>
                            )}
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            {isEdit ? (
                              <div style={{ display: 'inline-flex', gap: 6 }}>
                                <button type="button" className="btn btn-primary btn-sm" onClick={() => savePriceEdit(p.id)}>Save</button>
                                <button type="button" className="btn btn-outline btn-sm" onClick={() => { setEditingPriceId(null); setPriceError(null); }}>Cancel</button>
                              </div>
                            ) : (
                              <button type="button" className="btn btn-outline btn-sm" onClick={() => openPriceEdit(p.id, p.price, p.compareAtPrice, p.stockStatus)}>
                                Edit Pricing
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* GOOGLE STATS & BOT HEALTH */}
          {tab === 'seo' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
              <div className="alert-box alert-info">
                <strong>Daily Ingestion Job:</strong> Scheduled 06:00 PKT (Asia/Karachi). Last synced Dec 27, 2026 06:00 PKT. Note: Google Search Console carries a standard 24–48h data lag.
              </div>

              <div className="panel">
                <h2 style={{ fontSize: 22, marginBottom: 4 }}>Search Console Daily Organic Clicks</h2>
                <p style={{ fontSize: 12, color: 'var(--ink-muted)' }}>Bot-filtered human clicks over last 9 days</p>
                <div className="bar-chart" role="img" aria-label="Daily Google Search Console clicks chart">
                  {DAILY_GOOGLE_STATS.map((pt) => (
                    <div key={pt.date} className="bar-col">
                      <span style={{ fontSize: 10, fontWeight: 600 }}>{pt.gscClicks}</span>
                      <div
                        className="bar-rect"
                        style={{ height: `${Math.max(12, Math.round((pt.gscClicks / maxClicks) * 110))}px` }}
                        title={`${pt.date}: ${pt.gscClicks} clicks, Pos #${pt.avgPosition}`}
                      />
                      <span className="bar-label">{pt.date}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 18 }}>
                <div className="admin-table-wrap">
                  <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border-hairline)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Activity size={15} /> Top Ranking Queries (PK)
                  </div>
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Query</th>
                        <th>Clicks</th>
                        <th>Pos</th>
                        <th>CTR</th>
                      </tr>
                    </thead>
                    <tbody>
                      {TOP_SEO_QUERIES.map((q) => (
                        <tr key={q.query}>
                          <td>{q.query}</td>
                          <td>{q.clicks}</td>
                          <td className="mono">#{q.position}</td>
                          <td>{q.ctr}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="panel" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <h2 style={{ fontSize: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <ShieldAlert size={18} color="var(--accent-warning)" /> Automated Anomaly Alerts
                  </h2>
                  {ANOMALY_ALERTS.map((al) => (
                    <div key={al.id} style={{ border: '1px solid var(--border-hairline)', padding: 12, borderRadius: 'var(--radius-xs)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                        <span className={`status-pill status-${al.severity}`}>{al.source} · {al.severity}</span>
                        <span className="mono" style={{ fontSize: 11 }}>{al.delta}</span>
                      </div>
                      <p style={{ fontSize: 12.5, color: 'var(--ink-secondary)' }}>{al.message}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* IMMUTABLE AUDIT LOG */}
          {tab === 'audit' && (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Timestamp (PKT / UTC)</th>
                    <th>Actor</th>
                    <th>Action</th>
                    <th>Resource</th>
                    <th>Before → After Hash</th>
                    <th>Summary</th>
                  </tr>
                </thead>
                <tbody>
                  {auditLogs.map((log) => {
                    const ts = formatUtcAndKarachi(log.timestamp);
                    return (
                      <tr key={log.id}>
                        <td style={{ whiteSpace: 'nowrap', fontSize: 11.5 }}>
                          <div>{ts.pkt}</div>
                          <div className="mono" style={{ fontSize: 10.5, color: 'var(--ink-muted)' }}>{ts.utc}</div>
                        </td>
                        <td>
                          <div className="mono" style={{ fontSize: 11 }}>{log.actorEmail}</div>
                          <div style={{ fontSize: 10.5, color: 'var(--ink-muted)' }}>{log.ip}</div>
                        </td>
                        <td><span className="status-pill status-published">{log.action}</span></td>
                        <td className="mono" style={{ fontSize: 11 }}>{log.resourceType}:{log.resourceId}</td>
                        <td className="mono" style={{ fontSize: 10.5, color: 'var(--ink-muted)' }}>
                          {log.beforeHash} → {log.afterHash}
                        </td>
                        <td style={{ fontSize: 12 }}>{log.summary}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
