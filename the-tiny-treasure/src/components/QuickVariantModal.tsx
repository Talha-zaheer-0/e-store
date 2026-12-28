import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPkr } from '../services/formatters';

export const QuickVariantModal: React.FC = () => {
  const { quickVariantProduct, closeQuickVariant, addToCart, setDrawer } = useStore();
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    setSelectedIdx(0);
    setQty(1);
  }, [quickVariantProduct?.id]);

  useEffect(() => {
    if (!quickVariantProduct) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeQuickVariant();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [quickVariantProduct, closeQuickVariant]);

  if (!quickVariantProduct) return null;

  const variant = quickVariantProduct.variants[selectedIdx] ?? quickVariantProduct.variants[0];

  const handleAdd = () => {
    addToCart(quickVariantProduct, variant, qty);
    closeQuickVariant();
    setDrawer('cartOpen', true);
  };

  return (
    <>
      <div className="backdrop" onClick={closeQuickVariant} />
      <div className="modal-center" role="dialog" aria-modal="true" aria-labelledby="qv-title">
        <div className="modal-card">
          <div className="drawer-header">
            <h2 id="qv-title" style={{ fontSize: 22 }}>Select Options</h2>
            <button type="button" className="icon-btn" aria-label="Close options modal" onClick={closeQuickVariant}>
              <X size={18} />
            </button>
          </div>
          <div style={{ padding: 22, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 22 }}>
            <div style={{ aspectRatio: '1/1', overflow: 'hidden', background: 'var(--bg-subtle)', border: '1px solid var(--border-hairline)' }}>
              <img
                src={variant?.image || quickVariantProduct.images[0]?.url}
                alt={`${quickVariantProduct.title} — ${variant?.color}`}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <span className="product-cat">{quickVariantProduct.categoryName}</span>
                <h3 style={{ fontSize: 24, marginTop: 4 }}>{quickVariantProduct.title}</h3>
                <div className="product-price-row" style={{ marginTop: 8 }}>
                  <span className="pdp-price" style={{ fontSize: 20 }}>{formatPkr(variant.price)}</span>
                  {variant.compareAtPrice && variant.compareAtPrice > variant.price && (
                    <span className="price-compare">{formatPkr(variant.compareAtPrice)}</span>
                  )}
                </div>
              </div>

              <div>
                <div style={{ fontSize: 12, fontWeight: 600 }}>
                  Color / Finish: <span style={{ color: 'var(--accent-gold)' }}>{variant.color}</span>
                </div>
                <div className="swatch-grid">
                  {quickVariantProduct.variants.map((v, i) => (
                    <button
                      key={v.sku}
                      type="button"
                      className={`swatch-btn ${i === selectedIdx ? 'active' : ''}`}
                      onClick={() => setSelectedIdx(i)}
                      aria-pressed={i === selectedIdx}
                    >
                      <span className="swatch-dot" style={{ backgroundColor: v.hex }} />
                      {v.color}
                    </button>
                  ))}
                </div>
              </div>

              <div className="qty-row">
                <div className="qty-stepper">
                  <button type="button" aria-label="Decrease quantity" onClick={() => setQty((q) => Math.max(1, q - 1))}>
                    <Minus size={14} />
                  </button>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={qty}
                    onChange={(e) => setQty(Math.max(1, Math.min(20, Number(e.target.value) || 1)))}
                    aria-label="Quantity"
                  />
                  <button type="button" aria-label="Increase quantity" onClick={() => setQty((q) => Math.min(20, q + 1))}>
                    <Plus size={14} />
                  </button>
                </div>
                <button type="button" className="btn btn-primary" style={{ flex: 1 }} onClick={handleAdd}>
                  Add to Cart
                </button>
              </div>

              <Link
                to={`/products/${quickVariantProduct.slug}`}
                className="view-all-link"
                style={{ alignSelf: 'flex-start', marginTop: 4 }}
                onClick={closeQuickVariant}
              >
                View Full Details
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
