import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Maximize2,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  X,
} from 'lucide-react';
import { BRAND } from '../config/brand';
import { useStore } from '../context/StoreContext';
import { formatPkr } from '../services/formatters';
import { applySeo, buildProductJsonLd } from '../services/seo';
import { buildSingleProductWhatsAppUrl } from '../services/whatsappCheckout';
import { LightboxModal } from '../components/LightboxModal';
import { ProductCard } from '../components/ProductCard';
import { StarRating } from '../components/StarRating';

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { products, categories, reviews, addToCart, setDrawer, addReview, submitQuestion } = useStore();

  const product = useMemo(
    () => products.find((p) => p.slug === slug) ?? products[0],
    [products, slug]
  );

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [deliveryOpen, setDeliveryOpen] = useState(true);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  // Review state
  const [reviewFormOpen, setReviewFormOpen] = useState(false);
  const [reviewSort, setReviewSort] = useState<'newest' | 'highest'>('newest');
  const [revAuthor, setRevAuthor] = useState('');
  const [revCity, setRevCity] = useState('Karachi');
  const [revRating, setRevRating] = useState(5);
  const [revTitle, setRevTitle] = useState('');
  const [revComment, setRevComment] = useState('');

  // Question modal state
  const [questionModalOpen, setQuestionModalOpen] = useState(false);
  const [qName, setQName] = useState('');
  const [qEmail, setQEmail] = useState('');
  const [qText, setQText] = useState('');

  useEffect(() => {
    setSelectedVariantIdx(0);
    setActiveImageIdx(0);
    setQty(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [product.id]);

  const activeVariant = product.variants[selectedVariantIdx] ?? product.variants[0];

  useEffect(() => {
    applySeo({
      title: `${product.title} — ${BRAND.name}`,
      description: product.shortDescription,
      canonicalPath: `/products/${product.slug}`,
      jsonLd: buildProductJsonLd(product, activeVariant.price, activeVariant.sku),
    });
  }, [product, activeVariant.price, activeVariant.sku]);

  const productReviews = useMemo(() => {
    const matched = reviews.filter((r) => r.productId === product.id);
    const base = matched.length > 0 ? matched : reviews.slice(0, 3);
    return [...base].sort((a, b) =>
      reviewSort === 'highest' ? b.rating - a.rating : b.date.localeCompare(a.date)
    );
  }, [reviews, product.id, reviewSort]);

  const avgRating = useMemo(() => {
    if (productReviews.length === 0) return product.rating;
    const sum = productReviews.reduce((s, r) => s + r.rating, 0);
    return sum / productReviews.length;
  }, [productReviews, product.rating]);

  const crossSell = useMemo(
    () => products.filter((p) => !p.isLeftover && p.id !== product.id).slice(0, 4),
    [products, product.id]
  );

  const handleSelectVariant = (idx: number) => {
    setSelectedVariantIdx(idx);
    const v = product.variants[idx];
    if (v && product.images[v.galleryIndex]) {
      setActiveImageIdx(v.galleryIndex);
    }
  };

  const handleAddToCart = () => {
    addToCart(product, activeVariant, qty);
    setDrawer('cartOpen', true);
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!revAuthor.trim() || !revComment.trim()) return;
    addReview({
      productId: product.id,
      productSlug: product.slug,
      productTitle: product.title,
      author: revAuthor.trim(),
      city: revCity.trim() || 'Pakistan',
      rating: revRating,
      title: revTitle.trim() || 'Verified review',
      comment: revComment.trim(),
      variantColor: activeVariant.color,
    });
    setRevAuthor('');
    setRevTitle('');
    setRevComment('');
    setReviewFormOpen(false);
  };

  const handleAskQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!qName.trim() || !qEmail.trim() || !qText.trim()) return;
    submitQuestion({
      productId: product.id,
      productTitle: product.title,
      variantColor: activeVariant.color,
      name: qName.trim(),
      email: qEmail.trim(),
      question: qText.trim(),
    });
    setQName('');
    setQEmail('');
    setQText('');
    setQuestionModalOpen(false);
  };

  const currentImage = product.images[activeImageIdx] ?? product.images[0];
  const waHref = buildSingleProductWhatsAppUrl(product, activeVariant.color, activeVariant.sku, activeVariant.price);

  return (
    <div>
      {/* 1. Header (persistent in AppShell) & Breadcrumb */}
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <div className="container">
          <ol className="breadcrumb-list">
            <li><Link to="/">Home</Link></li>
            <li><ChevronRight size={13} /></li>
            <li><Link to={`/collections/${product.categorySlug}`}>{product.categoryName}</Link></li>
            <li><ChevronRight size={13} /></li>
            <li className="breadcrumb-current">{product.title}</li>
          </ol>
        </div>
      </nav>

      {/* 2 & 3. Product Gallery + Buy Box & Variants */}
      <section className="container">
        <div className="pdp-grid">
          <div className="pdp-gallery">
            <div className="pdp-main-frame">
              <img src={currentImage?.url} alt={currentImage?.alt || product.title} />
              <span className="gallery-counter">
                {activeImageIdx + 1} / {product.images.length}
              </span>
              <button
                type="button"
                className="gallery-arrow prev"
                aria-label="Previous gallery image"
                onClick={() => setActiveImageIdx((i) => (i - 1 + product.images.length) % product.images.length)}
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                className="gallery-arrow next"
                aria-label="Next gallery image"
                onClick={() => setActiveImageIdx((i) => (i + 1) % product.images.length)}
              >
                <ChevronRight size={18} />
              </button>
              <button
                type="button"
                className="gallery-zoom-btn"
                aria-label="Enlarge image in lightbox"
                onClick={() => setLightboxOpen(true)}
              >
                <Maximize2 size={17} />
              </button>
            </div>

            <div className="pdp-thumbs" role="tablist" aria-label="Product gallery thumbnails">
              {product.images.map((img, i) => (
                <button
                  key={`${img.url}-${i}`}
                  type="button"
                  role="tab"
                  aria-selected={i === activeImageIdx}
                  className={`pdp-thumb ${i === activeImageIdx ? 'active' : ''}`}
                  onClick={() => setActiveImageIdx(i)}
                >
                  <img src={img.url} alt={img.label} />
                </button>
              ))}
            </div>
          </div>

          <div className="pdp-buybox">
            <div>
              <span className="section-eyebrow">{product.categoryName} · {product.trend ?? 'Signature Collection'}</span>
              <h1 className="pdp-title">{product.title}</h1>
            </div>

            <div className="pdp-rating-line">
              <StarRating rating={avgRating} size={15} showValue count={product.reviewCount} />
              <span>·</span>
              <span className="mono">{activeVariant.sku}</span>
            </div>

            <div className="pdp-price-block">
              <span className="pdp-price">{formatPkr(activeVariant.price)}</span>
              {activeVariant.compareAtPrice && activeVariant.compareAtPrice > activeVariant.price && (
                <span className="price-compare" style={{ fontSize: 16 }}>
                  {formatPkr(activeVariant.compareAtPrice)}
                </span>
              )}
              {product.discountPercent && product.discountPercent > 0 && (
                <span className="badge badge-sale">-{product.discountPercent}%</span>
              )}
              <span className={`badge ${product.stockStatus === 'In Stock' ? 'badge-stock' : 'badge-low'}`}>
                {product.stockStatus}
              </span>
            </div>

            <p style={{ fontSize: 14, color: 'var(--ink-secondary)', lineHeight: 1.6 }}>
              {product.shortDescription}
            </p>

            {/* Color Swatches */}
            <div>
              <div style={{ fontSize: 12.5, fontWeight: 600 }}>
                Color Swatch: <span style={{ color: 'var(--accent-gold)' }}>{activeVariant.color}</span>
              </div>
              <div className="swatch-grid">
                {product.variants.map((v, idx) => (
                  <button
                    key={v.sku}
                    type="button"
                    className={`swatch-btn ${idx === selectedVariantIdx ? 'active' : ''}`}
                    aria-pressed={idx === selectedVariantIdx}
                    onClick={() => handleSelectVariant(idx)}
                  >
                    <span className="swatch-dot" style={{ backgroundColor: v.hex }} />
                    <span>{v.color}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity & Add to Cart */}
            <div className="qty-row">
              <div className="qty-stepper">
                <button type="button" aria-label="Decrease quantity" onClick={() => setQty((q) => Math.max(1, q - 1))}>
                  <Minus size={15} />
                </button>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={qty}
                  aria-label="Quantity"
                  onChange={(e) => setQty(Math.max(1, Math.min(20, Number(e.target.value) || 1)))}
                />
                <button type="button" aria-label="Increase quantity" onClick={() => setQty((q) => Math.min(20, q + 1))}>
                  <Plus size={15} />
                </button>
              </div>
              <button type="button" className="btn btn-primary" style={{ flex: 1 }} onClick={handleAddToCart}>
                <ShoppingBag size={16} /> Add to Cart
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <a href={waHref} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp">
                <MessageCircle size={15} /> Ask on WhatsApp
              </a>
              <button type="button" className="btn btn-outline" onClick={() => setQuestionModalOpen(true)}>
                <HelpCircle size={15} /> Ask a Question
              </button>
            </div>

            <div className="pdp-meta-line">
              <span>Availability: <strong>{activeVariant.stock} units ready to dispatch</strong></span>
              <span>·</span>
              <span>Flat Pakistan Delivery: <strong>Rs {BRAND.flatDeliveryPkr}</strong></span>
            </div>

            {/* Delivery & returns accordion */}
            <div className="accordion-item">
              <button
                type="button"
                className="accordion-trigger"
                aria-expanded={deliveryOpen}
                onClick={() => setDeliveryOpen((o) => !o)}
              >
                <span>Delivery & returns</span>
                <ChevronDown size={16} style={{ transform: deliveryOpen ? 'rotate(180deg)' : 'none', transition: 'transform 200ms ease' }} />
              </button>
              {deliveryOpen && (
                <div className="accordion-panel">
                  <p><strong>Pakistan Dispatch:</strong> {BRAND.dispatchHours}. Flat Rs {BRAND.flatDeliveryPkr} shipping (free over {formatPkr(BRAND.freeShippingThresholdPkr)}).</p>
                  <p><strong>International Shipping:</strong> {BRAND.internationalTimeline} to UK, US, UAE, Canada & Europe.</p>
                  <p><strong>{BRAND.returnWindowDays}-Day Returns:</strong> Easy exchange or store refund on unworn items with original seal and velvet keepsake packaging.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 4. Customer Reviews */}
      <section className="section section-subtle" id="reviews">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="section-eyebrow">Verified Feedback</span>
              <h2 className="section-title">Customer Reviews</h2>
            </div>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
              <label htmlFor="review-sort" className="sr-only">Sort reviews</label>
              <select
                id="review-sort"
                className="field-select inline"
                value={reviewSort}
                onChange={(e) => setReviewSort(e.target.value as 'newest' | 'highest')}
              >
                <option value="newest">Sort: Newest</option>
                <option value="highest">Sort: Highest Rating</option>
              </select>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => setReviewFormOpen((o) => !o)}>
                Write a review
              </button>
            </div>
          </div>

          <div className="review-breakdown">
            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 6 }}>
              <div className="rating-big">{avgRating.toFixed(2)}</div>
              <div style={{ fontSize: 13, fontWeight: 600 }}>out of 5</div>
              <StarRating rating={avgRating} size={16} />
              <span style={{ fontSize: 12, color: 'var(--ink-muted)' }}>Based on {productReviews.length} shown reviews</span>
            </div>
            <div>
              {[5, 4, 3, 2, 1].map((stars) => {
                const count = productReviews.filter((r) => Math.round(r.rating) === stars).length;
                const pct = productReviews.length ? Math.round((count / productReviews.length) * 100) : 0;
                return (
                  <div key={stars} className="star-bar-row">
                    <span>{stars} ★</span>
                    <div className="star-bar-track">
                      <div className="star-bar-fill" style={{ width: `${pct}%` }} />
                    </div>
                    <span style={{ textAlign: 'right', color: 'var(--ink-muted)' }}>{pct}%</span>
                  </div>
                );
              })}
            </div>
          </div>

          {reviewFormOpen && (
            <form onSubmit={handleSubmitReview} className="panel form-stack" style={{ marginBottom: 24, maxWidth: 640 }}>
              <h3 style={{ fontSize: 24 }}>Share your experience</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div className="form-field">
                  <label htmlFor="rev-name" className="form-label">Your Name</label>
                  <input id="rev-name" className="field-input" required value={revAuthor} onChange={(e) => setRevAuthor(e.target.value)} />
                </div>
                <div className="form-field">
                  <label htmlFor="rev-city" className="form-label">City</label>
                  <input id="rev-city" className="field-input" value={revCity} onChange={(e) => setRevCity(e.target.value)} />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 14 }}>
                <div className="form-field">
                  <label htmlFor="rev-rating" className="form-label">Rating</label>
                  <select id="rev-rating" className="field-select" value={revRating} onChange={(e) => setRevRating(Number(e.target.value))}>
                    <option value={5}>5 Stars</option>
                    <option value={4}>4 Stars</option>
                    <option value={3}>3 Stars</option>
                    <option value={2}>2 Stars</option>
                    <option value={1}>1 Star</option>
                  </select>
                </div>
                <div className="form-field">
                  <label htmlFor="rev-title" className="form-label">Headline</label>
                  <input id="rev-title" className="field-input" value={revTitle} onChange={(e) => setRevTitle(e.target.value)} placeholder="e.g., Stunning bridal polish" />
                </div>
              </div>
              <div className="form-field">
                <label htmlFor="rev-comment" className="form-label">Review</label>
                <textarea id="rev-comment" className="field-textarea" rows={3} required value={revComment} onChange={(e) => setRevComment(e.target.value)} />
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button type="submit" className="btn btn-primary btn-sm">Publish Review</button>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => setReviewFormOpen(false)}>Cancel</button>
              </div>
            </form>
          )}

          <div className="reviews-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))' }}>
            {productReviews.map((rev) => (
              <article key={rev.id} className="review-card">
                <div className="review-body">
                  <StarRating rating={rev.rating} size={13} />
                  <div className="review-title">{rev.title}</div>
                  <p className="review-text">{rev.comment}</p>
                  <div className="review-meta">
                    <span>{rev.author} · {rev.city} {rev.variantColor ? `· ${rev.variantColor}` : ''}</span>
                    <span className="verified-tag">Verified</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Description & Care Block */}
      <section className="section">
        <div className="container">
          <div style={{ maxWidth: 860 }}>
            <span className="section-eyebrow">Editorial Details</span>
            <h2 className="section-title" style={{ marginBottom: 24 }}>Description & Care</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 24 }}>
              <div className="panel">
                <h3 style={{ fontSize: 22, marginBottom: 8 }}>Occasion Fit</h3>
                <p style={{ fontSize: 13.5, color: 'var(--ink-secondary)' }}>{product.description.occasionFit}</p>
              </div>
              <div className="panel">
                <h3 style={{ fontSize: 22, marginBottom: 8 }}>Materials & Craftsmanship</h3>
                <p style={{ fontSize: 13.5, color: 'var(--ink-secondary)' }}>
                  {product.description.materials} {product.description.craftsmanship}
                </p>
              </div>
              <div className="panel">
                <h3 style={{ fontSize: 22, marginBottom: 8 }}>Styling Pairings</h3>
                <p style={{ fontSize: 13.5, color: 'var(--ink-secondary)' }}>{product.description.stylingPairings}</p>
              </div>
              <div className="panel">
                <h3 style={{ fontSize: 22, marginBottom: 8 }}>Storage & Care</h3>
                <p style={{ fontSize: 13.5, color: 'var(--ink-secondary)' }}>{product.description.careInstructions}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Browse Collection Section (All 17 categories) */}
      <section className="collection-strip">
        <div className="container">
          <div className="section-head" style={{ marginBottom: 14 }}>
            <h2 className="section-title" style={{ fontSize: 26 }}>Browse Collection</h2>
          </div>
          <div className="cat-carousel">
            {categories.map((cat) => (
              <Link key={cat.slug} to={`/collections/${cat.slug}`} className="cat-circle-item">
                <span className="cat-circle-frame">
                  <img src={cat.thumbnail} alt={cat.name} loading="lazy" />
                </span>
                <span className="cat-circle-label">{cat.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 7. You May Also Like */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="section-eyebrow">Complete The Look</span>
              <h2 className="section-title">You May Also Like</h2>
            </div>
            <Link to="/collections/all" className="view-all-link">View All</Link>
          </div>
          <div className="product-grid">
            {crossSell.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>

      <LightboxModal
        images={product.images}
        index={activeImageIdx}
        open={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        onChangeIndex={setActiveImageIdx}
      />

      {questionModalOpen && (
        <>
          <div className="backdrop" onClick={() => setQuestionModalOpen(false)} />
          <div className="modal-center" role="dialog" aria-modal="true" aria-label="Ask a question">
            <div className="modal-card">
              <div className="drawer-header">
                <h2>Ask a Question</h2>
                <button type="button" className="icon-btn" aria-label="Close modal" onClick={() => setQuestionModalOpen(false)}>
                  <X size={18} />
                </button>
              </div>
              <form onSubmit={handleAskQuestion} className="form-stack" style={{ padding: 24 }}>
                <p style={{ fontSize: 13, color: 'var(--ink-secondary)' }}>
                  Inquiring about <strong>{product.title}</strong> ({activeVariant.color})
                </p>
                <div className="form-field">
                  <label htmlFor="q-name" className="form-label">Name</label>
                  <input id="q-name" className="field-input" required value={qName} onChange={(e) => setQName(e.target.value)} />
                </div>
                <div className="form-field">
                  <label htmlFor="q-email" className="form-label">Email</label>
                  <input id="q-email" type="email" className="field-input" required value={qEmail} onChange={(e) => setQEmail(e.target.value)} />
                </div>
                <div className="form-field">
                  <label htmlFor="q-text" className="form-label">Your Question</label>
                  <textarea id="q-text" className="field-textarea" rows={3} required value={qText} onChange={(e) => setQText(e.target.value)} placeholder="Ask about chain length, matching bangles, or custom delivery..." />
                </div>
                <button type="submit" className="btn btn-primary">Send Question</button>
              </form>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
