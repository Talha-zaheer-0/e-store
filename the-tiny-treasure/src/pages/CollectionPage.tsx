import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { BRAND } from '../config/brand';
import { useStore } from '../context/StoreContext';
import { applySeo, buildCollectionJsonLd } from '../services/seo';
import { ProductCard } from '../components/ProductCard';
import type { DiscountFilter, SortOption } from '../types';

export const CollectionPage: React.FC = () => {
  const { slug = 'all' } = useParams<{ slug: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const { categories, products } = useStore();

  const [visibleCount, setVisibleCount] = useState(12);

  const q = searchParams.get('q') ?? '';
  const discount = (searchParams.get('discount') as DiscountFilter) || 'all';
  const trend = searchParams.get('trend') ?? '';
  const sort = (searchParams.get('sort') as SortOption) || 'featured';
  const occasion = searchParams.get('occasion') ?? '';

  const category = useMemo(
    () => (slug === 'all' || slug === 'leftovers' ? null : categories.find((c) => c.slug === slug) ?? null),
    [slug, categories]
  );

  const filtered = useMemo(() => {
    let list = [...products];

    if (slug === 'leftovers') {
      list = list.filter((p) => p.isLeftover);
    } else if (slug !== 'all') {
      list = list.filter((p) => p.categorySlug === slug || p.tags.includes(slug));
    } else {
      // Keep core products first on "all" unless filtering clearance
      if (discount !== 'clearance') {
        const core = list.filter((p) => !p.isLeftover);
        const lft = list.filter((p) => p.isLeftover);
        list = [...core, ...lft];
      }
    }

    if (q.trim()) {
      const needle = q.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(needle) ||
          p.categoryName.toLowerCase().includes(needle) ||
          p.tags.some((t) => t.toLowerCase().includes(needle))
      );
    }

    if (trend) {
      list = list.filter((p) => p.trend?.toLowerCase() === trend.toLowerCase());
    }

    if (occasion) {
      list = list.filter((p) => p.occasion?.toLowerCase() === occasion.toLowerCase());
    }

    if (discount === 'upto-60') {
      list = list.filter((p) => (p.discountPercent ?? 0) >= 42);
    } else if (discount === 'upto-40') {
      list = list.filter((p) => (p.discountPercent ?? 0) > 0 && (p.discountPercent ?? 0) <= 42);
    } else if (discount === 'clearance') {
      list = list.filter((p) => p.isLeftover);
    }

    switch (sort) {
      case 'newest':
        list.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
        break;
      case 'price-asc':
        list.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        list.sort((a, b) => b.price - a.price);
        break;
      case 'discount-desc':
        list.sort((a, b) => (b.discountPercent ?? 0) - (a.discountPercent ?? 0));
        break;
      case 'rating-desc':
        list.sort((a, b) => b.rating - a.rating);
        break;
      default:
        break;
    }

    return list;
  }, [products, slug, q, trend, occasion, discount, sort]);

  useEffect(() => {
    setVisibleCount(12);
    const titleName = slug === 'leftovers' ? 'Leftovers Vault Sale' : category ? category.name : 'All Collections';
    applySeo({
      title: `${titleName} — ${BRAND.name}`,
      description: category?.description ?? `Browse ${titleName} at ${BRAND.name}. Flat PKR 250 shipping across Pakistan.`,
      canonicalPath: `/collections/${slug}`,
      jsonLd: buildCollectionJsonLd(category, filtered),
    });
  }, [slug, category, filtered.length]);

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'all' || value === 'featured') {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next);
  };

  const displayTitle =
    slug === 'leftovers' ? 'Leftovers Sale' : category ? category.name : q ? `Results for “${q}”` : 'All Collections';

  const shown = filtered.slice(0, visibleCount);

  return (
    <div>
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <div className="container">
          <ol className="breadcrumb-list">
            <li><Link to="/">Home</Link></li>
            <li><ChevronRight size={13} /></li>
            <li><Link to="/collections/all">Collections</Link></li>
            <li><ChevronRight size={13} /></li>
            <li className="breadcrumb-current">{displayTitle}</li>
          </ol>
        </div>
      </nav>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="section-eyebrow">
                {trend || occasion || (slug === 'leftovers' ? 'Final Archive Lots' : 'Portfolio & Storefront')}
              </span>
              <h1 className="section-title">{displayTitle}</h1>
              <p className="section-subtitle">
                {category?.description ??
                  'Filter by discount tier, craft trend, or price. URL-synced filters preserve clean shareable views.'}
              </p>
            </div>
            <div style={{ fontSize: 13, color: 'var(--ink-secondary)', fontWeight: 600 }}>
              {filtered.length} product{filtered.length === 1 ? '' : 's'}
            </div>
          </div>

          <div className="filter-toolbar">
            <div className="filter-group">
              {(['all', 'upto-60', 'upto-40', 'clearance'] as DiscountFilter[]).map((tier) => (
                <button
                  key={tier}
                  type="button"
                  className={`chip-btn ${discount === tier ? 'active' : ''}`}
                  onClick={() => updateParam('discount', tier)}
                >
                  {tier === 'all' ? 'All Offers' : tier === 'upto-60' ? 'Upto 60% Off' : tier === 'upto-40' ? 'Upto 40% Off' : 'Leftovers'}
                </button>
              ))}
              {['Cubic Zirconia', 'Egyptian', 'Kundan', 'Gold Plated'].map((tr) => (
                <button
                  key={tr}
                  type="button"
                  className={`chip-btn ${trend === tr ? 'active' : ''}`}
                  onClick={() => updateParam('trend', trend === tr ? '' : tr)}
                >
                  {tr}
                </button>
              ))}
            </div>

            <div className="filter-group">
              <label htmlFor="collection-sort" className="sr-only">Sort products</label>
              <select
                id="collection-sort"
                className="field-select inline"
                value={sort}
                onChange={(e) => updateParam('sort', e.target.value)}
              >
                <option value="featured">Sort: Featured</option>
                <option value="newest">Newest Arrivals</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="discount-desc">Highest Discount</option>
                <option value="rating-desc">Top Rated</option>
              </select>
            </div>
          </div>

          {shown.length === 0 ? (
            <div className="panel" style={{ textAlign: 'center', padding: '56px 24px' }}>
              <h2 style={{ fontSize: 28, marginBottom: 8 }}>No matching pieces</h2>
              <p style={{ color: 'var(--ink-secondary)', marginBottom: 18 }}>
                Try clearing a trend or discount filter to explore our full catalog.
              </p>
              <Link to="/collections/all" className="btn btn-primary">Reset Filters</Link>
            </div>
          ) : (
            <>
              <div className="product-grid">
                {shown.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>

              {shown.length < filtered.length && (
                <div className="leftovers-bar">
                  <div>
                    <strong>Showing {shown.length} of {filtered.length} products</strong>
                    <div className="progress-bar-wrap">
                      <div
                        className="progress-bar-fill"
                        style={{ width: `${Math.round((shown.length / filtered.length) * 100)}%` }}
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => setVisibleCount((c) => c + 12)}
                  >
                    Load More
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
};
