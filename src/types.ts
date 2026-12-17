export type TroopClass = 'infantry' | 'lancer' | 'marksman';
export type Rarity = 'rare' | 'epic' | 'mythic';
export type GenerationNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19;

export type BattleType =
  | 'field_march'
  | 'rally_lead'
  | 'rally_join'
  | 'garrison_lead'
  | 'garrison_join'
  | 'exploration'
  | 'arena_attack'
  | 'arena_defend'
  | 'bear_leader'
  | 'bear_join';

export interface Skill {
  name: string;
  nameAr: string;
  description: string;
  descriptionAr: string;
  type: 'active' | 'passive' | 'expedition';
}

export interface ExclusiveGear {
  name: string;
  nameAr: string;
  description: string;
  descriptionAr: string;
  worth: string; // e.g. "ضروري", "اختياري", "فقط مع فائض الموارد"
}

export interface RatingEntry {
  battleType: BattleType;
  score: number; // 0-100
  luckLevel?: 'solid' | 'faded';
  worthBuilding?: boolean;
  usefulUntilGen?: number;
}

export interface Hero {
  id: string;
  slug: string;
  name: string; // English
  nameAr: string; // Arabic
  generation: GenerationNumber;
  troopClass: TroopClass;
  rarity: Rarity;
  howToGet: string[];
  image?: string;
  skills: Skill[];
  exclusiveGear: ExclusiveGear;
  ratings: RatingEntry[];
  explorationDamage?: number; // damage in Exploration
  bestMarches?: string[]; // best 3-hero marches descriptions
  troopMix?: { infantry: number; lancer: number; marksman: number }; // %
  economicTips?: { priority: string; march: string }; // نصائح أبطال الاقتصاد والجمع
}

export interface Generation {
  number: GenerationNumber;
  slug: string;
  unlockDay: number | string; // server day
  unlockDayAr: string;
  heroes: string[]; // hero ids
  strongestFirst: string[]; // hero ids ordered strongest first
  topHeroName: string;
  topHeroNameAr: string;
  topHeroBattleTypes: string[]; // battle types where #1 or tied #1
  description: string;
}

export interface Event {
  id: string;
  slug: string;
  name: string;
  nameAr: string;
  description: string;
  descriptionAr: string;
  rewards: string[];
  rewardsAr: string[];
  strategy: string;
  strategyAr: string;
  tipsAr: string[]; // نصائح وحيل موجزة بالعربية
  relatedGenerations: GenerationNumber[];
}

export interface CombatPlan {
  id: string;
  slug: string;
  name: string;
  nameAr: string;
  battleType: BattleType; // نوع المعركة التي تنطبق عليها الخطة
  description: string;
  descriptionAr: string;
  recommendedHeroes: string[]; // معرّفات الأبطال الموصى بها
  troopMix: { infantry: number; lancer: number; marksman: number }; // %
  tipsAr: string[]; // نصائح الخطة بالعربية
  formationNotes: string; // ملاحظات التشكيل
  formationNotesAr: string;
}

export interface Constants {
  battleTypes: Record<BattleType, { label: string; labelAr: string }>;
  troopClasses: Record<TroopClass, { label: string; labelAr: string }>;
  rarities: Record<Rarity, { label: string; labelAr: string; color: string }>;
  generationDays: Record<number, number | string>;
}

export type ExpertSpecialty =
  | 'Bear Hunt'
  | 'City Economy'
  | 'Arena'
  | 'PvP/Military'
  | 'Alliance Events'
  | 'Foundry Battle'
  | 'SvS Battle Phase'
  | 'Tundra Trade Route'
  | 'Mining Specialist'
  | 'Troop Survivability'
  | 'Expert Growth';

export interface ExpertSkillProgression {
  label: string;
  values: (number | string)[];
}

export interface ExpertSkillCost {
  level: number;
  exp: number;
  books: number;
}

export interface ExpertSkillAffinityReq {
  level: number;
  affinityLevel: number;
}

export interface ExpertSkillLevelCap {
  affinityLevel: number;
  maxLevel: number;
}

export interface ExpertSkillTotalSkillReq {
  level: number;
  totalSkillLevel: number;
}

export interface ExpertSkill {
  id: string;
  name: string;
  nameAr: string;
  img: string;
  description: string;
  descriptionAr: string;
  type: 'talent' | 'learned';
  maxLevel: number;
  unlockAffinityLevel: number;
  levelCaps?: ExpertSkillLevelCap[];
  affinityRequirements: ExpertSkillAffinityReq[];
  totalSkillRequirements?: ExpertSkillTotalSkillReq[];
  progressions: ExpertSkillProgression[];
  costs: ExpertSkillCost[];
}

export interface ExpertBaseBonus {
  stat: string;
  statKey: string;
  value: number;
  amount: number;
  unit: string;
}

export interface ExpertAffinityLevel {
  level: number;
  affinityRequired: number;
  statBonus: number;
  advancementCost?: number;
  affinityPower?: number;
  levelPower?: number;
  affinityPowerAfterAdvancement?: number;
}

export interface Expert {
  id: string;
  slug: string;
  name: string;
  nameAr: string;
  title: string;
  titleAr: string;
  specialty: ExpertSpecialty;
  specialtyAr: string;
  generation: number;
  unlockDay: number;
  image: string;
  baseBonuses: ExpertBaseBonus[];
  talent: ExpertSkill;
  skills: ExpertSkill[];
  affinityLevels: ExpertAffinityLevel[];
  totalSigilsTo100: number;
  totalAffinityTo100: number;
  f2pRank: number;
  f2pNote: string;
  f2pNoteAr: string;
  isEstimated?: boolean;
}
