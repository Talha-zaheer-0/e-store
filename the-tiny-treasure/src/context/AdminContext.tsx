import React, { createContext, useCallback, useContext, useState } from 'react';
import { CATEGORIES } from '../data/categories';
import { SEED_AUDIT_LOGS, SEED_BANNERS, SEED_SECTIONS } from '../data/cmsSeed';
import { ALL_PRODUCTS } from '../data/products';
import {
  ADMIN_STORAGE_KEY,
  hasAdminPermission,
  verifyAdminPrimaryStep,
  verifyAdminTotpStep,
} from '../services/authPlane';
import { computeDiscountPercent, simpleHash, slugify } from '../services/formatters';
import type {
  AdminPermission,
  AdminUser,
  AuditLogEntry,
  CampaignBanner,
  Category,
  Product,
  SectionBlock,
} from '../types';
import { useStore } from './StoreContext';

interface AdminContextValue {
  adminUser: AdminUser | null;
  loginStepOne: (email: string, password: string) => { ok: boolean; error?: string };
  loginStepTwoTotp: (email: string, code: string) => { ok: boolean; error?: string };
  logoutAdmin: () => void;
  can: (perm: AdminPermission) => boolean;

  // Draft CMS state + Rollback snapshot stack
  draftSections: SectionBlock[];
  hasUnpublishedChanges: boolean;
  publishedVersion: number;
  historyCount: number;
  reorderSection: (id: string, direction: 'up' | 'down') => void;
  toggleSectionEnabled: (id: string) => void;
  updateSectionTitle: (id: string, title: string, subtitle: string) => void;
  archiveSection: (id: string) => void;
  restoreSection: (id: string) => void;
  publishDrafts: () => { ok: boolean; error?: string };
  rollbackLastPublish: () => { ok: boolean; error?: string };

  // Banners (Time-bound UTC + Asia/Karachi)
  banners: CampaignBanner[];
  toggleBanner: (id: string) => void;
  updateBannerWindow: (id: string, startsAtUtc: string, endsAtUtc: string) => void;

  // Categories
  cmsCategories: Category[];
  addCategory: (name: string, description: string, thumbnail: string) => { ok: boolean; error?: string };

  // Products & Leftovers / Discount Bounds
  cmsProducts: Product[];
  updateProductPricing: (
    productId: string,
    price: number,
    compareAtPrice: number | undefined,
    stockStatus: Product['stockStatus']
  ) => { ok: boolean; error?: string };

  // Immutable Audit Log
  auditLogs: AuditLogEntry[];
}

const AdminContext = createContext<AdminContextValue | null>(null);

export const AdminProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { applyPublishedCatalog, pushToast } = useStore();

  const [adminUser, setAdminUser] = useState<AdminUser | null>(() => {
    try {
      const raw = sessionStorage.getItem(ADMIN_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as AdminUser;
      if (parsed.audience !== 'admin-cms' || new Date(parsed.expiresAt).getTime() <= Date.now()) {
        return null;
      }
      return parsed;
    } catch {
      return null;
    }
  });

  const [draftSections, setDraftSections] = useState<SectionBlock[]>(SEED_SECTIONS);
  const [sectionHistory, setSectionHistory] = useState<SectionBlock[][]>([]);
  const [publishedVersion, setPublishedVersion] = useState(5);
  const [hasUnpublishedChanges, setHasUnpublishedChanges] = useState(false);

  const [banners, setBanners] = useState<CampaignBanner[]>(SEED_BANNERS);
  const [cmsCategories, setCmsCategories] = useState<Category[]>(CATEGORIES);
  const [cmsProducts, setCmsProducts] = useState<Product[]>(ALL_PRODUCTS);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(SEED_AUDIT_LOGS);

  const appendAudit = useCallback(
    (
      action: string,
      resourceType: AuditLogEntry['resourceType'],
      resourceId: string,
      beforeObj: unknown,
      afterObj: unknown,
      summary: string
    ) => {
      const entry: AuditLogEntry = {
        id: `aud-${Date.now().toString(36)}`,
        timestamp: new Date().toISOString(),
        actorId: adminUser?.id ?? 'adm-01',
        actorEmail: adminUser?.email ?? 'ops-lead@thetinytreasure.pk',
        action,
        resourceType,
        resourceId,
        beforeHash: simpleHash(JSON.stringify(beforeObj)),
        afterHash: simpleHash(JSON.stringify(afterObj)),
        ip: '10.24.8.14 (VPN)',
        userAgent: 'AdminGateway/2.1',
        summary,
      };
      setAuditLogs((prev) => [entry, ...prev]);
    },
    [adminUser]
  );

  const can = useCallback((perm: AdminPermission) => hasAdminPermission(adminUser, perm), [adminUser]);

  const loginStepOne = useCallback((email: string, password: string) => {
    return verifyAdminPrimaryStep(email, password);
  }, []);

  const loginStepTwoTotp = useCallback(
    (email: string, code: string) => {
      const res = verifyAdminTotpStep(email, code);
      if (!res.ok || !res.admin) return { ok: false, error: res.error };
      setAdminUser(res.admin);
      try {
        sessionStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(res.admin));
      } catch {
        // ignore
      }
      setAuditLogs((prev) => [
        {
          id: `aud-${Date.now().toString(36)}`,
          timestamp: new Date().toISOString(),
          actorId: res.admin!.id,
          actorEmail: res.admin!.email,
          action: 'ADMIN_MFA_LOGIN',
          resourceType: 'auth',
          resourceId: res.admin!.id,
          beforeHash: 'unauthenticated',
          afterHash: 'aud:admin-cms',
          ip: '10.24.8.14 (VPN)',
          userAgent: 'TOTP Verified',
          summary: 'Authenticated isolated Admin CMS plane via TOTP MFA.',
        },
        ...prev,
      ]);
      return { ok: true };
    },
    []
  );

  const logoutAdmin = useCallback(() => {
    setAdminUser(null);
    try {
      sessionStorage.removeItem(ADMIN_STORAGE_KEY);
    } catch {
      // ignore
    }
    pushToast('Signed out of Admin CMS plane', 'info');
  }, [pushToast]);

  const reorderSection = useCallback((id: string, direction: 'up' | 'down') => {
    setDraftSections((prev) => {
      const sorted = [...prev].sort((a, b) => a.order - b.order);
      const idx = sorted.findIndex((s) => s.id === id);
      if (idx === -1) return prev;
      const target = direction === 'up' ? idx - 1 : idx + 1;
      if (target < 0 || target >= sorted.length) return prev;
      const next = [...sorted];
      const temp = next[idx];
      next[idx] = next[target];
      next[target] = temp;
      return next.map((item, i) => ({
        ...item,
        order: i + 1,
        status: item.status === 'archived' ? 'archived' : 'draft',
        updatedAt: new Date().toISOString(),
      }));
    });
    setHasUnpublishedChanges(true);
  }, []);

  const toggleSectionEnabled = useCallback((id: string) => {
    setDraftSections((prev) =>
      prev.map((s) =>
        s.id === id
          ? { ...s, enabled: !s.enabled, status: s.status === 'archived' ? 'archived' : 'draft', updatedAt: new Date().toISOString() }
          : s
      )
    );
    setHasUnpublishedChanges(true);
  }, []);

  const updateSectionTitle = useCallback((id: string, title: string, subtitle: string) => {
    setDraftSections((prev) =>
      prev.map((s) =>
        s.id === id
          ? { ...s, title, subtitle, status: 'draft', updatedAt: new Date().toISOString() }
          : s
      )
    );
    setHasUnpublishedChanges(true);
  }, []);

  const archiveSection = useCallback((id: string) => {
    setDraftSections((prev) =>
      prev.map((s) => (s.id === id ? { ...s, enabled: false, status: 'archived', updatedAt: new Date().toISOString() } : s))
    );
    setHasUnpublishedChanges(true);
  }, []);

  const restoreSection = useCallback((id: string) => {
    setDraftSections((prev) =>
      prev.map((s) => (s.id === id ? { ...s, enabled: true, status: 'draft', updatedAt: new Date().toISOString() } : s))
    );
    setHasUnpublishedChanges(true);
  }, []);

  const publishDrafts = useCallback(() => {
    if (!can('admin:sections:write')) {
      return { ok: false, error: 'RBAC denied: missing admin:sections:write permission.' };
    }
    setSectionHistory((prev) => [draftSections, ...prev].slice(0, 8));
    const published = draftSections.map((s) => ({
      ...s,
      status: s.status === 'archived' ? ('archived' as const) : ('published' as const),
      version: s.version + 1,
      publishedAt: new Date().toISOString(),
    }));
    setDraftSections(published);
    setPublishedVersion((v) => v + 1);
    setHasUnpublishedChanges(false);
    applyPublishedCatalog(cmsCategories, cmsProducts, published, banners);
    appendAudit(
      'SECTIONS_PUBLISHED',
      'section',
      `release-v${publishedVersion + 1}`,
      draftSections.map((s) => s.key),
      published.map((s) => `${s.key}:${s.order}:${s.enabled}`),
      `Published CMS layout v${publishedVersion + 1} (${published.filter((s) => s.enabled).length} live sections) and purged catalog cache.`
    );
    pushToast(`Published storefront layout v${publishedVersion + 1}`, 'success');
    return { ok: true };
  }, [appendAudit, applyPublishedCatalog, banners, can, cmsCategories, cmsProducts, draftSections, publishedVersion, pushToast]);

  const rollbackLastPublish = useCallback(() => {
    if (!can('admin:sections:write')) {
      return { ok: false, error: 'RBAC denied.' };
    }
    if (sectionHistory.length === 0) {
      return { ok: false, error: 'No previous publish snapshot available to roll back.' };
    }
    const [previous, ...rest] = sectionHistory;
    setSectionHistory(rest);
    setDraftSections(previous);
    setHasUnpublishedChanges(false);
    applyPublishedCatalog(cmsCategories, cmsProducts, previous, banners);
    appendAudit(
      'SECTIONS_ROLLBACK',
      'section',
      `rollback-v${publishedVersion}`,
      draftSections.map((s) => s.key),
      previous.map((s) => s.key),
      'Rolled back storefront homepage sections to previous verified snapshot.'
    );
    pushToast('Rolled back to previous published snapshot', 'info');
    return { ok: true };
  }, [appendAudit, applyPublishedCatalog, banners, can, cmsCategories, cmsProducts, draftSections, publishedVersion, pushToast, sectionHistory]);

  const toggleBanner = useCallback(
    (id: string) => {
      if (!can('admin:sales:write')) return;
      const before = banners.find((b) => b.id === id);
      const next = banners.map((b) => (b.id === id ? { ...b, enabled: !b.enabled } : b));
      setBanners(next);
      applyPublishedCatalog(cmsCategories, cmsProducts, draftSections, next);
      appendAudit('BANNER_TOGGLED', 'banner', id, before?.enabled, !before?.enabled, `Toggled banner "${before?.name}" visibility.`);
    },
    [appendAudit, applyPublishedCatalog, banners, can, cmsCategories, cmsProducts, draftSections]
  );

  const updateBannerWindow = useCallback(
    (id: string, startsAtUtc: string, endsAtUtc: string) => {
      if (!can('admin:sales:write')) return;
      const before = banners.find((b) => b.id === id);
      const now = Date.now();
      const s = new Date(startsAtUtc).getTime();
      const e = new Date(endsAtUtc).getTime();
      const status: CampaignBanner['status'] = now < s ? 'scheduled' : now > e ? 'expired' : 'live';
      const next = banners.map((b) => (b.id === id ? { ...b, startsAtUtc, endsAtUtc, status } : b));
      setBanners(next);
      applyPublishedCatalog(cmsCategories, cmsProducts, draftSections, next);
      appendAudit('BANNER_SCHEDULE_UPDATED', 'banner', id, before?.endsAtUtc, endsAtUtc, `Updated UTC/PKT schedule for "${before?.name}" -> ${status}.`);
      pushToast(`Schedule updated (${status})`, 'success');
    },
    [appendAudit, applyPublishedCatalog, banners, can, cmsCategories, cmsProducts, draftSections, pushToast]
  );

  const addCategory = useCallback(
    (name: string, description: string, thumbnail: string) => {
      if (!can('admin:categories:write')) return { ok: false, error: 'RBAC denied.' };
      const slug = slugify(name);
      if (!slug) return { ok: false, error: 'Category name is required.' };
      if (cmsCategories.some((c) => c.slug === slug)) {
        return { ok: false, error: `Slug collision: "${slug}" already exists.` };
      }
      const created: Category = {
        slug,
        name: name.trim(),
        description: description.trim() || 'Curated jewelry collection.',
        thumbnail: thumbnail || '/images/necklace-choker.jpg',
        itemCount: 0,
        featuredOrder: cmsCategories.length + 1,
      };
      const next = [...cmsCategories, created];
      setCmsCategories(next);
      applyPublishedCatalog(next, cmsProducts, draftSections, banners);
      appendAudit('CATEGORY_CREATED', 'category', slug, null, created, `Created category "${created.name}" (/${slug}).`);
      pushToast(`Category "${created.name}" added`, 'success');
      return { ok: true };
    },
    [appendAudit, applyPublishedCatalog, banners, can, cmsCategories, cmsProducts, draftSections, pushToast]
  );

  const updateProductPricing = useCallback(
    (
      productId: string,
      price: number,
      compareAtPrice: number | undefined,
      stockStatus: Product['stockStatus']
    ) => {
      if (!can('admin:products:write') || !can('admin:sales:write')) {
        return { ok: false, error: 'RBAC denied.' };
      }
      if (!Number.isFinite(price) || price < 0) {
        return { ok: false, error: 'Bounds check failed: price cannot be negative.' };
      }
      if (compareAtPrice !== undefined && compareAtPrice < price) {
        return { ok: false, error: 'Bounds check failed: compare-at price must be >= sale price.' };
      }
      const discountPercent = computeDiscountPercent(price, compareAtPrice);
      if (discountPercent > 100) {
        return { ok: false, error: 'Bounds check failed: discount cannot exceed 100%.' };
      }
      const before = cmsProducts.find((p) => p.id === productId);
      const next = cmsProducts.map((p) =>
        p.id === productId
          ? {
              ...p,
              price: Math.round(price),
              compareAtPrice: compareAtPrice ? Math.round(compareAtPrice) : undefined,
              discountPercent: discountPercent || undefined,
              stockStatus,
              variants: p.variants.map((v) => ({
                ...v,
                price: Math.round(price),
                compareAtPrice: compareAtPrice ? Math.round(compareAtPrice) : undefined,
              })),
              updatedAt: new Date().toISOString(),
            }
          : p
      );
      setCmsProducts(next);
      applyPublishedCatalog(cmsCategories, next, draftSections, banners);
      appendAudit(
        'PRODUCT_PRICING_UPDATED',
        'product',
        productId,
        { price: before?.price, compareAtPrice: before?.compareAtPrice, stockStatus: before?.stockStatus },
        { price, compareAtPrice, discountPercent, stockStatus },
        `Updated "${before?.title}" pricing to Rs ${price} (${discountPercent}% off) / ${stockStatus}.`
      );
      pushToast('Catalog pricing & stock synced live', 'success');
      return { ok: true };
    },
    [appendAudit, applyPublishedCatalog, banners, can, cmsCategories, cmsProducts, draftSections, pushToast]
  );

  return (
    <AdminContext.Provider
      value={{
        adminUser,
        loginStepOne,
        loginStepTwoTotp,
        logoutAdmin,
        can,
        draftSections,
        hasUnpublishedChanges,
        publishedVersion,
        historyCount: sectionHistory.length,
        reorderSection,
        toggleSectionEnabled,
        updateSectionTitle,
        archiveSection,
        restoreSection,
        publishDrafts,
        rollbackLastPublish,
        banners,
        toggleBanner,
        updateBannerWindow,
        cmsCategories,
        addCategory,
        cmsProducts,
        updateProductPricing,
        auditLogs,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
};

export function useAdmin(): AdminContextValue {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error('useAdmin must be used inside AdminProvider');
  return ctx;
}
