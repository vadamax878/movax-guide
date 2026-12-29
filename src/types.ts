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
  levelValues?: string[];
  unlockCondition?: string;
  category?: 'exploration' | 'mission' | 'talent' | 'exclusive-gear';
  role?: 'attack' | 'defense' | 'support' | 'control' | 'heal' | 'other';
  practicalImportance?: string;
  source?: string;
  lastVerified?: string;
  verificationStatus?: 'verified' | 'estimated' | 'missing';
}

export interface ExclusiveGearLevel {
  level: number;
  effects: string[];
  effectsAr: string[];
  stats: Record<string, number>;
  source?: string;
  lastVerified?: string;
  verificationStatus?: 'verified' | 'estimated' | 'missing';
}

export interface ExclusiveGear {
  name: string;
  nameAr: string;
  description: string;
  descriptionAr: string;
  worth: string; // e.g. "ضروري", "اختياري", "فقط مع فائض الموارد"
  image?: string;
  levels?: ExclusiveGearLevel[];
  unlockLevels?: Record<string, number>;
  source?: string;
  lastVerified?: string;
  verificationStatus?: 'verified' | 'estimated' | 'missing';
}

export interface RatingEntry {
  battleType: BattleType;
  score: number; // 0-100
  luckLevel?: 'solid' | 'faded';
  worthBuilding?: boolean;
  usefulUntilGen?: number;
  source?: string;
  isEstimated?: boolean;
  explanation?: string;
  explanationAr?: string;
}

export interface Hero {
  id: string;
  slug: string;
  name: string; // English
  nameAr: string; // Arabic
  nameVerification?: NameVerification; // حالة التحقق من الاسم العربي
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
  formations?: MarchFormation[];
  investment?: HeroInvestment;
  standsOut?: HeroStandout;
  notes?: string;
  notesAr?: string;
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

export type EventCadence = 'daily' | 'weekly' | 'bi-weekly' | 'monthly' | 'irregular' | 'permanent' | 'rookie-only' | 'state-age-dependent';
export type EventType = 'solo' | 'alliance' | 'state' | 'cross-state' | 'seasonal' | 'holiday' | 'rookie';
export type VerificationStatus = 'confirmed' | 'community-verified' | 'version-dependent' | 'state-age-dependent' | 'unverified';

export interface EventSource {
  name: string;
  url: string;
  accessedAt?: string;
}

export interface EventReward {
  item: string;
  itemAr: string;
  details?: string;
  detailsAr?: string;
  verificationStatus?: VerificationStatus;
}

export interface EventRequirement {
  label: string;
  labelAr: string;
  details?: string;
  detailsAr?: string;
}

export interface EventStep {
  step: number;
  title: string;
  titleAr: string;
  description: string;
  descriptionAr: string;
}

export interface EventScoring {
  method: string;
  methodAr: string;
  examples: string[];
  examplesAr: string[];
  milestones?: string[];
  milestonesAr?: string[];
  rankingScope?: 'personal' | 'state' | 'cross-state' | 'alliance';
  rankingScopeAr?: string;
}

export interface EventStrategy {
  f2p: string;
  f2pAr: string;
  mid: string;
  midAr: string;
  competitive: string;
  competitiveAr: string;
  preparation: string;
  preparationAr: string;
  commonMistakes: string[];
  commonMistakesAr: string[];
  duringEvent?: string;
  duringEventAr?: string;
  afterEvent?: string;
  afterEventAr?: string;
  communityStrategy?: string;
  communityStrategyAr?: string;
  progressionStrategies?: {
    newPlayer?: { en: string; ar: string };
    midGame?: { en: string; ar: string };
    advanced?: { en: string; ar: string };
    allianceLeader?: { en: string; ar: string };
  };
}

export interface EventTiming {
  duration: string;
  durationAr: string;
  cadence: EventCadence;
  frequencyNotes?: string;
  frequencyNotesAr?: string;
  unlockRequirements: EventRequirement[];
  stateAgeNotes?: string;
  stateAgeNotesAr?: string;
}

export interface Event {
  id: string;
  slug: string;
  name: string;
  nameAr: string;
  nameVerification?: NameVerification;
  type?: EventType;
  primaryCategory?: string;
  primaryCategoryAr?: string;
  secondaryCategories?: string[];
  secondaryCategoriesAr?: string[];
  cadence?: EventCadence;
  description: string;
  descriptionAr: string;
  objectives?: string[];
  objectivesAr?: string[];
  gameplaySteps?: EventStep[];
  scoringMechanics?: EventScoring;
  rewards?: EventReward[];
  rewardsAr?: EventReward[];
  strategy?: EventStrategy;
  timing?: EventTiming;
  verificationStatus?: VerificationStatus;
  lastVerified?: string;
  sources?: EventSource[];
  tipsAr: string[];
  relatedGenerations?: GenerationNumber[];
  strategySummary?: {
    eventType: { en: string; ar: string };
    mainObjective: { en: string; ar: string };
    preparationPriority: { en: string; ar: string };
    participationStrategy: { en: string; ar: string };
    mainRewardFocus: { en: string; ar: string };
    importantWarning?: { en: string; ar: string };
  };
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

export interface NameVerification {
  nameEn: string;
  nameAr: string;
  nameArCommunity?: string; // الاسم العربي المتداول في مجتمع اللعبة
  nameArConfirmed?: string; // الاسم المثبت من اللعبة أو مصدر عربي موثوق
  status: 'confirmed' | 'community' | 'phonetic' | 'unverified';
  source?: string;
  lastVerified?: string;
}

export interface MarchFormation {
  leader: string;
  members: string[];
  troopMix: { infantry: number; lancer: number; marksman: number };
  troopMixSource?: 'documented' | 'estimated';
  description: string;
  descriptionAr: string;
  battleType: BattleType;
  score?: number; // اختياري
  source?: string;
  reason?: string;
  reasonAr?: string;
  verificationStatus?: 'verified' | 'estimated' | 'missing';
  f2pFriendly: boolean;
  gearDependent: boolean;
  starDependent: boolean;
}

export interface HeroInvestment {
  worthGetting: boolean;
  worthStars: boolean;
  worthShards: boolean;
  worthGear: boolean;
  f2pFriendly: boolean;
  minInvestment: string;
  timeline: 'long-term' | 'temporary';
  explanation: string;
  explanationAr: string;
  source?: string;
  lastVerified?: string;
  verificationStatus?: 'verified' | 'estimated' | 'missing';
}

export interface HeroStandout {
  strongestPoint: string;
  strongestPointAr: string;
  keySkill: string;
  keySkillAr: string;
  excelsIn: BattleType[];
  notWorthInvesting: string[];
  comparisonWith: string;
  comparisonWithAr: string;
  goodToDevelopWhen: string;
  goodToDevelopWhenAr: string;
  replaceWhen: string;
  replaceWhenAr: string;
  valueAfterNewGen: boolean;
  source?: string;
  lastVerified?: string;
  verificationStatus?: 'verified' | 'estimated' | 'missing';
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
