export const BATTLE_TYPES: Record<string, { label: string; labelAr: string }> = {
  field_march: { label: 'Field March', labelAr: 'مسيرة الميدان' },
  rally_lead: { label: 'Rally Leader', labelAr: 'قائد الهجوم الجماعي' },
  rally_join: { label: 'Rally Joiner', labelAr: 'منضم للهجوم الجماعي' },
  garrison_lead: { label: 'Garrison Leader', labelAr: 'قائد الحامية' },
  garrison_join: { label: 'Garrison Joiner', labelAr: 'منضم للحامية' },
  exploration: { label: 'Exploration', labelAr: 'الاستكشاف' },
  arena_attack: { label: 'Arena Attack', labelAr: 'هجوم الساحة' },
  arena_defend: { label: 'Arena Defend', labelAr: 'دفاع الساحة' },
  bear_leader: { label: 'Bear Leader', labelAr: 'قائد صيد الدببة' },
  bear_join: { label: 'Bear Joiner', labelAr: 'منضم لصيد الدببة' },
};

export const TROOP_CLASSES: Record<string, { label: string; labelAr: string }> = {
  infantry: { label: 'Infantry', labelAr: 'المشاة' },
  lancer: { label: 'Lancer', labelAr: 'الرماح' },
  marksman: { label: 'Marksman', labelAr: 'الرماة' },
};

export const RARITIES: Record<string, { label: string; labelAr: string; color: string }> = {
  rare: { label: 'Rare', labelAr: 'نادر', color: 'text-blue-400' },
  epic: { label: 'Epic', labelAr: 'ملحمي', color: 'text-purple-400' },
  mythic: { label: 'Mythic', labelAr: 'أسطورية مطلقة', color: 'text-amber-400' },
};

export const GENERATION_DAYS: Record<number, number | string> = {
  1: 0,
  2: 40,
  3: 113,
  4: 197,
  5: 281,
  6: 365,
  7: 449,
  8: 533,
  9: 617,
  10: 701,
  11: 785,
  12: 869,
  13: 953,
  14: 1037,
  15: 1121,
  16: 1205,
  17: 1289,
  18: 1373,
  19: 1457,
};

export const DEFAULT_TROOP_MIX = { infantry: 50, lancer: 20, marksman: 30 };

export const BEAR_TROOP_MIX_GEN_1_8_16_19 = { infantry: 10, lancer: 10, marksman: 80 };
export const BEAR_TROOP_MIX_GEN_9_15 = { infantry: 1, lancer: 1, marksman: 98 };
