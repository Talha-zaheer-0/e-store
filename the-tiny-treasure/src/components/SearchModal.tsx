import React, { useEffect, useMemo, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPkr } from '../services/formatters';

export const SearchModal: React.FC = () => {
  const { products, searchQuery, setSearchQuery, drawerState, setDrawer } = useStore();
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!drawerState.searchOpen) return;
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawer('searchOpen', false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawerState.searchOpen, setDrawer]);

  const results = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return products.slice(0, 6);
    return products
      .filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q)) ||
          (p.trend && p.trend.toLowerCase().includes(q))
      )
      .slice(0, 8);
  }, [products, searchQuery]);

  if (!drawerState.searchOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setDrawer('searchOpen', false);
    navigate(q ? `/collections/all?q=${encodeURIComponent(q)}` : '/collections/all');
  };

  return (
    <>
      <div className="backdrop" onClick={() => setDrawer('searchOpen', false)} />
      <div className="search-overlay" role="dialog" aria-modal="true" aria-label="Search jewelry catalog">
        <div className="container">
          <form onSubmit={handleSubmit} style={{ display: 'flex', alignItems: 'center', gap: 12, borderBottom: '2px solid var(--ink-primary)', paddingBottom: 10 }}>
            <Search size={20} color="var(--ink-muted)" />
            <label htmlFor="global-search-input" className="sr-only">Search catalog</label>
            <input
              ref={inputRef}
              id="global-search-input"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Kundan, Reverse AD mala, Ayatul Kursi, Jhumkas..."
              style={{ flex: 1, border: 'none', background: 'transparent', fontSize: 17, outline: 'none' }}
            />
            <button type="submit" className="btn btn-primary btn-sm">Search</button>
            <button type="button" className="icon-btn" aria-label="Close search" onClick={() => setDrawer('searchOpen', false)}>
              <X size={20} />
            </button>
          </form>

          <div style={{ marginTop: 18 }}>
            <div style={{ fontSize: 11.5, fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--ink-muted)', marginBottom: 12 }}>
              {searchQuery.trim() ? `Instant matches (${results.length})` : 'Popular Creations'}
            </div>
            {results.length === 0 ? (
              <p style={{ color: 'var(--ink-secondary)', padding: '18px 0' }}>
                No pieces matched “{searchQuery}”. Try searching for Mala, Kundan, Bangles, or Islamic.
              </p>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 14 }}>
                {results.map((p) => (
                  <Link
                    key={p.id}
                    to={`/products/${p.slug}`}
                    onClick={() => setDrawer('searchOpen', false)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      padding: 8,
                      background: 'var(--bg-surface)',
                      border: '1px solid var(--border-hairline)',
                      borderRadius: 'var(--radius-xs)',
                    }}
                  >
                    <img src={p.images[0]?.url} alt={p.title} style={{ width: 56, height: 56, objectFit: 'cover', flexShrink: 0 }} />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 12.5, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {p.title}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--accent-gold)', fontWeight: 600 }}>
                        {formatPkr(p.price)}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};
