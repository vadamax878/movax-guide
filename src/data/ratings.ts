// ملف التقييمات - هيكلي للبيانات فقط
// حتى الآن لا توجد تقييمات رقمية موثقة (0-100) لكل بطل لكل نوع معركة.

import { RatingEntry } from '../types';

export const RATINGS: Record<string, RatingEntry[]> = {};

export function getRatingsForHero(heroId: string): RatingEntry[] {
  return RATINGS[heroId] ?? [];
}

export function hasRatings(heroId: string): boolean {
  return Boolean(RATINGS[heroId]?.length);
}
