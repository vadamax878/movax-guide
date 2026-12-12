// ملف التقييمات - يتم تعبئته من المصدر المرجعي (wosunraveled.com)
// حتى الآن لا توجد تقييمات رقمية موثقة (0-100) لكل بطل لكل نوع معركة.
// هذا الملف يوفر هيكل البيانات فقط.
//在第 7 من خطة التنفيذ، سيتم تعبئة التقييمات من المصدر مع توثيق كل قيمة.

import { RatingEntry } from '../types';

export const RATINGS: Record<string, RatingEntry[]> = {};

export function getRatingsForHero(heroId: string): RatingEntry[] {
  return RATINGS[heroId] ?? [];
}

export function hasRatings(heroId: string): boolean {
  return Boolean(RATINGS[heroId]?.length);
}
