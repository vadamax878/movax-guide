// Pure formatting helpers for the Upgrade Calculator (shared by UI + tests).

export function formatCalcNumber(n: number, lang: 'ar' | 'en'): string {
  const rounded = Math.round(n);
  return new Intl.NumberFormat(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-US').format(rounded);
}

/** Compact duration: ar "12 يوم 4 س 5 د 9 ث" / en "12d 4h 5m 9s". Sub-second floors to whole seconds. */
export function formatDuration(totalSeconds: number, lang: 'ar' | 'en'): string {
  let s = Math.max(0, Math.floor(totalSeconds || 0));
  if (s === 0) return lang === 'ar' ? '0 ث' : '0s';
  const d = Math.floor(s / 86400); s -= d * 86400;
  const h = Math.floor(s / 3600); s -= h * 3600;
  const m = Math.floor(s / 60); s -= m * 60;
  const parts: string[] = [];
  if (lang === 'ar') {
    if (d) parts.push(`${d} يوم`);
    if (h) parts.push(`${h} س`);
    if (m) parts.push(`${m} د`);
    if (s || !parts.length) parts.push(`${s} ث`);
  } else {
    if (d) parts.push(`${d}d`);
    if (h) parts.push(`${h}h`);
    if (m) parts.push(`${m}m`);
    if (s || !parts.length) parts.push(`${s}s`);
  }
  return parts.join(' ');
}

/** Simple Arabic duration: days/hours/minutes only, no seconds, proper Arabic grammar, joined with "و". */
export function formatDurationSimpleAr(totalSeconds: number): string {
  let s = Math.max(0, Math.floor(totalSeconds || 0));
  const d = Math.floor(s / 86400); s -= d * 86400;
  const h = Math.floor(s / 3600); s -= h * 3600;
  const m = Math.floor(s / 60);
  const parts: string[] = [];
  if (d > 0) parts.push(arUnit(d, 'يوم واحد', 'يومين', 'أيام'));
  if (h > 0) parts.push(arUnit(h, 'ساعة واحدة', 'ساعتين', 'ساعات'));
  if (m > 0) parts.push(arUnit(m, 'دقيقة واحدة', 'دقيقتين', 'دقائق'));
  return parts.join(' و ') || '0 دقائق';
}

function arUnit(n: number, one: string, two: string, many: string): string {
  if (n === 1) return one;
  if (n === 2) return two;
  return `${n} ${many}`;
}

/** Parse a non-negative integer from input text; returns 0 for invalid text. */
export function parseNonNegativeInt(text: string): number {
  const n = Number(String(text).replace(/[^\d]/g, ''));
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
}

/** Parse a percentage (allows decimals like 12.5). */
export function parsePercent(text: string): number {
  const n = Number(String(text).replace(',', '.').trim());
  return Number.isFinite(n) && n > 0 ? n : 0;
}
