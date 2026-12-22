import { SOLO_EVENTS } from './soloEvents';
import type { Event } from '../types';

export { SOLO_EVENTS };
export type { Event };

export interface SoloEventIndexEntry {
  id: string;
  slug: string;
  name: string;
  nameAr: string;
  type: string;
  primaryCategory: string;
  primaryCategoryAr: string;
  cadence: string;
  verificationStatus: string;
  image: string;
}

export const SOLO_EVENT_INDEX: SoloEventIndexEntry[] = SOLO_EVENTS.map((e) => ({
  id: e.id,
  slug: e.slug,
  name: e.name,
  nameAr: e.nameAr,
  type: e.type ?? 'solo',
  primaryCategory: e.primaryCategory ?? 'Solo Events',
  primaryCategoryAr: e.primaryCategoryAr ?? 'الفعاليات الفردية',
  cadence: e.cadence ?? 'irregular',
  verificationStatus: e.verificationStatus ?? 'unverified',
  image: `/images/events/${e.slug}.png`,
}));

export const SOLO_EVENT_BY_SLUG = new Map(SOLO_EVENTS.map((e) => [e.slug, e]));
export const SOLO_EVENT_BY_ID = new Map(SOLO_EVENTS.map((e) => [e.id, e]));
export const SOLO_EVENT_COUNT = SOLO_EVENTS.length;

// Filter options
export const EVENT_TYPE_FILTERS = [
  { key: 'solo', label: 'فردي', labelEn: 'Solo' },
  { key: 'alliance', label: 'تحالف', labelEn: 'Alliance' },
  { key: 'state', label: 'مقاطعة', labelEn: 'State' },
  { key: 'cross-state', label: 'بين المقاطعات', labelEn: 'Cross-State' },
  { key: 'seasonal', label: 'موسمي', labelEn: 'Seasonal' },
  { key: 'holiday', label: 'عيد / موسم', labelEn: 'Holiday' },
  { key: 'rookie', label: 'مبتدئين', labelEn: 'Rookie' },
] as const;

export const EVENT_CADENCE_FILTERS = [
  { key: 'daily', label: 'يومي', labelEn: 'Daily' },
  { key: 'weekly', label: 'أسبوعي', labelEn: 'Weekly' },
  { key: 'bi-weekly', label: 'كل أسبوعين', labelEn: 'Bi-weekly' },
  { key: 'monthly', label: 'شهري', labelEn: 'Monthly' },
  { key: 'irregular', label: 'غير منتظم', labelEn: 'Irregular' },
  { key: 'permanent', label: 'دائم', labelEn: 'Permanent' },
  { key: 'rookie-only', label: 'مبتدئين فقط', labelEn: 'Rookie Only' },
  { key: 'state-age-dependent', label: 'يعتمد على عمر المقاطعة', labelEn: 'State Age Dependent' },
] as const;

export const EVENT_CATEGORY_FILTERS = [
  { key: 'Recurring & Two-Day Events', label: 'قصيرة ومتكررة', labelEn: 'Recurring & Two-Day' },
  { key: 'Solo Events', label: 'فردية', labelEn: 'Solo Events' },
  { key: 'Minigame Events', label: 'ألعاب مصغرة', labelEn: 'Minigame' },
  { key: 'Development Events', label: 'تطوير', labelEn: 'Development' },
  { key: 'Combat Events', label: 'قتال', labelEn: 'Combat' },
  { key: 'Collection Events', label: 'جمع', labelEn: 'Collection' },
  { key: 'Fire Crystal Events', label: 'بلورات النار', labelEn: 'Fire Crystal' },
  { key: 'SvS Preparation Events', label: 'تحضير حرب الولايات', labelEn: 'SvS Preparation' },
] as const;

export const VERIFICATION_STATUS_FILTERS = [
  { key: 'confirmed', label: 'مؤكد', labelEn: 'Confirmed' },
  { key: 'community-verified', label: 'موثق من المجتمع', labelEn: 'Community Verified' },
  { key: 'version-dependent', label: 'يعتمد على الإصدار', labelEn: 'Version Dependent' },
  { key: 'state-age-dependent', label: 'يعتمد على عمر المقاطعة', labelEn: 'State Age Dependent' },
  { key: 'unverified', label: 'غير مؤكد', labelEn: 'Unverified' },
] as const;

// Search function
export function searchSoloEvents(
  events: Event[],
  query: string,
  lang: 'ar' | 'en'
): Event[] {
  if (!query.trim()) return events;
  const q = query.toLowerCase();
  return events.filter((e) => {
    const name = lang === 'ar' ? e.nameAr : e.name;
    const desc = lang === 'ar' ? e.descriptionAr : e.description;
    return name.toLowerCase().includes(q) || desc.toLowerCase().includes(q);
  });
}

// Filter function
export function filterSoloEvents(
  events: Event[],
  filters: {
    type?: string;
    category?: string;
    cadence?: string;
    verificationStatus?: string;
  }
): Event[] {
  return events.filter((e) => {
    if (filters.type && e.type !== filters.type) return false;
    if (filters.category && e.primaryCategory !== filters.category) return false;
    if (filters.cadence && e.cadence !== filters.cadence) return false;
    if (filters.verificationStatus && e.verificationStatus !== filters.verificationStatus) return false;
    return true;
  });
}

// Get unique categories from events
export function getUniqueCategories(events: Event[]): string[] {
  const cats = new Set<string>();
  events.forEach((e) => { if (e.primaryCategory) cats.add(e.primaryCategory); });
  return Array.from(cats);
}

// Get unique cadences from events
export function getUniqueCadences(events: Event[]): string[] {
  const cads = new Set<string>();
  events.forEach((e) => { if (e.cadence) cads.add(e.cadence); });
  return Array.from(cads);
}
