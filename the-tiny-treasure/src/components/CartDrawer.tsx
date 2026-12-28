import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Copy, ExternalLink, MessageCircle, Minus, Plus, ShieldCheck, Trash2, X } from 'lucide-react';
import { BRAND } from '../config/brand';
import { useStore } from '../context/StoreContext';
import { formatPkr } from '../services/formatters';
import { buildValidatedOrderDraft } from '../services/whatsappCheckout';
import type { OrderDraft } from '../types';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    cartCount,
    cartSubtotal,
    products,
    authUser,
    drawerState,
    setDrawer,
    updateCartQuantity,
    removeFromCart,
    recordOrderIntent,
    pushToast,
  } = useStore();

  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [activeDraft, setActiveDraft] = useState<OrderDraft | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!drawerState.cartOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawer('cartOpen', false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawerState.cartOpen, setDrawer]);

  if (!drawerState.cartOpen) return null;

  const shippingFee = cartSubtotal === 0 || cartSubtotal >= BRAND.freeShippingThresholdPkr ? 0 : BRAND.flatDeliveryPkr;
  const grandTotal = cartSubtotal + shippingFee;

  const handleWhatsAppPurchase = () => {
    setCheckoutError(null);
    setIsSubmitting(true);

    const result = buildValidatedOrderDraft(cart, products, authUser);
    if (!result.ok || !result.draft) {
      setCheckoutError(result.error ?? 'Unable to validate cart for WhatsApp checkout.');
      setIsSubmitting(false);
      return;
    }

    // Audit ORDER_INTENT_CREATED *before* triggering WhatsApp redirect
    recordOrderIntent(result.draft);
    setActiveDraft(result.draft);

    try {
      const popup = window.open(result.draft.whatsappUrl, '_blank', 'noopener,noreferrer');
      if (!popup) {
        pushToast('Popup blocked — use the direct WhatsApp button or copy order message below.', 'info');
      } else {
        pushToast(`Order intent ${result.draft.inquiryRef} opened in WhatsApp`, 'success');
      }
    } catch {
      pushToast('Use the fallback WhatsApp link below to send your order.', 'info');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyMessage = async () => {
    if (!activeDraft) return;
    try {
      await navigator.clipboard.writeText(activeDraft.whatsappMessage);
      setCopied(true);
      pushToast('Order summary copied to clipboard', 'success');
      setTimeout(() => setCopied(false), 2500);
    } catch {
      pushToast('Copy failed — please select text manually', 'error');
    }
  };

  return (
    <>
      <div className="backdrop" onClick={() => setDrawer('cartOpen', false)} />
      <aside className="drawer drawer-right" role="dialog" aria-modal="true" aria-label="Shopping Bag">
        <div className="drawer-header">
          <div>
            <h2>Shopping Bag</h2>
            <p style={{ fontSize: 12, color: 'var(--ink-muted)' }}>{cartCount} piece{cartCount === 1 ? '' : 's'} selected</p>
          </div>
          <button type="button" className="icon-btn" aria-label="Close shopping bag" onClick={() => setDrawer('cartOpen', false)}>
            <X size={20} />
          </button>
        </div>

        <div className="drawer-body">
          {cart.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '48px 16px' }}>
              <p style={{ fontFamily: 'var(--font-display)', fontSize: 24, marginBottom: 8 }}>Your treasure bag is empty</p>
              <p style={{ color: 'var(--ink-secondary)', fontSize: 13, marginBottom: 20 }}>
                Explore Kundan bridals, Reverse AD mala sets, and heritage bangles crafted in Karachi.
              </p>
              <Link to="/collections/bridals" className="btn btn-primary" onClick={() => setDrawer('cartOpen', false)}>
                Explore Bridals
              </Link>
            </div>
          ) : (
            <div>
              {cart.map((item) => (
                <div key={item.key} className="cart-item-row">
                  <Link to={`/products/${item.slug}`} onClick={() => setDrawer('cartOpen', false)}>
                    <img src={item.image} alt={item.title} />
                  </Link>
                  <div style={{ minWidth: 0 }}>
                    <Link
                      to={`/products/${item.slug}`}
                      onClick={() => setDrawer('cartOpen', false)}
                      style={{ fontWeight: 600, fontSize: 13, lineHeight: 1.3, display: 'block' }}
                    >
                      {item.title}
                    </Link>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4, fontSize: 11.5, color: 'var(--ink-muted)' }}>
                      <span className="swatch-dot" style={{ backgroundColor: item.hex }} />
                      <span>{item.color}</span>
                      <span className="mono">{item.variantSku}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 10 }}>
                      <div className="qty-stepper" style={{ height: 30 }}>
                        <button type="button" style={{ width: 26 }} aria-label="Decrease quantity" onClick={() => updateCartQuantity(item.key, item.quantity - 1)}>
                          <Minus size={12} />
                        </button>
                        <input
                          type="number"
                          value={item.quantity}
                          readOnly
                          aria-label="Quantity"
                          style={{ width: 28, fontSize: 12 }}
                        />
                        <button type="button" style={{ width: 26 }} aria-label="Increase quantity" onClick={() => updateCartQuantity(item.key, item.quantity + 1)}>
                          <Plus size={12} />
                        </button>
                      </div>
                      <button
                        type="button"
                        aria-label={`Remove ${item.title}`}
                        style={{ color: 'var(--ink-muted)', padding: 4 }}
                        onClick={() => removeFromCart(item.key)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right', fontWeight: 700, fontSize: 13, fontVariantNumeric: 'tabular-nums' }}>
                    {formatPkr(item.unitPrice * item.quantity)}
                  </div>
                </div>
              ))}
            </div>
          )}

          {checkoutError && (
            <div className="alert-box alert-error" style={{ marginTop: 16 }}>
              {checkoutError}
            </div>
          )}

          {activeDraft && (
            <div className="alert-box alert-success" style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700 }}>
                <CheckCircle2 size={15} />
                ORDER_INTENT_CREATED: <span className="mono">{activeDraft.inquiryRef}</span>
              </div>
              <p style={{ fontSize: 12 }}>
                Your catalog summary has been validated against authoritative PKR pricing ({formatPkr(activeDraft.totalPkr)}) and logged before handoff.
                Your bag remains preserved if WhatsApp was blocked.
              </p>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 4 }}>
                <a
                  href={activeDraft.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-whatsapp btn-sm"
                >
                  <ExternalLink size={13} /> Open WhatsApp
                </a>
                <button type="button" className="btn btn-outline btn-sm" onClick={handleCopyMessage}>
                  <Copy size={13} /> {copied ? 'Copied!' : 'Copy Summary'}
                </button>
              </div>
            </div>
          )}
        </div>

        {cart.length > 0 && (
          <div className="drawer-footer">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13, marginBottom: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--ink-secondary)' }}>
                <span>Subtotal</span>
                <span style={{ fontVariantNumeric: 'tabular-nums' }}>{formatPkr(cartSubtotal)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--ink-secondary)' }}>
                <span>Pakistan Flat Shipping</span>
                <span>{shippingFee === 0 ? 'FREE' : formatPkr(shippingFee)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: 16, paddingTop: 8, borderTop: '1px solid var(--border-hairline)' }}>
                <span>Estimated Total</span>
                <span style={{ fontVariantNumeric: 'tabular-nums' }}>{formatPkr(grandTotal)}</span>
              </div>
            </div>

            <button
              type="button"
              className="btn btn-whatsapp btn-block"
              disabled={isSubmitting}
              onClick={handleWhatsAppPurchase}
            >
              <MessageCircle size={16} />
              {isSubmitting ? 'Validating Catalog…' : 'Purchase via WhatsApp'}
            </button>
            <p style={{ marginTop: 10, fontSize: 11, color: 'var(--ink-muted)', display: 'flex', alignItems: 'center', gap: 5, justifyContent: 'center' }}>
              <ShieldCheck size={12} /> Snapshot-verified PKR pricing · Idempotent ref logged
            </p>
          </div>
        )}
      </aside>
    </>
  );
};
