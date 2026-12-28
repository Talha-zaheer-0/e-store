import type { AnomalyAlert, DailyGoogleStatPoint } from '../types';

export const DAILY_GOOGLE_STATS: DailyGoogleStatPoint[] = [
  { date: 'Dec 18', gscClicks: 1120, gscImpressions: 29400, gscCtr: 3.8, avgPosition: 9.4, ga4ActiveUsers: 1840, addToCartEvents: 196, whatsappCheckoutClicks: 64, botFilteredPercent: 14.2, crawlErrors: 2 },
  { date: 'Dec 19', gscClicks: 1215, gscImpressions: 31100, gscCtr: 3.9, avgPosition: 9.1, ga4ActiveUsers: 1960, addToCartEvents: 214, whatsappCheckoutClicks: 71, botFilteredPercent: 15.8, crawlErrors: 1 },
  { date: 'Dec 20', gscClicks: 1380, gscImpressions: 34200, gscCtr: 4.0, avgPosition: 8.7, ga4ActiveUsers: 2290, addToCartEvents: 248, whatsappCheckoutClicks: 89, botFilteredPercent: 13.5, crawlErrors: 0 },
  { date: 'Dec 21', gscClicks: 1445, gscImpressions: 36800, gscCtr: 3.9, avgPosition: 8.5, ga4ActiveUsers: 2410, addToCartEvents: 262, whatsappCheckoutClicks: 92, botFilteredPercent: 18.9, crawlErrors: 0 },
  { date: 'Dec 22', gscClicks: 1520, gscImpressions: 38100, gscCtr: 4.0, avgPosition: 8.2, ga4ActiveUsers: 2540, addToCartEvents: 281, whatsappCheckoutClicks: 101, botFilteredPercent: 12.1, crawlErrors: 1 },
  { date: 'Dec 23', gscClicks: 1612, gscImpressions: 40500, gscCtr: 4.0, avgPosition: 7.9, ga4ActiveUsers: 2680, addToCartEvents: 298, whatsappCheckoutClicks: 108, botFilteredPercent: 11.6, crawlErrors: 0 },
  { date: 'Dec 24', gscClicks: 1704, gscImpressions: 42900, gscCtr: 4.0, avgPosition: 7.6, ga4ActiveUsers: 2890, addToCartEvents: 325, whatsappCheckoutClicks: 119, botFilteredPercent: 16.4, crawlErrors: 0 },
  { date: 'Dec 25', gscClicks: 1658, gscImpressions: 41600, gscCtr: 4.0, avgPosition: 7.7, ga4ActiveUsers: 2740, addToCartEvents: 304, whatsappCheckoutClicks: 112, botFilteredPercent: 13.9, crawlErrors: 0 },
  { date: 'Dec 26', gscClicks: 1846, gscImpressions: 45200, gscCtr: 4.1, avgPosition: 7.2, ga4ActiveUsers: 3120, addToCartEvents: 356, whatsappCheckoutClicks: 134, botFilteredPercent: 12.8, crawlErrors: 0 },
];

export const ANOMALY_ALERTS: AnomalyAlert[] = [
  {
    id: 'al-1',
    severity: 'warning',
    source: 'WAF',
    message: 'Unverified datacenter ASN burst blocked on /collections/leftovers?page=* (HTTP 429/403 enforced). Googlebot rDNS unaffected.',
    detectedAt: '2026-12-26T22:14:00Z',
    metric: 'Bot Traffic Ratio',
    delta: '+4.6% spike (mitigated)',
  },
  {
    id: 'al-2',
    severity: 'info',
    source: 'GSC',
    message: 'Query "reverse ad long chain mala pakistan" improved to #3 average position following Product JSON-LD sync.',
    detectedAt: '2026-12-26T06:00:00Z',
    metric: 'Average Position',
    delta: '+2.2 ranks',
  },
  {
    id: 'al-3',
    severity: 'info',
    source: 'Checkout',
    message: 'WhatsApp catalog handoff conversion steady at 37.6% of add_to_cart events; zero truncated URLs logged.',
    detectedAt: '2026-12-26T06:00:00Z',
    metric: 'whatsapp_checkout_click',
    delta: '+19.6% WoW',
  },
];

export const TOP_SEO_QUERIES = [
  { query: 'bridal kundan necklace set pakistan', clicks: 412, impressions: 6820, position: 3.4, ctr: '6.0%' },
  { query: 'reverse ad long chain mala set', clicks: 318, impressions: 4950, position: 2.8, ctr: '6.4%' },
  { query: 'karachi imitation jewelry online', clicks: 264, impressions: 7110, position: 6.1, ctr: '3.7%' },
  { query: 'ayatul kursi gold pendant pakistan', clicks: 205, impressions: 3920, position: 4.5, ctr: '5.2%' },
  { query: 'pakistani bridal bangles stack', clicks: 189, impressions: 4300, position: 5.2, ctr: '4.4%' },
];
