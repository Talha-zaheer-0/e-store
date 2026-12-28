export function formatPkr(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  return `Rs ${safe.toLocaleString('en-PK')}`;
}

export function formatUtcAndKarachi(isoString?: string): { utc: string; pkt: string } {
  if (!isoString) return { utc: '—', pkt: '—' };
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return { utc: isoString, pkt: isoString };

  const utc = `${date.toISOString().slice(0, 16).replace('T', ' ')} UTC`;
  const pkt = new Intl.DateTimeFormat('en-PK', {
    timeZone: 'Asia/Karachi',
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(date) + ' PKT';

  return { utc, pkt };
}

export function computeDiscountPercent(price: number, compareAt?: number): number {
  if (!compareAt || compareAt <= price || price < 0) return 0;
  return Math.min(100, Math.max(0, Math.round(((compareAt - price) / compareAt) * 100)));
}

export function simpleHash(input: string): string {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `sha256:${(h >>> 0).toString(16).padStart(8, '0')}`;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
