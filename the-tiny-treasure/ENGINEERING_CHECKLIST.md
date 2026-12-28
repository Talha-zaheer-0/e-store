# The Tiny Treasure — Production Engineering, Security & SEO Checklist
*(Aligned with RS ZEVAR Security, Traffic & Commerce Standards)*

## 1. WhatsApp Catalog Checkout & Traffic Management
- **Implemented in app:** [`whatsappCheckout.ts`](file:///home/antigravity/the-tiny-treasure/src/services/whatsappCheckout.ts)
  - Deterministic `OrderDraft` schema validated with **Zod** (`productId`, `variantSku`, `quantity` bounded 1–20).
  - Authoritative snapshot lookup re-verifies `unitPrice` and `stockStatus` before creating the `wa.me` payload (never trusting client totals).
  - Control characters stripped; strict URL budget (`1,800` chars) with automatic compact SKU fallback to avoid mobile truncation.
  - Client lock + sliding-window velocity rate limiter (`3` attempts per `10s`) + deterministic `idempotencyKey` and `inquiryRef` (`TTT-XXXX-XXXX`).
  - `ORDER_INTENT_CREATED` recorded in `orderIntents` *before* `window.open`; popup-blocker fallback exposes direct link + Copy Summary without clearing the bag.
- **Backend Production Release Gate:**
  - Mirror Zod schema and snapshot validation on `POST /v1/user/order-intents` with Redis idempotency cache (24h TTL) and per-IP/session burst limits (HTTP `429` with `Retry-After`).
  - Serve catalog endpoints (`/v1/catalog/arrivals`, `/v1/catalog/leftovers?cursor=...`) with `ETag`, `Cache-Control: public, max-age=60, stale-while-revalidate=300`, and CDN origin protection.

## 2. Strict User vs. Admin Plane Separation
- **Implemented in app:** [`authPlane.ts`](file:///home/antigravity/the-tiny-treasure/src/services/authPlane.ts)
  - Separate storage keys (`ttt_user_plane_v1` vs `ttt_admin_plane_v1`), separate issuers (`user.thetinytreasure.pk` vs `admin.thetinytreasure.pk`), separate audiences (`storefront-user` vs `admin-cms`).
  - Cross-plane rejection: admin identities blocked from `/login`, customer emails blocked from `/admin/login`.
  - Mandatory 2-step **TOTP MFA** gate on `/admin/login` (demo code: `110226`).
  - RBAC helper `hasAdminPermission()` enforces `admin:sections:write`, `admin:sales:write`, `admin:categories:write`, `admin:products:write`, `admin:audit:read`.
- **Backend Production Release Gate:**
  - Separate API hostnames/gateways (`api.thetinytreasure.pk/v1/user/*` vs `admin-api.thetinytreasure.pk/v1/admin/*`) with WAF + IP allowlisting/VPN on Admin.
  - Hash passwords with **Argon2id**; store rotating refresh tokens in `HttpOnly; Secure; SameSite=Strict` cookies with reuse detection and revocation lists.
  - Separate `users` and `admins` DB tables and separate JWT signing keys. Never accept a client-supplied `role` field.

## 3. Admin CMS & Release Safeguards
- **Implemented in app:** [`AdminContext.tsx`](file:///home/antigravity/the-tiny-treasure/src/context/AdminContext.tsx) & [`AdminDashboardPage.tsx`](file:///home/antigravity/the-tiny-treasure/src/pages/AdminDashboardPage.tsx)
  - **Draft → Preview → Publish → Rollback** workflow with version history snapshots for homepage sections.
  - Time-bound campaign banners displaying both **UTC** and **`Asia/Karachi` PKT** timestamps.
  - Category slug collision guard; non-negative & `<=100%` discount bounds checks; real-time sync of `LEFTOVERS SALE` count (`111`).
  - Immutable append-only **Admin Audit Log** capturing `actorEmail`, `action`, `resourceType`, `resourceId`, `beforeHash`, `afterHash`, `ip`, and `userAgent`.
- **Backend Production Release Gate:**
  - Validate uploaded images via MIME sniffing, size caps, dimension bounds, malware quarantine, and signed CDN URLs.
  - Trigger automatic CDN cache invalidation upon section publish or scheduled banner transition.

## 4. Bot Mitigation, Real-Time SEO & Daily Google Stats
- **Implemented in app:** [`seo.ts`](file:///home/antigravity/the-tiny-treasure/src/services/seo.ts), [`robots.txt`](file:///home/antigravity/the-tiny-treasure/public/robots.txt), [`sitemap.xml`](file:///home/antigravity/the-tiny-treasure/public/sitemap.xml)
  - Dynamic `<title>`, `<meta name="description">`, `<link rel="canonical">`, and `noindex, nofollow` on `/login`, `/signup`, `/account`, `/admin/*`.
  - Dynamic JSON-LD injection for `Organization`, `JewelryStore`, `Product` + `Offer` + `AggregateRating`, `BreadcrumbList`, and `CollectionPage` + `ItemList`.
  - Read-only **Google Search Console + GA4** daily stats dashboard & anomaly alert feed inside `/admin` noting GSC's 24–48h lag.
- **Production Operations Gate:**
  - Configure reverse-DNS / ASN verification for Googlebot, Bingbot, and WhatsApp link unfurlers; block spoofed UAs & datacenter scrapers at WAF.
  - Run invisible Turnstile/reCAPTCHA Enterprise only on high-risk signals (rapid WhatsApp loops, signup velocity spikes, repeated failed logins).
  - Deploy daily cron (`06:00 Asia/Karachi`) ingesting GSC API & GA4 Data API with least-privilege read scopes and idempotent daily upserts, alerting Slack/Email on ranking/click drops or `5xx`/`404` surges.
  - Pre-render/SSR critical routes (`/`, `/collections/:slug`, `/products/:slug`) for instant crawlability and Core Web Vitals targets (LCP < 2.5s, INP < 200ms, CLS < 0.1).
