import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const BrowseDrawer: React.FC = () => {
  const { categories, drawerState, setDrawer } = useStore();
  const [filterText, setFilterText] = useState('');

  useEffect(() => {
    if (!drawerState.browseOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawer('browseOpen', false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawerState.browseOpen, setDrawer]);

  if (!drawerState.browseOpen) return null;

  const filtered = categories.filter((c) =>
    c.name.toLowerCase().includes(filterText.trim().toLowerCase())
  );

  return (
    <>
      <div className="backdrop" onClick={() => setDrawer('browseOpen', false)} />
      <aside
        id="browse-collection-drawer"
        className="drawer drawer-left"
        role="dialog"
        aria-modal="true"
        aria-label="Browse Collections"
      >
        <div className="drawer-header">
          <div>
            <h2>Browse Collection</h2>
            <p style={{ fontSize: 12, color: 'var(--ink-muted)' }}>{categories.length} Signature Categories</p>
          </div>
          <button
            type="button"
            className="icon-btn"
            aria-label="Close collection drawer"
            onClick={() => setDrawer('browseOpen', false)}
          >
            <X size={20} />
          </button>
        </div>

        <div className="drawer-body">
          <div style={{ marginBottom: 14 }}>
            <label htmlFor="drawer-cat-filter" className="sr-only">Filter categories</label>
            <input
              id="drawer-cat-filter"
              type="search"
              className="field-input"
              placeholder="Find Bangles, Mala Sets, Tikka..."
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
            />
          </div>

          <div className="drawer-cat-grid">
            {filtered.map((cat) => (
              <Link
                key={cat.slug}
                to={`/collections/${cat.slug}`}
                className="drawer-cat-card"
                onClick={() => setDrawer('browseOpen', false)}
              >
                <img src={cat.thumbnail} alt={cat.name} />
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: 12.5, lineHeight: 1.2 }}>{cat.name}</div>
                  <div style={{ fontSize: 11, color: 'var(--ink-muted)' }}>{cat.itemCount} pieces</div>
                </div>
              </Link>
            ))}
          </div>

          <div style={{ marginTop: 22, paddingTop: 18, borderTop: '1px solid var(--border-hairline)', display: 'flex', flexDirection: 'column', gap: 10 }}>
            <Link
              to="/collections/all?discount=upto-60"
              className="btn btn-outline btn-block"
              style={{ justifyContent: 'space-between' }}
              onClick={() => setDrawer('browseOpen', false)}
            >
              <span>Sale — Upto 60% Off</span>
              <ArrowRight size={14} />
            </Link>
            <Link
              to="/collections/leftovers"
              className="btn btn-outline btn-block"
              style={{ justifyContent: 'space-between' }}
              onClick={() => setDrawer('browseOpen', false)}
            >
              <span>Leftovers Vault Sale</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </aside>
    </>
  );
};
