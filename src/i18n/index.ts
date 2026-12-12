import { dictionaries, type Key } from './ui';

export const LANGS = ['en', 'es', 'de', 'zh', 'ar'] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = 'en';
export const LANG_NAMES: Record<Lang, string> = { en: 'English', es: 'Español', de: 'Deutsch', zh: '中文', ar: 'العربية' };
export const RTL: Lang[] = ['ar'];

/** Language of the current page, from the [...lang] route param. */
export function getLang(params: Record<string, string | undefined>): Lang {
  const l = params.lang as Lang | undefined;
  return l && (LANGS as readonly string[]).includes(l) ? l : DEFAULT_LANG;
}

/** getStaticPaths helper: one route per language (English has no prefix). */
export const langPaths = () => LANGS.map((l) => ({ params: { lang: l === DEFAULT_LANG ? undefined : l } }));

export function useT(lang: Lang) {
  const dict = (dictionaries[lang] ?? {}) as Record<string, string>;
  const en = dictionaries.en as Record<string, string>;
  return (key: Key | `s.${string}` | `status.${string}` | `cat.${string}` | `spec.${string}`) => dict[key] ?? en[key] ?? String(key).replace(/^spec\./, '');
}

/** Localized URL: path('/collection', 'es') -> '/es/collection' */
export function path(p: string, lang: Lang) {
  if (lang === DEFAULT_LANG || /^(https?:|mailto:|tel:|#)/.test(p)) return p;
  return `/${lang}${p === '/' ? '' : p}`;
}

/** Strip the language prefix from a pathname. */
export function stripLang(pathname: string) {
  const m = pathname.match(/^\/(es|de|zh|ar)(\/.*)?$/);
  return m ? m[2] || '/' : pathname;
}

export const locale = (lang: Lang) => `${lang}-u-nu-latn`;

/** Content translations: pick `entry.i18n[lang][field]`, falling back to the English field. */
export function tr<T extends Record<string, any>>(data: T, lang: Lang, field: keyof T & string): any {
  if (lang === DEFAULT_LANG) return data[field];
  const v = data?.i18n?.[lang]?.[field];
  const empty = v == null || v === '' || (Array.isArray(v) && v.length === 0);
  return empty ? data[field] : v;
}

const TYPE_NAMES: Partial<Record<Lang, Record<string, string>>> = {
  es: {
    'Single Family Estate': 'Finca unifamiliar', Penthouse: 'Ático', 'Waterfront Estate': 'Finca frente al mar', 'Luxury Estate': 'Finca de lujo',
    'Modern Villa': 'Villa moderna', 'Coastal Estate': 'Finca costera', 'Luxury Apartment': 'Apartamento de lujo', Loft: 'Loft',
    'Contemporary Home': 'Casa contemporánea', Condominium: 'Apartamento', 'Motor Yacht': 'Yate a motor', 'Sailing Yacht': 'Velero',
    Catamaran: 'Catamarán', Other: 'Otro',
  },
  de: {
    'Single Family Estate': 'Einfamilienanwesen', Penthouse: 'Penthouse', 'Waterfront Estate': 'Anwesen am Wasser', 'Luxury Estate': 'Luxusanwesen',
    'Modern Villa': 'Moderne Villa', 'Coastal Estate': 'Küstenanwesen', 'Luxury Apartment': 'Luxuswohnung', Loft: 'Loft',
    'Contemporary Home': 'Modernes Haus', Condominium: 'Eigentumswohnung', 'Motor Yacht': 'Motoryacht', 'Sailing Yacht': 'Segelyacht',
    Catamaran: 'Katamaran', Other: 'Sonstiges',
  },
  zh: {
    'Single Family Estate': '独栋庄园', Penthouse: '顶层公寓', 'Waterfront Estate': '海滨庄园', 'Luxury Estate': '豪华庄园',
    'Modern Villa': '现代别墅', 'Coastal Estate': '海岸庄园', 'Luxury Apartment': '豪华公寓', Loft: '阁楼公寓',
    'Contemporary Home': '现代住宅', Condominium: '公寓', 'Motor Yacht': '机动游艇', 'Sailing Yacht': '帆船游艇', Catamaran: '双体船', Other: '其他',
  },
  ar: {
    'Single Family Estate': 'عقار عائلي مستقل', Penthouse: 'بنتهاوس', 'Waterfront Estate': 'عقار مطل على الماء', 'Luxury Estate': 'عقار فاخر',
    'Modern Villa': 'فيلا عصرية', 'Coastal Estate': 'عقار ساحلي', 'Luxury Apartment': 'شقة فاخرة', Loft: 'لوفت',
    'Contemporary Home': 'منزل عصري', Condominium: 'شقة', 'Motor Yacht': 'يخت بمحرك', 'Sailing Yacht': 'يخت شراعي', Catamaran: 'كاتاماران', Other: 'أخرى',
  },
};
export const typeName = (t: string, lang: Lang) => TYPE_NAMES[lang]?.[t] ?? t;
