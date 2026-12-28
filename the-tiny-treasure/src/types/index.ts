export type SwatchColorName =
  | 'White'
  | 'Maroon'
  | 'Champagne'
  | 'Green'
  | 'Pink'
  | 'Mint'
  | 'Black'
  | 'Silver White';

export interface ProductVariant {
  sku: string;
  color: SwatchColorName;
  hex: string;
  galleryIndex: number;
  price: number;
  compareAtPrice?: number;
  stock: number;
  image: string;
}

export interface ProductImage {
  url: string;
  alt: string;
  label: string;
  variantColor?: SwatchColorName;
}

export interface Product {
  id: string;
  slug: string;
  title: string;
  categorySlug: string;
  categoryName: string;
  price: number;
  compareAtPrice?: number;
  discountPercent?: number;
  isNew?: boolean;
  isTopSeller?: boolean;
  isLeftover?: boolean;
  trend?: 'Cubic Zirconia' | 'Egyptian' | 'Kundan' | 'Gold Plated';
  subStyle?: string;
  occasion?: 'Mehndi' | 'Baraat' | 'Walima' | 'Festive' | 'Everyday' | 'Nikah';
  stockStatus: 'In Stock' | 'Low Stock' | 'Out of Stock';
  rating: number;
  reviewCount: number;
  shortDescription: string;
  description: {
    occasionFit: string;
    materials: string;
    craftsmanship: string;
    stylingPairings: string;
    careInstructions: string;
  };
  images: ProductImage[];
  variants: ProductVariant[];
  tags: string[];
  updatedAt: string;
}

export interface Category {
  slug: string;
  name: string;
  thumbnail: string;
  description: string;
  itemCount: number;
  isAccessory?: boolean;
  featuredOrder: number;
}

export interface Review {
  id: string;
  productId: string;
  productSlug: string;
  productTitle: string;
  author: string;
  city: string;
  rating: number;
  title: string;
  comment: string;
  verified: boolean;
  date: string;
  variantColor?: string;
  hasVideo?: boolean;
  videoThumbnail?: string;
  videoDuration?: string;
}

export interface CartItem {
  key: string; // `${productId}::${variantSku}`
  productId: string;
  slug: string;
  title: string;
  variantSku: string;
  color: SwatchColorName;
  hex: string;
  unitPrice: number;
  compareAtPrice?: number;
  quantity: number;
  image: string;
  discountPercent?: number;
}

export interface User {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  marketingOptIn: boolean;
  createdAt: string;
  issuer: 'user.thetinytreasure.pk';
  audience: 'storefront-user';
  sessionToken: string;
  expiresAt: string;
}

export interface OrderIntentItem {
  productId: string;
  variantSku: string;
  title: string;
  color: SwatchColorName;
  quantity: number;
  unitPricePkr: number;
  discountPercent: number;
  lineTotalPkr: number;
}

export interface OrderDraft {
  inquiryRef: string;
  idempotencyKey: string;
  createdAt: string;
  actorType: 'authenticated_user' | 'guest';
  actorId?: string;
  items: OrderIntentItem[];
  subtotalPkr: number;
  shippingPkr: number;
  totalPkr: number;
  currency: 'PKR';
  whatsappMessage: string;
  whatsappUrl: string;
  status: 'ORDER_INTENT_CREATED' | 'DISPATCHED_TO_WHATSAPP' | 'CANCELLED';
  validationNote?: string;
}

export type SortOption = 'featured' | 'newest' | 'price-asc' | 'price-desc' | 'discount-desc' | 'rating-desc';

export type DiscountFilter = 'all' | 'upto-60' | 'upto-40' | 'clearance';

export interface DrawerState {
  browseOpen: boolean;
  searchOpen: boolean;
  cartOpen: boolean;
  wishlistOpen: boolean;
  mobileMenuOpen: boolean;
}

/* ==================== ADMIN PLANE TYPES ==================== */

export type AdminPermission =
  | 'admin:sections:write'
  | 'admin:sales:write'
  | 'admin:categories:write'
  | 'admin:products:write'
  | 'admin:reviews:write'
  | 'admin:audit:read'
  | 'admin:stats:read';

export interface AdminUser {
  id: string;
  email: string;
  displayName: string;
  roleTitle: 'Head Merchandiser & Security Lead' | 'Catalog Editor';
  permissions: AdminPermission[];
  mfaVerified: boolean;
  issuer: 'admin.thetinytreasure.pk';
  audience: 'admin-cms';
  sessionToken: string;
  expiresAt: string;
}

export type SectionType =
  | 'collection_carousel'
  | 'hero_promo'
  | 'arrivals_bestsellers'
  | 'style_trends'
  | 'discounts_leftovers'
  | 'accessories_strip'
  | 'trending_shelves'
  | 'trust_strip'
  | 'customer_reviews';

export interface SectionBlock {
  id: string;
  key: string;
  type: SectionType;
  title: string;
  subtitle?: string;
  order: number;
  enabled: boolean;
  status: 'published' | 'draft' | 'archived';
  version: number;
  schedule?: {
    startsAtUtc?: string;
    endsAtUtc?: string;
    timezone: 'Asia/Karachi';
    campaignLabel?: string;
  };
  config: Record<string, string | number | boolean>;
  publishedAt?: string;
  updatedAt: string;
}

export interface CampaignBanner {
  id: string;
  name: string;
  headline: string;
  subcopy: string;
  image: string;
  ctaLabel: string;
  targetSlug: string;
  startsAtUtc: string;
  endsAtUtc: string;
  enabled: boolean;
  status: 'live' | 'scheduled' | 'expired';
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actorId: string;
  actorEmail: string;
  action: string;
  resourceType: 'section' | 'discount' | 'category' | 'product' | 'banner' | 'auth' | 'order_intent' | 'review';
  resourceId: string;
  beforeHash: string;
  afterHash: string;
  ip: string;
  userAgent: string;
  summary: string;
}

export interface DailyGoogleStatPoint {
  date: string;
  gscClicks: number;
  gscImpressions: number;
  gscCtr: number;
  avgPosition: number;
  ga4ActiveUsers: number;
  addToCartEvents: number;
  whatsappCheckoutClicks: number;
  botFilteredPercent: number;
  crawlErrors: number;
}

export interface AnomalyAlert {
  id: string;
  severity: 'info' | 'warning' | 'critical';
  source: 'GSC' | 'GA4' | 'WAF' | 'Checkout';
  message: string;
  detectedAt: string;
  metric: string;
  delta: string;
}

export interface QuestionSubmission {
  id: string;
  productId: string;
  productTitle: string;
  variantColor: string;
  name: string;
  email: string;
  question: string;
  createdAt: string;
}
