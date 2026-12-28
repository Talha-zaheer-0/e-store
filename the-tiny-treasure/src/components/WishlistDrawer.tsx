import React from 'react';
import { Link } from 'react-router-dom';
import { Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPkr } from '../services/formatters';

export const WishlistDrawer: React.FC = () => {
  const { wishlist, products, drawerState, setDrawer, toggleWishlist, openQuickVariant } = useStore();

  if (!drawerState.wishlistOpen) return null;
  const savedItems = products.filter((p) => wishlist.includes(p.id));

  return (
    <>
      <div className="backdrop" onClick={() => setDrawer('wishlistOpen', false)} />
      <aside className="drawer drawer-right" role="dialog" aria-modal="true" aria-label="Saved Wishlist">
        <div className="drawer-header">
          <div>
            <h2>Saved Treasures</h2>
            <p style={{ fontSize: 12, color: 'var(--ink-muted)' }}>{savedItems.length} item{savedItems.length === 1 ? '' : 's'}</p>
          </div>
          <button type="button" className="icon-btn" aria-label="Close wishlist" onClick={() => setDrawer('wishlistOpen', false)}>
            <X size={20} />
          </button>
        </div>

        <div className="drawer-body">
          {savedItems.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '48px 16px' }}>
              <p style={{ fontFamily: 'var(--font-display)', fontSize: 22, marginBottom: 8 }}>Nothing saved yet</p>
              <p style={{ fontSize: 13, color: 'var(--ink-secondary)' }}>
                Tap the heart icon on any piece to curate your Shaadi shortlist.
              </p>
            </div>
          ) : (
            savedItems.map((p) => (
              <div key={p.id} className="cart-item-row">
                <Link to={`/products/${p.slug}`} onClick={() => setDrawer('wishlistOpen', false)}>
                  <img src={p.images[0]?.url} alt={p.title} />
                </Link>
                <div>
                  <Link
                    to={`/products/${p.slug}`}
                    onClick={() => setDrawer('wishlistOpen', false)}
                    style={{ fontWeight: 600, fontSize: 13, display: 'block' }}
                  >
                    {p.title}
                  </Link>
                  <div style={{ fontSize: 12.5, fontWeight: 700, marginTop: 4 }}>{formatPkr(p.price)}</div>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    style={{ marginTop: 8, height: 30 }}
                    onClick={() => {
                      setDrawer('wishlistOpen', false);
                      openQuickVariant(p);
                    }}
                  >
                    Select Options
                  </button>
                </div>
                <button
                  type="button"
                  aria-label={`Remove ${p.title} from wishlist`}
                  style={{ color: 'var(--ink-muted)', padding: 4 }}
                  onClick={() => toggleWishlist(p.id)}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))
          )}
        </div>
      </aside>
    </>
  );
};
