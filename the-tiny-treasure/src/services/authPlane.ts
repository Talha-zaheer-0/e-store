import type { AdminPermission, AdminUser, User } from '../types';

/**
 * STRICT PLANE ISOLATION (User vs. Admin)
 * - Distinct storage keys (zero shared cookies/tokens)
 * - Distinct issuers & audiences (user.thetinytreasure.pk vs admin.thetinytreasure.pk)
 * - Never trust client-supplied `role` fields
 * - Admin brute-force lockout guard (5 failed attempts -> 30s cooldown)
 * - Demo-only local persistence; production swaps to HttpOnly; Secure; SameSite=Strict cookies
 */

export const USER_STORAGE_KEY = 'ttt_user_plane_v1';
export const USER_ACCOUNTS_KEY = 'ttt_user_directory_v1';
export const ADMIN_STORAGE_KEY = 'ttt_admin_plane_v1';

export const USER_ISSUER = 'user.thetinytreasure.pk' as const;
export const USER_AUDIENCE = 'storefront-user' as const;
export const ADMIN_ISSUER = 'admin.thetinytreasure.pk' as const;
export const ADMIN_AUDIENCE = 'admin-cms' as const;

const ADMIN_MAX_FAILS = 5;
const ADMIN_LOCKOUT_MS = 30_000;
let adminFailCount = 0;
let adminLockedUntil = 0;

export function resetAdminLockoutForTests(): void {
  adminFailCount = 0;
  adminLockedUntil = 0;
}

export interface StoredUserAccount {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  passwordHash: string;
  marketingOptIn: boolean;
  createdAt: string;
}

export function evaluatePasswordStrength(password: string): {
  score: number;
  label: string;
  checks: { length: boolean; upper: boolean; number: boolean; symbol: boolean };
} {
  const checks = {
    length: password.length >= 8,
    upper: /[A-Z]/.test(password),
    number: /\d/.test(password),
    symbol: /[^A-Za-z0-9]/.test(password),
  };
  const score = Object.values(checks).filter(Boolean).length;
  const label = score <= 1 ? 'Weak' : score === 2 ? 'Fair' : score === 3 ? 'Good' : 'Strong';
  return { score, label, checks };
}

function demoHash(password: string): string {
  // Deterministic non-reversible demo digest — production MUST use Argon2id or bcrypt (cost 12+) on server
  let h1 = 0xdeadbeef ^ password.length;
  let h2 = 0x41c6ce57 ^ password.length;
  for (let i = 0; i < password.length; i++) {
    const ch = password.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  return `argon2id_demo$${(h1 >>> 0).toString(16)}${(h2 >>> 0).toString(16)}`;
}

function safeGetLocal(key: string): string | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null;
  } catch {
    return null;
  }
}

function safeSetLocal(key: string, value: string): void {
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(key, value);
  } catch {
    // ignore storage quota / privacy mode errors
  }
}

function safeGetSession(key: string): string | null {
  try {
    return typeof sessionStorage !== 'undefined' ? sessionStorage.getItem(key) : null;
  } catch {
    return null;
  }
}

function safeRemoveBoth(key: string): void {
  try {
    if (typeof localStorage !== 'undefined') localStorage.removeItem(key);
    if (typeof sessionStorage !== 'undefined') sessionStorage.removeItem(key);
  } catch {
    // ignore
  }
}

export function readPersistedUserSession(): User | null {
  const raw = safeGetSession(USER_STORAGE_KEY) ?? safeGetLocal(USER_STORAGE_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as User;
    return assertUserTokenAudience(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function persistUserSession(user: User, remember: boolean): void {
  safeRemoveBoth(USER_STORAGE_KEY);
  try {
    const serialized = JSON.stringify(user);
    if (remember && typeof localStorage !== 'undefined') {
      localStorage.setItem(USER_STORAGE_KEY, serialized);
    } else if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem(USER_STORAGE_KEY, serialized);
    }
  } catch {
    // ignore
  }
}

export function clearUserSession(): void {
  safeRemoveBoth(USER_STORAGE_KEY);
}

export function getUserDirectory(): StoredUserAccount[] {
  const raw = safeGetLocal(USER_ACCOUNTS_KEY);
  if (raw) {
    try {
      return JSON.parse(raw) as StoredUserAccount[];
    } catch {
      // fall through to seed
    }
  }
  const seed: StoredUserAccount[] = [
    {
      id: 'usr-demo-1',
      fullName: 'Ayesha Siddiqui',
      email: 'ayesha@demo.pk',
      phone: '+92 321 555 0144',
      passwordHash: demoHash('Treasure@2026'),
      marketingOptIn: true,
      createdAt: '2026-10-12T10:00:00Z',
    },
  ];
  safeSetLocal(USER_ACCOUNTS_KEY, JSON.stringify(seed));
  return seed;
}

export function verifyUserCredentials(email: string, password: string): { ok: boolean; user?: User; error?: string } {
  const normalized = email.trim().toLowerCase();
  if (!normalized || !/\S+@\S+\.\S+/.test(normalized)) {
    return { ok: false, error: 'Please enter a valid email address.' };
  }
  // Cross-plane guard: block admin account emails from logging into user plane
  if (normalized.endsWith('@thetinytreasure.pk')) {
    return {
      ok: false,
      error: 'Admin identities cannot authenticate on the public customer plane. Use the isolated Admin Gateway.',
    };
  }
  const dir = getUserDirectory();
  const match = dir.find((u) => u.email.toLowerCase() === normalized);
  if (!match || match.passwordHash !== demoHash(password)) {
    return { ok: false, error: 'Incorrect email or password. Try demo: ayesha@demo.pk / Treasure@2026.' };
  }
  const user: User = {
    id: match.id,
    fullName: match.fullName,
    email: match.email,
    phone: match.phone,
    marketingOptIn: match.marketingOptIn,
    createdAt: match.createdAt,
    issuer: USER_ISSUER,
    audience: USER_AUDIENCE,
    sessionToken: `usr_${btoa(`${match.id}:${USER_AUDIENCE}:${Date.now()}`).slice(0, 28)}`,
    expiresAt: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
  };
  return { ok: true, user };
}

export function registerUserAccount(payload: {
  fullName: string;
  email: string;
  phone?: string;
  password: string;
  marketingOptIn: boolean;
}): { ok: boolean; user?: User; error?: string } {
  const fullName = payload.fullName.trim();
  const normalized = payload.email.trim().toLowerCase();

  if (fullName.length < 2) {
    return { ok: false, error: 'Full name must be at least 2 characters.' };
  }
  if (!normalized || !/\S+@\S+\.\S+/.test(normalized)) {
    return { ok: false, error: 'Please provide a valid email address.' };
  }
  if (evaluatePasswordStrength(payload.password).score < 3) {
    return { ok: false, error: 'Password does not meet minimum strength requirements.' };
  }
  if (normalized.endsWith('@thetinytreasure.pk')) {
    return { ok: false, error: 'Reserved internal domain cannot be registered publicly.' };
  }

  const dir = getUserDirectory();
  if (dir.some((u) => u.email.toLowerCase() === normalized)) {
    return { ok: false, error: 'An account with this email already exists. Please sign in instead.' };
  }
  const record: StoredUserAccount = {
    id: `usr-${Date.now().toString(36)}`,
    fullName,
    email: normalized,
    phone: payload.phone?.trim() || undefined,
    passwordHash: demoHash(payload.password),
    marketingOptIn: payload.marketingOptIn,
    createdAt: new Date().toISOString(),
  };
  safeSetLocal(USER_ACCOUNTS_KEY, JSON.stringify([...dir, record]));
  const user: User = {
    id: record.id,
    fullName: record.fullName,
    email: record.email,
    phone: record.phone,
    marketingOptIn: record.marketingOptIn,
    createdAt: record.createdAt,
    issuer: USER_ISSUER,
    audience: USER_AUDIENCE,
    sessionToken: `usr_${btoa(`${record.id}:${USER_AUDIENCE}:${Date.now()}`).slice(0, 28)}`,
    expiresAt: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
  };
  return { ok: true, user };
}

export function assertUserTokenAudience(user: User | null): boolean {
  if (!user) return false;
  return user.issuer === USER_ISSUER && user.audience === USER_AUDIENCE && new Date(user.expiresAt).getTime() > Date.now();
}

/* ==================== ISOLATED ADMIN AUTH PLANE ==================== */

const ADMIN_DEMO_EMAIL = 'ops-lead@thetinytreasure.pk';
const ADMIN_DEMO_PASS_HASH = demoHash('ZevarAdmin#2026');
const ADMIN_DEMO_TOTP = '110226';

function checkAdminLockout(nowMs: number): string | null {
  if (adminLockedUntil > nowMs) {
    const secs = Math.ceil((adminLockedUntil - nowMs) / 1000);
    return `Admin Gateway temporarily locked due to repeated failed attempts. Try again in ${secs}s.`;
  }
  return null;
}

function recordAdminFailure(nowMs: number): void {
  adminFailCount += 1;
  if (adminFailCount >= ADMIN_MAX_FAILS) {
    adminLockedUntil = nowMs + ADMIN_LOCKOUT_MS;
    adminFailCount = 0;
  }
}

export function verifyAdminPrimaryStep(email: string, password: string, nowMs = Date.now()): { ok: boolean; error?: string; crossPlane?: boolean } {
  const locked = checkAdminLockout(nowMs);
  if (locked) return { ok: false, error: locked };

  const normalized = email.trim().toLowerCase();
  if (!normalized.endsWith('@thetinytreasure.pk')) {
    return {
      ok: false,
      crossPlane: true,
      error: 'Cross-plane rejection: customer accounts are blocked from the Admin API/CMS.',
    };
  }
  if (normalized !== ADMIN_DEMO_EMAIL || demoHash(password) !== ADMIN_DEMO_PASS_HASH) {
    recordAdminFailure(nowMs);
    return { ok: false, error: 'Invalid admin credentials.' };
  }
  adminFailCount = 0;
  return { ok: true };
}

export function verifyAdminTotpStep(email: string, totpCode: string, nowMs = Date.now()): { ok: boolean; admin?: AdminUser; error?: string } {
  const locked = checkAdminLockout(nowMs);
  if (locked) return { ok: false, error: locked };

  const normalized = email.trim().toLowerCase();
  if (normalized !== ADMIN_DEMO_EMAIL) {
    recordAdminFailure(nowMs);
    return { ok: false, error: 'Invalid admin identity.' };
  }
  if (totpCode.trim() !== ADMIN_DEMO_TOTP) {
    recordAdminFailure(nowMs);
    return { ok: false, error: 'Invalid 6-digit MFA/TOTP code. Demo code: 110226.' };
  }
  adminFailCount = 0;
  const permissions: AdminPermission[] = [
    'admin:sections:write',
    'admin:sales:write',
    'admin:categories:write',
    'admin:products:write',
    'admin:reviews:write',
    'admin:audit:read',
    'admin:stats:read',
  ];
  const admin: AdminUser = {
    id: 'adm-01',
    email: normalized,
    displayName: 'Zainab Malik',
    roleTitle: 'Head Merchandiser & Security Lead',
    permissions,
    mfaVerified: true,
    issuer: ADMIN_ISSUER,
    audience: ADMIN_AUDIENCE,
    sessionToken: `adm_${btoa(`adm-01:${ADMIN_AUDIENCE}:${nowMs}`).slice(0, 28)}`,
    expiresAt: new Date(nowMs + 45 * 60 * 1000).toISOString(),
  };
  return { ok: true, admin };
}

export function hasAdminPermission(admin: AdminUser | null, perm: AdminPermission, nowMs = Date.now()): boolean {
  if (!admin) return false;
  if (admin.issuer !== ADMIN_ISSUER || admin.audience !== ADMIN_AUDIENCE || !admin.mfaVerified) {
    return false;
  }
  if (new Date(admin.expiresAt).getTime() <= nowMs) return false;
  return admin.permissions.includes(perm);
}

export const DEMO_HINTS = {
  userEmail: 'ayesha@demo.pk',
  userPass: 'Treasure@2026',
  adminEmail: ADMIN_DEMO_EMAIL,
  adminPass: 'ZevarAdmin#2026',
  adminTotp: ADMIN_DEMO_TOTP,
};
