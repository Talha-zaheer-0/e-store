import { BRAND } from '../config/brand';
import type { Category, Product } from '../types';

export interface SeoConfig {
  title: string;
  description: string;
  canonicalPath: string;
  noIndex?: boolean;
  jsonLd?: Record<string, unknown>[];
}

export function applySeo(cfg: SeoConfig): void {
  document.title = cfg.title;

  let descMeta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
  if (!descMeta) {
    descMeta = document.createElement('meta');
    descMeta.name = 'description';
    document.head.appendChild(descMeta);
  }
  descMeta.content = cfg.description;

  let robotsMeta = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
  if (!robotsMeta) {
    robotsMeta = document.createElement('meta');
    robotsMeta.name = 'robots';
    document.head.appendChild(robotsMeta);
  }
  robotsMeta.content = cfg.noIndex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large';

  let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.rel = 'canonical';
    document.head.appendChild(canonical);
  }
  canonical.href = `${BRAND.siteUrl}${cfg.canonicalPath}`;

  // Clear previously injected dynamic JSON-LD blocks
  document.querySelectorAll('script[data-ttt-jsonld="true"]').forEach((el) => el.remove());

  const blocks = cfg.jsonLd ?? [];
  blocks.forEach((data) => {
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.dataset.tttJsonld = 'true';
    script.textContent = JSON.stringify(data);
    document.head.appendChild(script);
  });
}

export function buildOrganizationJsonLd(): Record<string, unknown>[] {
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: BRAND.name,
      url: BRAND.siteUrl,
      sameAs: [BRAND.instagramUrl],
      contactPoint: {
        '@type': 'ContactPoint',
        telephone: BRAND.customerPhone,
        contactType: 'customer service',
        areaServed: ['PK', 'GB', 'US', 'AE', 'CA'],
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'JewelryStore',
      name: BRAND.name,
      address: {
        '@type': 'PostalAddress',
        streetAddress: BRAND.address,
        addressLocality: 'Karachi',
        addressCountry: 'PK',
      },
      telephone: BRAND.customerPhone,
      priceRange: 'PKR 850 - 15000',
    },
  ];
}

export function buildProductJsonLd(product: Product, activePrice: number, activeSku: string): Record<string, unknown>[] {
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${BRAND.siteUrl}/` },
        { '@type': 'ListItem', position: 2, name: product.categoryName, item: `${BRAND.siteUrl}/collections/${product.categorySlug}` },
        { '@type': 'ListItem', position: 3, name: product.title, item: `${BRAND.siteUrl}/products/${product.slug}` },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.title,
      sku: activeSku,
      image: product.images.map((i) => `${BRAND.siteUrl}${i.url}`),
      description: product.shortDescription,
      brand: { '@type': 'Brand', name: BRAND.name },
      offers: {
        '@type': 'Offer',
        priceCurrency: 'PKR',
        price: activePrice,
        availability:
          product.stockStatus === 'Out of Stock'
            ? 'https://schema.org/OutOfStock'
            : 'https://schema.org/InStock',
        url: `${BRAND.siteUrl}/products/${product.slug}`,
      },
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: product.rating.toFixed(2),
        reviewCount: product.reviewCount,
      },
    },
  ];
}

export function buildCollectionJsonLd(category: Category | null, products: Product[]): Record<string, unknown>[] {
  const name = category ? category.name : 'All Jewelry Collections';
  const slug = category ? category.slug : 'all';
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${BRAND.siteUrl}/` },
        { '@type': 'ListItem', position: 2, name, item: `${BRAND.siteUrl}/collections/${slug}` },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: `${name} — ${BRAND.name}`,
      url: `${BRAND.siteUrl}/collections/${slug}`,
      mainEntity: {
        '@type': 'ItemList',
        numberOfItems: products.length,
        itemListElement: products.slice(0, 12).map((p, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          url: `${BRAND.siteUrl}/products/${p.slug}`,
          name: p.title,
        })),
      },
    },
  ];
}
