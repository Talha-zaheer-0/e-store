import React from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import type { Product } from '../types';
import { useStore } from '../context/StoreContext';
import { formatPkr } from '../services/formatters';

interface ProductCardProps {
  product: Product;
  showDiscountBadge?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, showDiscountBadge = true }) => {
  const { isWishlisted, toggleWishlist, openQuickVariant } = useStore();
  const saved = isWishlisted(product.id);
  const primaryImg = product.images[0]?.url;
  const secondaryImg = product.images[1]?.url ?? primaryImg;
  const extraVariants = Math.max(0, product.variants.length - 1);

  return (
    <article className="product-card">
      <div className="product-media">
        <Link to={`/products/${product.slug}`} aria-label={product.title}>
          <img src={primaryImg} alt={product.title} loading="lazy" />
          <img src={secondaryImg} alt="" aria-hidden="true" className="img-secondary" loading="lazy" />
        </Link>

        <div className="product-badges">
          {product.isNew && <span className="badge badge-new">New</span>}
          {showDiscountBadge && product.discountPercent && product.discountPercent > 0 && (
            <span className="badge badge-sale">-{product.discountPercent}%</span>
          )}
        </div>

        <button
          type="button"
          className={`wish-float ${saved ? 'active' : ''}`}
          aria-label={saved ? `Remove ${product.title} from wishlist` : `Save ${product.title} to wishlist`}
          aria-pressed={saved}
          onClick={() => toggleWishlist(product.id)}
        >
          <Heart size={15} fill={saved ? 'currentColor' : 'none'} strokeWidth={1.7} />
        </button>

        {extraVariants > 0 && (
          <span className="badge-variant" title={`${product.variants.length} finish options`}>
            +{extraVariants}
          </span>
        )}
      </div>

      <div className="product-body">
        <span className="product-cat">{product.categoryName}</span>
        <Link to={`/products/${product.slug}`} className="product-title">
          {product.title}
        </Link>

        <div className="product-price-row">
          <span className="price-current">{formatPkr(product.price)}</span>
          {product.compareAtPrice && product.compareAtPrice > product.price && (
            <span className="price-compare">{formatPkr(product.compareAtPrice)}</span>
          )}
        </div>

        {product.variants.length > 0 && (
          <div className="card-swatches" aria-label="Available color variants">
            {product.variants.slice(0, 6).map((v) => (
              <span
                key={v.sku}
                className="swatch-dot"
                style={{ backgroundColor: v.hex }}
                title={v.color}
              />
            ))}
            {product.variants.length > 6 && (
              <span style={{ fontSize: 10.5, color: 'var(--ink-muted)' }}>
                +{product.variants.length - 6}
              </span>
            )}
          </div>
        )}

        <div className="product-card-footer">
          <button
            type="button"
            className="btn btn-outline btn-sm btn-block"
            onClick={() => openQuickVariant(product)}
          >
            Select Options
          </button>
        </div>
      </div>
    </article>
  );
};
