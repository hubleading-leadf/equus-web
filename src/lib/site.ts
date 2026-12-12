import { parse } from 'yaml';
import { getCollection } from 'astro:content';
import siteRaw from '../content/settings/site.yaml?raw';
import faqRaw from '../content/settings/faq.yaml?raw';
import reelsRaw from '../content/settings/reels.yaml?raw';

export type Settings = {
  tagline: string; phone: string; email: string; license: string;
  linkedin?: string; instagram?: string; tiktok?: string; whatsapp?: string;
};
export const settings: Settings = parse(siteRaw);
export const reels: { title?: string; video: string; poster?: string | null; link?: string }[] =
  (parse(reelsRaw)?.items ?? []).filter((r: any) => r?.video);
export const faq: { q: string; a: string }[] = parse(faqRaw)?.items ?? [];

export const STATUS_LABEL: Record<string, string> = {
  'for-sale': 'For Sale', 'for-rent': 'For Rent', sold: 'Sold', investment: 'Investment',
};
export const CATEGORY_LABEL: Record<string, string> = {
  property: 'Properties', yacht: 'Yachts', investment: 'Investments',
};

export function formatPrice(price?: number | null, currency = 'EUR', period = '', lang = 'en', onRequest = 'Price on request') {
  if (price == null) return onRequest;
  const s = new Intl.NumberFormat(`${lang}-u-nu-latn`, { style: 'currency', currency, maximumFractionDigits: 0 }).format(price);
  return period ? `${s} ${period}` : s;
}

export async function getListings() {
  const all = await getCollection('properties', ({ data }) => data.published);
  return all.sort((a, b) => a.data.order - b.data.order);
}
export async function getDestinations() {
  return (await getCollection('destinations')).sort((a, b) => a.data.order - b.data.order);
}
export async function getTeam() {
  return (await getCollection('team', ({ data }) => data.visible)).sort((a, b) => a.data.order - b.data.order);
}
export const initials = (n: string) => n.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
