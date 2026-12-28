import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { CATEGORIES } from '../data/categories';
import { SEED_BANNERS, SEED_SECTIONS } from '../data/cmsSeed';
import { ALL_PRODUCTS } from '../data/products';
import { SEED_REVIEWS } from '../data/reviews';
import {
  USER_STORAGE_KEY,
  assertUserTokenAudience,
  registerUserAccount,
  verifyUserCredentials,
} from '../services/authPlane';
import type {
  CampaignBanner,
  CartItem,
  Category,
  DiscountFilter,
  DrawerState,
  OrderDraft,
  Product,
  ProductVariant,
  QuestionSubmission,
  Review,
  SectionBlock,
  SortOption,
  User,
} from '../types';

export interface ToastItem {
  id: string;
  message: string;
  tone: 'info' | 'success' | 'error';
}

interface StoreContextValue {
  // Data catalog (live published snapshot synced with Admin CMS)
  categories: Category[];
  products: Product[];
  publishedSections: SectionBlock[];
  liveBanners: CampaignBanner[];
  reviews: Review[];
  questions: QuestionSubmission[];
  orderIntents: OrderDraft[];

  // Store-synced setters for CMS publish
  applyPublishedCatalog: (cats: Category[], prods: Product[], secs: SectionBlock[], banners: CampaignBanner[]) => void;

  // User Auth Plane
  authUser: User | null;
  loginUser: (email: string, password: string, remember: boolean) => Promise<{ ok: boolean; error?: string }>;
  signupUser: (data: {
    fullName: string;
    email: string;
    phone?: string;
    password: string;
    marketingOptIn: boolean;
  }) => Promise<{ ok: boolean; error?: string }>;
  logoutUser: () => void;

  // Cart
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  addToCart: (product: Product, variant: ProductVariant, quantity?: number) => void;
  updateCartQuantity: (key: string, quantity: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  recordOrderIntent: (draft: OrderDraft) => void;

  // Wishlist
  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;

  // Filters & Drawers
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  activeCategory: string;
  setActiveCategory: (slug: string) => void;
  discountFilter: DiscountFilter;
  setDiscountFilter: (f: DiscountFilter) => void;
  sortBy: SortOption;
  setSortBy: (s: SortOption) => void;
  drawerState: DrawerState;
  setDrawer: (key: keyof DrawerState, open: boolean) => void;
  closeAllDrawers: () => void;

  // Quick Variant Modal
  quickVariantProduct: Product | null;
  openQuickVariant: (product: Product) => void;
  closeQuickVariant: () => void;

  // Reviews & Questions
  addReview: (review: Omit<Review, 'id' | 'date' | 'verified'>) => void;
  submitQuestion: (q: Omit<QuestionSubmission, 'id' | 'createdAt'>) => void;

  // Toasts
  toasts: ToastItem[];
  pushToast: (message: string, tone?: ToastItem['tone']) => void;
  dismissToast: (id: string) => void;
}

const CART_KEY = 'ttt_cart_v1';
const WISHLIST_KEY = 'ttt_wishlist_v1';
const ORDERS_KEY = 'ttt_order_intents_v1';
const REVIEWS_KEY = 'ttt_reviews_v1';

const StoreContext = createContext<StoreContextValue | null>(null);

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [categories, setCategories] = useState<Category[]>(CATEGORIES);
  const [products, setProducts] = useState<Product[]>(ALL_PRODUCTS);
  const [publishedSections, setPublishedSections] = useState<SectionBlock[]>(SEED_SECTIONS);
  const [liveBanners, setLiveBanners] = useState<CampaignBanner[]>(SEED_BANNERS);
  const [reviews, setReviews] = useState<Review[]>(() => loadJson(REVIEWS_KEY, SEED_REVIEWS));
  const [questions, setQuestions] = useState<QuestionSubmission[]>([]);
  const [orderIntents, setOrderIntents] = useState<OrderDraft[]>(() => loadJson(ORDERS_KEY, []));

  const [authUser, setAuthUser] = useState<User | null>(() => {
    const stored = loadJson<User | null>(USER_STORAGE_KEY, null);
    return assertUserTokenAudience(stored) ? stored : null;
  });

  const [cart, setCart] = useState<CartItem[]>(() => loadJson(CART_KEY, []));
  const [wishlist, setWishlist] = useState<string[]>(() => loadJson(WISHLIST_KEY, []));

  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [discountFilter, setDiscountFilter] = useState<DiscountFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [drawerState, setDrawerState] = useState<DrawerState>({
    browseOpen: false,
    searchOpen: false,
    cartOpen: false,
    wishlistOpen: false,
    mobileMenuOpen: false,
  });

  const [quickVariantProduct, setQuickVariantProduct] = useState<Product | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
    } catch {
      // ignore
    }
  }, [wishlist]);

  useEffect(() => {
    try {
      localStorage.setItem(ORDERS_KEY, JSON.stringify(orderIntents));
    } catch {
      // ignore
    }
  }, [orderIntents]);

  useEffect(() => {
    try {
      localStorage.setItem(REVIEWS_KEY, JSON.stringify(reviews));
    } catch {
      // ignore
    }
  }, [reviews]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (message: string, tone: ToastItem['tone'] = 'info') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, message, tone }]);
      window.setTimeout(() => dismissToast(id), 4000);
    },
    [dismissToast]
  );

  const setDrawer = useCallback((key: keyof DrawerState, open: boolean) => {
    setDrawerState({
      browseOpen: false,
      searchOpen: false,
      cartOpen: false,
      wishlistOpen: false,
      mobileMenuOpen: false,
      [key]: open,
    });
  }, []);

  const closeAllDrawers = useCallback(() => {
    setDrawerState({
      browseOpen: false,
      searchOpen: false,
      cartOpen: false,
      wishlistOpen: false,
      mobileMenuOpen: false,
    });
  }, []);

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);
  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [cart]
  );

  const addToCart = useCallback(
    (product: Product, variant: ProductVariant, quantity = 1) => {
      const safeQty = Math.max(1, Math.min(20, Math.floor(quantity)));
      const key = `${product.id}::${variant.sku}`;
      setCart((prev) => {
        const existing = prev.find((i) => i.key === key);
        if (existing) {
          return prev.map((i) =>
            i.key === key ? { ...i, quantity: Math.min(20, i.quantity + safeQty) } : i
          );
        }
        return [
          ...prev,
          {
            key,
            productId: product.id,
            slug: product.slug,
            title: product.title,
            variantSku: variant.sku,
            color: variant.color,
            hex: variant.hex,
            unitPrice: variant.price,
            compareAtPrice: variant.compareAtPrice,
            quantity: safeQty,
            image: variant.image || product.images[0]?.url,
            discountPercent: product.discountPercent,
          },
        ];
      });
      pushToast(`Added ${product.title} (${variant.color}) to bag`, 'success');
    },
    [pushToast]
  );

  const updateCartQuantity = useCallback((key: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((i) => i.key !== key));
      return;
    }
    setCart((prev) =>
      prev.map((i) => (i.key === key ? { ...i, quantity: Math.min(20, quantity) } : i))
    );
  }, []);

  const removeFromCart = useCallback((key: string) => {
    setCart((prev) => prev.filter((i) => i.key !== key));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const recordOrderIntent = useCallback((draft: OrderDraft) => {
    setOrderIntents((prev) => [draft, ...prev].slice(0, 30));
  }, []);

  const toggleWishlist = useCallback(
    (productId: string) => {
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        pushToast(exists ? 'Removed from wishlist' : 'Saved to wishlist', 'info');
        return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      });
    },
    [pushToast]
  );

  const isWishlisted = useCallback((productId: string) => wishlist.includes(productId), [wishlist]);

  const loginUser = useCallback(
    async (email: string, password: string, remember: boolean) => {
      await new Promise((r) => setTimeout(r, 380));
      const res = verifyUserCredentials(email, password);
      if (!res.ok || !res.user) return { ok: false, error: res.error };
      setAuthUser(res.user);
      try {
        if (remember) {
          localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(res.user));
        } else {
          sessionStorage.setItem(USER_STORAGE_KEY, JSON.stringify(res.user));
        }
      } catch {
        // ignore
      }
      pushToast(`Welcome back, ${res.user.fullName.split(' ')[0]}!`, 'success');
      return { ok: true };
    },
    [pushToast]
  );

  const signupUser = useCallback(
    async (data: {
      fullName: string;
      email: string;
      phone?: string;
      password: string;
      marketingOptIn: boolean;
    }) => {
      await new Promise((r) => setTimeout(r, 440));
      const res = registerUserAccount(data);
      if (!res.ok || !res.user) return { ok: false, error: res.error };
      setAuthUser(res.user);
      try {
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(res.user));
      } catch {
        // ignore
      }
      pushToast('Account created — welcome to The Tiny Treasure!', 'success');
      return { ok: true };
    },
    [pushToast]
  );

  const logoutUser = useCallback(() => {
    setAuthUser(null);
    try {
      localStorage.removeItem(USER_STORAGE_KEY);
      sessionStorage.removeItem(USER_STORAGE_KEY);
    } catch {
      // ignore
    }
    pushToast('Signed out of customer account', 'info');
  }, [pushToast]);

  const addReview = useCallback(
    (review: Omit<Review, 'id' | 'date' | 'verified'>) => {
      const next: Review = {
        ...review,
        id: `rev-${Date.now()}`,
        date: new Date().toISOString().slice(0, 10),
        verified: true,
      };
      setReviews((prev) => [next, ...prev]);
      pushToast('Thank you! Your review has been published.', 'success');
    },
    [pushToast]
  );

  const submitQuestion = useCallback(
    (q: Omit<QuestionSubmission, 'id' | 'createdAt'>) => {
      const next: QuestionSubmission = {
        ...q,
        id: `q-${Date.now()}`,
        createdAt: new Date().toISOString(),
      };
      setQuestions((prev) => [next, ...prev]);
      pushToast('Your question has been logged for our Karachi stylists.', 'success');
    },
    [pushToast]
  );

  const applyPublishedCatalog = useCallback(
    (cats: Category[], prods: Product[], secs: SectionBlock[], banners: CampaignBanner[]) => {
      setCategories(cats);
      setProducts(prods);
      setPublishedSections(secs);
      setLiveBanners(banners);
    },
    []
  );

  const value: StoreContextValue = {
    categories,
    products,
    publishedSections,
    liveBanners,
    reviews,
    questions,
    orderIntents,
    applyPublishedCatalog,
    authUser,
    loginUser,
    signupUser,
    logoutUser,
    cart,
    cartCount,
    cartSubtotal,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    recordOrderIntent,
    wishlist,
    toggleWishlist,
    isWishlisted,
    searchQuery,
    setSearchQuery,
    activeCategory,
    setActiveCategory,
    discountFilter,
    setDiscountFilter,
    sortBy,
    setSortBy,
    drawerState,
    setDrawer,
    closeAllDrawers,
    quickVariantProduct,
    openQuickVariant: setQuickVariantProduct,
    closeQuickVariant: () => setQuickVariantProduct(null),
    addReview,
    submitQuestion,
    toasts,
    pushToast,
    dismissToast,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
