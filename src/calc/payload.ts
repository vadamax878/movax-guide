import type { PlanItem, PlanSettings, SpeedCategory } from './engine';

// Saved/share payload handling, extracted from the UI so migration between
// payload versions is unit-testable. Storage keys intentionally stay at v1
// names (movax-calc-*-v1): renaming them would orphan existing user plans.
// Migration is by exhaustively filling defaults, never by dropping fields.

export const PAYLOAD_VERSION = 2;

export interface BonusEntry { id: number; name: string; pct: string }
export interface SpeedupDHM { d: string; h: string; m: string }

export interface CalcPayload {
  version: number;
  plan: PlanItem[];
  settings: PlanSettings;
  /** Nested inventory: tab → itemId → amount string. Each section has independent stockpile. */
  inventory: Record<string, Record<string, string>>;
  speedMode: 'simple' | 'detailed';
  simplePercents: Record<SpeedCategory, string>;
  detailed: Record<SpeedCategory, BonusEntry[]>;
  speedups: Record<SpeedCategory, SpeedupDHM>;
}

export interface SavedPlan { name: string; savedAt: string; payload: CalcPayload }

export function encodePayload(p: CalcPayload): string {
  return btoa(encodeURIComponent(JSON.stringify(p))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/** Merge an untrusted/v1 payload over defaults and stamp the current version. */
export function migratePayload(parsed: unknown, defaults: CalcPayload): CalcPayload | null {
  if (!parsed || typeof parsed !== 'object') return null;
  const p = parsed as Partial<CalcPayload>;
  if (!Array.isArray(p.plan)) return null;
  return { ...defaults, ...p, version: PAYLOAD_VERSION };
}

export function decodePayload(s: string, defaults: CalcPayload): CalcPayload | null {
  try {
    const b64 = s.replace(/-/g, '+').replace(/_/g, '/');
    const json = decodeURIComponent(atob(b64));
    return migratePayload(JSON.parse(json), defaults);
  } catch { return null; }
}
