import { z } from 'zod';
import { BRAND } from '../config/brand';
import type { CartItem, OrderDraft, OrderIntentItem, Product, User } from '../types';
import { formatPkr } from './formatters';

const MAX_WHATSAPP_ITEMS = 25;
const MAX_WHATSAPP_URL_CHARS = 1800;
const RATE_LIMIT_WINDOW_MS = 10_000;
const RATE_LIMIT_MAX_ATTEMPTS = 3;

const recentCheckoutTimestamps: number[] = [];
let activeLock = false;

const CartLineSchema = z.object({
  productId: z.string().min(1),
  variantSku: z.string().min(1),
  quantity: z.number().int().min(1).max(20),
});

/**
 * Strip ASCII control characters (0x00–0x1F, 0x7F) without control-regex lint issues
 * to prevent WhatsApp URL/text injection.
 */
export function stripControlChars(input: string): string {
  let out = '';
  for (let i = 0; i < input.length; i++) {
    const code = input.charCodeAt(i);
    if (code <= 0x1f || code === 0x7f) {
      out += ' ';
    } else {
      out += input[i];
    }
  }
  return out.replace(/\s+/g, ' ').trim();
}

export function generateInquiryRef(): string {
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  const stamp = Date.now().toString(36).slice(-4).toUpperCase();
  return `TTT-${stamp}-${rand}`;
}

export function generateIdempotencyKey(cart: CartItem[]): string {
  const canonical = cart
    .map((i) => `${i.productId}:${i.variantSku}:${i.quantity}`)
    .sort()
    .join('|');
  const bytes = new TextEncoder().encode(canonical);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return `idem_${canonical.length}_${btoa(binary).replace(/[+/=]/g, '').slice(0, 18)}`;
}

/** Reset in-memory checkout rate limit window (intended for automated tests). */
export function resetCheckoutGuard(): void {
  recentCheckoutTimestamps.length = 0;
  activeLock = false;
}

export interface WhatsAppBuildResult {
  ok: boolean;
  error?: string;
  draft?: OrderDraft;
  rateLimited?: boolean;
}

/**
 * Re-validates cart items against authoritative catalog snapshot,
 * strips control characters, enforces stock caps & URL/item budgets,
 * checks rate limit, and constructs a deterministic OrderDraft + encoded wa.me URL.
 */
export function buildValidatedOrderDraft(
  cart: CartItem[],
  catalog: Product[],
  actor: User | null,
  nowMs: number = Date.now()
): WhatsAppBuildResult {
  if (activeLock) {
    return { ok: false, error: 'A checkout request is already in progress. Please wait a moment.' };
  }

  while (recentCheckoutTimestamps.length > 0 && nowMs - recentCheckoutTimestamps[0] > RATE_LIMIT_WINDOW_MS) {
    recentCheckoutTimestamps.shift();
  }
  if (recentCheckoutTimestamps.length >= RATE_LIMIT_MAX_ATTEMPTS) {
    return {
      ok: false,
      rateLimited: true,
      error: 'Too many rapid purchase attempts. Please wait a few seconds before retrying (rate limit enforced).',
    };
  }

  if (!cart || cart.length === 0) {
    return { ok: false, error: 'Your bag is empty. Add at least one jewelry piece before purchasing.' };
  }

  if (cart.length > MAX_WHATSAPP_ITEMS) {
    return {
      ok: false,
      error: `WhatsApp catalog orders support up to ${MAX_WHATSAPP_ITEMS} line items per inquiry. Please split your bag.`,
    };
  }

  activeLock = true;
  try {
    const validatedItems: OrderIntentItem[] = [];
    const warnings: string[] = [];

    for (const line of cart) {
      const parsed = CartLineSchema.safeParse({
        productId: line.productId,
        variantSku: line.variantSku,
        quantity: line.quantity,
      });
      if (!parsed.success) {
        return { ok: false, error: `Invalid quantity or SKU detected for ${stripControlChars(line.title)}.` };
      }

      // Authoritative snapshot lookup (never trust client-computed price)
      const product = catalog.find((p) => p.id === line.productId);
      if (!product) {
        return { ok: false, error: `Item "${stripControlChars(line.title)}" is no longer available in our catalog.` };
      }
      if (product.stockStatus === 'Out of Stock') {
        return { ok: false, error: `"${stripControlChars(product.title)}" is currently out of stock.` };
      }

      const variant = product.variants.find((v) => v.sku === line.variantSku);
      if (!variant) {
        return { ok: false, error: `Selected swatch (${stripControlChars(line.color)}) for "${stripControlChars(product.title)}" is no longer available.` };
      }
      if (variant.stock <= 0) {
        return { ok: false, error: `Selected swatch (${variant.color}) for "${stripControlChars(product.title)}" is out of stock.` };
      }
      if (line.quantity > variant.stock) {
        return {
          ok: false,
          error: `Only ${variant.stock} unit(s) available for "${stripControlChars(product.title)}" (${variant.color}). Please lower your quantity.`,
        };
      }

      if (variant.price !== line.unitPrice) {
        warnings.push(`${stripControlChars(product.title)} price refreshed to ${formatPkr(variant.price)}.`);
      }

      const unitPricePkr = Math.max(0, variant.price);
      const lineTotalPkr = unitPricePkr * line.quantity;

      validatedItems.push({
        productId: product.id,
        variantSku: variant.sku,
        title: stripControlChars(product.title),
        color: variant.color,
        quantity: line.quantity,
        unitPricePkr,
        discountPercent: product.discountPercent ?? 0,
        lineTotalPkr,
      });
    }

    const subtotalPkr = validatedItems.reduce((sum, item) => sum + item.lineTotalPkr, 0);
    const shippingPkr = subtotalPkr >= BRAND.freeShippingThresholdPkr ? 0 : BRAND.flatDeliveryPkr;
    const totalPkr = subtotalPkr + shippingPkr;
    const inquiryRef = generateInquiryRef();
    const idempotencyKey = generateIdempotencyKey(cart);

    const headerLines = [
      `Assalam-o-Alaikum ${BRAND.name} (${BRAND.handle})!`,
      `Order Inquiry Ref: ${inquiryRef}`,
      actor ? `Customer: ${stripControlChars(actor.fullName)} (${stripControlChars(actor.email)})` : 'Customer: Guest Shopper',
      '--- CATALOG SUMMARY ---',
    ];

    const itemLines = validatedItems.map(
      (item, idx) =>
        `${idx + 1}. ${item.title} | ${item.color} | SKU: ${item.variantSku} | Qty: ${item.quantity} | ${formatPkr(item.lineTotalPkr)}${item.discountPercent > 0 ? ` (${item.discountPercent}% off)` : ''}`
    );

    const footerLines = [
      '-----------------------',
      `Subtotal: ${formatPkr(subtotalPkr)}`,
      `Pakistan Delivery: ${shippingPkr === 0 ? 'FREE' : formatPkr(shippingPkr)}`,
      `Estimated Total: ${formatPkr(totalPkr)}`,
      'Please confirm stock & dispatch timeline.',
    ];

    let whatsappMessage = [...headerLines, ...itemLines, ...footerLines].join('\n');
    let whatsappUrl = `https://wa.me/${BRAND.whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`;

    // Enforce URL budget so mobile/desktop WhatsApp clients never truncate mid-order
    if (whatsappUrl.length > MAX_WHATSAPP_URL_CHARS) {
      const compactItems = validatedItems.map(
        (item, idx) => `${idx + 1}. ${item.variantSku} (${item.color}) x${item.quantity} = ${formatPkr(item.lineTotalPkr)}`
      );
      whatsappMessage = [...headerLines, ...compactItems, ...footerLines, '(Full item names logged under ref above.)'].join('\n');
      whatsappUrl = `https://wa.me/${BRAND.whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`;
    }

    recentCheckoutTimestamps.push(nowMs);

    const draft: OrderDraft = {
      inquiryRef,
      idempotencyKey,
      createdAt: new Date(nowMs).toISOString(),
      actorType: actor ? 'authenticated_user' : 'guest',
      actorId: actor?.id,
      items: validatedItems,
      subtotalPkr,
      shippingPkr,
      totalPkr,
      currency: 'PKR',
      whatsappMessage,
      whatsappUrl,
      status: 'ORDER_INTENT_CREATED',
      validationNote: warnings.length > 0 ? warnings.join(' ') : undefined,
    };

    return { ok: true, draft };
  } finally {
    activeLock = false;
  }
}

export function buildSingleProductWhatsAppUrl(product: Product, color: string, sku: string, price: number): string {
  const msg = stripControlChars(
    `Assalam-o-Alaikum ${BRAND.name}! I have a question about "${product.title}" — Variant: ${color} (SKU: ${sku}), listed at ${formatPkr(price)}.`
  );
  return `https://wa.me/${BRAND.whatsappNumber}?text=${encodeURIComponent(msg)}`;
}
