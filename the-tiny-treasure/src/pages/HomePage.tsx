import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, Gift, Play, RefreshCw, Truck } from 'lucide-react';
import { ACCESSORIES_STRIP, STYLE_SECTIONS, TREND_TILES } from '../data/categories';
import { STORE_RATING_SUMMARY } from '../data/reviews';
import { BRAND } from '../config/brand';
import { useStore } from '../context/StoreContext';
import { applySeo, buildOrganizationJsonLd } from '../services/seo';
import { ProductCard } from '../components/ProductCard';
import { StarRating } from '../components/StarRating';
import type { SectionBlock } from '../types';

export const HomePage: React.FC = () => {
  const { categories, products, publishedSections, liveBanners, reviews } = useStore();

  const [arrivalTab, setArrivalTab] = useState<'new' | 'top'>('new');
  const [discountTab, setDiscountTab] = useState<'upto-60' | 'upto-40'>('upto-60');
  const [leftoversShown, setLeftoversShown] = useState(6);
  const [scrollRatio, setScrollRatio] = useState({ width: 28, left: 0 });
  const catRailRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    applySeo({
      title: `${BRAND.name} — Bridal & Heritage Jewelry | Karachi`,
      description:
        'Shop handcrafted Kundan, Reverse AD, Cubic Zirconia, Gold Plated bridal sets, bangles, mala sets, jhumkas, and Islamic calligraphy jewelry. Flat PKR 250 delivery across Pakistan.',
      canonicalPath: '/',
      jsonLd: buildOrganizationJsonLd(),
    });
  }, []);

  const coreProducts = useMemo(() => products.filter((p) => !p.isLeftover), [products]);
  const leftoverProducts = useMemo(() => products.filter((p) => p.isLeftover), [products]);

  const arrivalItems = useMemo(() => {
    return arrivalTab === 'new'
      ? coreProducts.filter((p) => p.isNew).slice(0, 8)
      : coreProducts.filter((p) => p.isTopSeller).slice(0, 8);
  }, [coreProducts, arrivalTab]);

  const discountedItems = useMemo(() => {
    if (discountTab === 'upto-60') {
      return coreProducts.filter((p) => (p.discountPercent ?? 0) >= 42).slice(0, 4);
    }
    return coreProducts.filter((p) => (p.discountPercent ?? 0) > 0 && (p.discountPercent ?? 0) <= 42).slice(0, 4);
  }, [coreProducts, discountTab]);

  const activeHero = useMemo(() => {
    return liveBanners.find((b) => b.enabled && b.status === 'live') ?? liveBanners[0];
  }, [liveBanners]);

  const trendingShelves = useMemo(
    () => [
      { title: 'Bangles', slug: 'bangles', items: coreProducts.filter((p) => p.categorySlug === 'bangles').slice(0, 4) },
      { title: 'Necklace Sets', slug: 'necklace', items: coreProducts.filter((p) => p.categorySlug === 'necklace' || p.categorySlug === 'bridals').slice(0, 4) },
      { title: 'Earrings', slug: 'earrings', items: coreProducts.filter((p) => p.categorySlug === 'earrings').slice(0, 4) },
      { title: 'Locket Sets', slug: 'locket-sets', items: coreProducts.filter((p) => p.categorySlug === 'locket-sets' || p.categorySlug === 'pendants').slice(0, 4) },
      { title: 'Islamic Calligraphy', slug: 'islamic', items: coreProducts.filter((p) => p.categorySlug === 'islamic').slice(0, 4) },
      { title: 'Mala Sets', slug: 'mala-sets', items: coreProducts.filter((p) => p.categorySlug === 'mala-sets').slice(0, 4) },
    ],
    [coreProducts]
  );

  const handleCatScroll = () => {
    const el = catRailRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 0) {
      setScrollRatio({ width: 100, left: 0 });
      return;
    }
    const width = Math.max(18, Math.round((el.clientWidth / el.scrollWidth) * 100));
    const left = Math.round((el.scrollLeft / maxScroll) * (100 - width));
    setScrollRatio({ width, left });
  };

  const nudgeCarousel = (dir: -1 | 1) => {
    catRailRef.current?.scrollBy({ left: dir * 320, behavior: 'smooth' });
  };

  const renderSection = (block: SectionBlock) => {
    switch (block.type) {
      case 'collection_carousel':
        return (
          <section key={block.id} className="collection-strip" aria-label="Shop by Category">
            <div className="container">
              <div className="carousel-shell">
                <button
                  type="button"
                  className="carousel-nav-btn prev"
                  aria-label="Scroll categories left"
                  onClick={() => nudgeCarousel(-1)}
                >
                  <ChevronLeft size={16} />
                </button>

                <div ref={catRailRef} className="cat-carousel" onScroll={handleCatScroll}>
                  {categories.map((cat) => (
                    <Link key={cat.slug} to={`/collections/${cat.slug}`} className="cat-circle-item">
                      <span className="cat-circle-frame">
                        <img src={cat.thumbnail} alt={cat.name} />
                      </span>
                      <span className="cat-circle-label">{cat.name}</span>
                    </Link>
                  ))}
                </div>

                <button
                  type="button"
                  className="carousel-nav-btn next"
                  aria-label="Scroll categories right"
                  onClick={() => nudgeCarousel(1)}
                >
                  <ChevronRight size={16} />
                </button>
              </div>
              <div className="carousel-progress-track" aria-hidden="true">
                <div
                  className="carousel-progress-thumb"
                  style={{ width: `${scrollRatio.width}%`, transform: `translateX(${scrollRatio.left}%)` }}
                />
              </div>
            </div>
          </section>
        );

      case 'hero_promo':
        return (
          <section key={block.id} className="hero-banner" aria-label="The Shaadi Edit Campaign">
            <img src={activeHero?.image || '/images/hero-shaadi.jpg'} alt="The Shaadi Edit Bridal Jewelry Campaign" className="hero-media" />
            <div className="hero-scrim" />
            <div className="container">
              <div className="hero-content">
                <span className="hero-eyebrow">Bridal & Festive Campaign · {BRAND.handle}</span>
                <h1 className="hero-title">
                  The <em>Shaadi</em> Edit
                </h1>
                <p className="hero-copy">
                  {activeHero?.subcopy ||
                    'Heirloom-inspired Kundan chokers, Turkish Reverse AD long malas, and emerald jhumkas tailored for Mehndi, Baraat, and Walima.'}
                </p>
                <div className="hero-ctas">
                  <Link to="/collections/bridals" className="btn btn-gold">
                    Shop Bridals <ArrowRight size={15} />
                  </Link>
                  <Link to="/products/antique-turkish-reverse-ad-stone-long-chain-mala-set" className="btn btn-outline-light">
                    Featured Mala Set
                  </Link>
                </div>
                <div className="hero-occasion-strip">
                  <Link to="/collections/earrings?occasion=Mehndi" className="hero-occasion-link">Mehndi Edit →</Link>
                  <Link to="/collections/bridals?occasion=Baraat" className="hero-occasion-link">Baraat Suites →</Link>
                  <Link to="/collections/necklace?trend=Cubic%20Zirconia" className="hero-occasion-link">Walima CZ →</Link>
                </div>
              </div>
            </div>
          </section>
        );

      case 'arrivals_bestsellers':
        return (
          <section key={block.id} className="section">
            <div className="container">
              <div className="section-head">
                <div>
                  <span className="section-eyebrow">Curated Weekly</span>
                  <h2 className="section-title">Arrivals & Best Sellers</h2>
                </div>
                <Link to="/collections/all" className="view-all-link">
                  View All <ArrowRight size={14} />
                </Link>
              </div>

              <div className="tabs-bar" role="tablist" aria-label="Product showcase tabs">
                <button
                  type="button"
                  role="tab"
                  aria-selected={arrivalTab === 'new'}
                  className={`tab-btn ${arrivalTab === 'new' ? 'active' : ''}`}
                  onClick={() => setArrivalTab('new')}
                >
                  New Arrivals
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={arrivalTab === 'top'}
                  className={`tab-btn ${arrivalTab === 'top' ? 'active' : ''}`}
                  onClick={() => setArrivalTab('top')}
                >
                  Top Sellers
                </button>
              </div>

              <div className="product-grid">
                {arrivalItems.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </div>
          </section>
        );

      case 'style_trends':
        return (
          <section key={block.id} className="section section-subtle">
            <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: 48 }}>
              {STYLE_SECTIONS.map((group) => (
                <div key={group.title}>
                  <div className="section-head" style={{ marginBottom: 18 }}>
                    <div>
                      <span className="section-eyebrow">{group.eyebrow}</span>
                      <h2 className="section-title" style={{ fontSize: 'clamp(1.5rem, 2.5vw, 2.1rem)' }}>
                        {group.title}
                      </h2>
                    </div>
                  </div>
                  <div className="style-grid">
                    {group.items.map((item) => (
                      <Link key={item.label} to={item.to} className="style-card">
                        <img src={item.image} alt={item.label} loading="lazy" />
                        <div className="style-card-body">
                          <div>
                            <div className="style-card-title">{item.label}</div>
                            <div className="style-card-sub">{item.sub}</div>
                          </div>
                          <ArrowRight size={15} />
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              ))}

              <div>
                <div className="section-head" style={{ marginBottom: 10 }}>
                  <div>
                    <span className="section-eyebrow">Signature Craft</span>
                    <h2 className="section-title">Shop By Trends</h2>
                  </div>
                </div>
                <div className="trends-grid">
                  {TREND_TILES.map((tile) => (
                    <Link key={tile.label} to={tile.to} className="trend-tile">
                      <img src={tile.image} alt={tile.label} loading="lazy" />
                      <div className="trend-overlay">
                        <h3>{tile.label}</h3>
                        <span>{tile.caption}</span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </section>
        );

      case 'discounts_leftovers': {
        const displayedLeftovers = leftoverProducts.slice(0, leftoversShown);
        const totalLeftovers = leftoverProducts.length;
        const pct = Math.min(100, Math.round((displayedLeftovers.length / Math.max(1, totalLeftovers)) * 100));

        return (
          <section key={block.id} className="section">
            <div className="container">
              <div className="section-head">
                <div>
                  <span className="section-eyebrow">Limited Vault Offers</span>
                  <h2 className="section-title">Special Discounts & Clearance</h2>
                </div>
                <Link to="/collections/all?discount=upto-60" className="view-all-link">
                  View All Sale <ArrowRight size={14} />
                </Link>
              </div>

              <div className="tabs-bar" role="tablist" aria-label="Discount tier tabs">
                <button
                  type="button"
                  role="tab"
                  aria-selected={discountTab === 'upto-60'}
                  className={`tab-btn ${discountTab === 'upto-60' ? 'active' : ''}`}
                  onClick={() => setDiscountTab('upto-60')}
                >
                  Upto 60% Off
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={discountTab === 'upto-40'}
                  className={`tab-btn ${discountTab === 'upto-40' ? 'active' : ''}`}
                  onClick={() => setDiscountTab('upto-40')}
                >
                  Upto 40% Off
                </button>
              </div>

              <div className="product-grid" style={{ marginBottom: 48 }}>
                {discountedItems.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>

              <div className="section-head" style={{ marginBottom: 20 }}>
                <div>
                  <span className="section-eyebrow" style={{ color: 'var(--accent-burgundy)' }}>Final Studio Lots</span>
                  <h2 className="section-title">Leftovers Sale</h2>
                  <p className="section-subtitle">
                    One-off archival pieces and remaining studio quantities marked down up to 60%.
                  </p>
                </div>
                <Link to="/collections/leftovers" className="view-all-link">
                  View All {totalLeftovers}
                </Link>
              </div>

              <div className="product-grid">
                {displayedLeftovers.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>

              <div className="leftovers-bar">
                <div>
                  <div style={{ fontSize: 13.5, fontWeight: 600 }}>
                    Showing {displayedLeftovers.length} of {totalLeftovers} products
                  </div>
                  <div className="progress-bar-wrap" aria-hidden="true">
                    <div className="progress-bar-fill" style={{ width: `${pct}%` }} />
                  </div>
                </div>
                {displayedLeftovers.length < totalLeftovers && (
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => setLeftoversShown((n) => Math.min(totalLeftovers, n + 12))}
                  >
                    Load More
                  </button>
                )}
              </div>
            </div>
          </section>
        );
      }

      case 'accessories_strip':
        return (
          <section key={block.id} className="section section-subtle">
            <div className="container">
              <div className="section-head">
                <div>
                  <span className="section-eyebrow">Finishing Touches</span>
                  <h2 className="section-title">Accessories You Need</h2>
                </div>
              </div>
              <div className="accessories-grid">
                {ACCESSORIES_STRIP.map((acc) => (
                  <Link key={acc.slug} to={`/collections/${acc.slug}`} className="accessory-pill">
                    <img src={acc.image} alt={acc.label} loading="lazy" />
                    <span>{acc.label}</span>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        );

      case 'trending_shelves':
        return (
          <section key={block.id} className="section">
            <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: 44 }}>
              <div>
                <span className="section-eyebrow">Most Requested</span>
                <h2 className="section-title">Top Trending Products</h2>
              </div>
              {trendingShelves.map((shelf) => (
                <div key={shelf.slug}>
                  <div className="section-head" style={{ marginBottom: 16 }}>
                    <h3 style={{ fontSize: 26, fontWeight: 500 }}>{shelf.title}</h3>
                    <Link to={`/collections/${shelf.slug}`} className="view-all-link">
                      Explore {shelf.title} <ArrowRight size={13} />
                    </Link>
                  </div>
                  <div className="product-grid">
                    {shelf.items.map((p) => (
                      <ProductCard key={`${shelf.slug}-${p.id}`} product={p} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        );

      case 'trust_strip':
        return (
          <section key={block.id} className="section section-subtle">
            <div className="container">
              <div className="trust-grid">
                <div className="trust-item">
                  <span className="trust-icon"><Truck size={20} /></span>
                  <div>
                    <h3>Worldwide Shipping</h3>
                    <p>
                      Flat PKR {BRAND.flatDeliveryPkr} delivery across Pakistan ({BRAND.dispatchHours}) and tracked DHL Express worldwide.
                    </p>
                  </div>
                </div>
                <div className="trust-item">
                  <span className="trust-icon"><Gift size={20} /></span>
                  <div>
                    <h3>Luxury Packaging</h3>
                    <p>
                      Every suite arrives cushioned in signature velvet keepsake boxes with anti-tarnish pouches and care cards.
                    </p>
                  </div>
                </div>
                <div className="trust-item">
                  <span className="trust-icon"><RefreshCw size={20} /></span>
                  <div>
                    <h3>{BRAND.returnWindowDays}-Day Returns</h3>
                    <p>
                      Hassle-free exchange or return within {BRAND.returnWindowDays} days on unworn pieces in original sealed packaging.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        );

      case 'customer_reviews':
        return (
          <section key={block.id} className="section">
            <div className="container">
              <div className="section-head">
                <div>
                  <span className="section-eyebrow">Verified Brides & Collectors</span>
                  <h2 className="section-title">Customer Reviews</h2>
                </div>
                <div className="reviews-summary-hero">
                  <span className="rating-big">{STORE_RATING_SUMMARY.average.toFixed(2)}</span>
                  <div>
                    <StarRating rating={STORE_RATING_SUMMARY.average} size={16} />
                    <div style={{ fontSize: 12.5, color: 'var(--ink-secondary)', marginTop: 4 }}>
                      Based on <strong>{STORE_RATING_SUMMARY.totalReviews.toLocaleString()}</strong> verified reviews
                    </div>
                  </div>
                </div>
              </div>

              <div className="reviews-grid">
                {reviews.slice(0, 4).map((rev) => (
                  <article key={rev.id} className="review-card">
                    {rev.videoThumbnail && (
                      <div className="review-video-thumb">
                        <img src={rev.videoThumbnail} alt={`Customer video review by ${rev.author}`} loading="lazy" />
                        <div className="play-badge">
                          <span className="play-circle" aria-hidden="true">
                            <Play size={16} fill="currentColor" />
                          </span>
                        </div>
                        {rev.videoDuration && <span className="video-duration">{rev.videoDuration}</span>}
                      </div>
                    )}
                    <div className="review-body">
                      <StarRating rating={rev.rating} size={13} />
                      <div className="review-title">{rev.title}</div>
                      <p className="review-text">{rev.comment}</p>
                      <Link
                        to={`/products/${rev.productSlug}`}
                        style={{ fontSize: 11.5, color: 'var(--accent-gold)', fontWeight: 600 }}
                      >
                        {rev.productTitle}
                      </Link>
                      <div className="review-meta">
                        <span>{rev.author} · {rev.city}</span>
                        <span className="verified-tag">Verified</span>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        );

      default:
        return null;
    }
  };

  const orderedEnabled = useMemo(
    () =>
      [...publishedSections]
        .filter((s) => s.enabled && s.status !== 'archived')
        .sort((a, b) => a.order - b.order),
    [publishedSections]
  );

  return <>{orderedEnabled.map(renderSection)}</>;
};
