import { useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  Building2,
  Calculator,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Crown,
  Download,
  Flame,
  FlaskConical,
  Gem,
  GraduationCap,
  Layers,
  PawPrint,
  Printer,
  Share2,
  Shield,
  Sparkles,
  Swords,
  Trash2,
  Users,
  Zap,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import GameImage from '../components/ui/GameImage';
import ArcticCard from '../components/ui/ArcticCard';
import StatTile from '../components/ui/StatTile';
import ActionBadge from '../components/ui/ActionBadge';
import { BUILDING_IMAGES, ITEM_IMAGES } from '../data/imageMap';
import { CALC_BUILDINGS, CALC_RESEARCH, CALC_TROOPS, CALC_ITEM_NAMES, CALC_SOURCE_META, type CalcBuilding, type CalcResearch, type CalcTroop } from '../data/calculatorData';
import {
  BUILDING_BY_ID, RESEARCH_BY_ID, TROOP_BY_ID, CORE_RESOURCES,
  PET_BY_ID, EXPERT_BY_ID, P2_HERO_BY_ID, HERO_GEAR_PIECE_BY_KEY,
  calculatePlan, buildingLevelIndex,
  type PlanItem, type P2Item, type PlanSettings, type PlanResult, type ResourceMap, type SpeedCategory, type SpeedSettings, type HeroGearTrack,
} from '../calc/engine';
import {
  P2_CHIEF_GEAR_SLOTS, P2_CHIEF_GEAR_STEPS, P2_CHARM_SLOTS, P2_CHARM_STEPS,
  P2_HERO_GEAR_SLOTS, P2_HG_MASTERY, P2_PETS, P2_EXPERTS, P2_HEROES,
  P2_ITEM_NAMES,
} from '../data/calculatorData2';
import { HERO_INDEX, HERO_INDEX_BY_ID } from '../data/heroIndex';
import { encodePayload, decodePayload, migratePayload, PAYLOAD_VERSION, type CalcPayload, type SavedPlan, type BonusEntry, type SpeedupDHM } from '../calc/payload';
import { formatCalcNumber, formatDuration, parseNonNegativeInt, parsePercent } from '../calc/format';
import { useLang } from '../i18n';

type Lang = 'ar' | 'en';
type Tab = 'buildings' | 'research' | 'troops' | 'crystal' | 'chiefGear' | 'charms' | 'heroGear' | 'pets' | 'experts' | 'heroes';
type TreeFilter = 'all' | 'Growth' | 'Economy' | 'Battle' | 'warAcademy';

const CATS: SpeedCategory[] = ['building', 'research', 'training'];
const CURRENT_KEY = 'movax-calc-current-v1';
const SAVED_KEY = 'movax-calc-saved-v1';

const COPY = {
  ar: {
    kicker: 'أداة تفاعلية', title: 'حاسبة التطوير', titleEn: 'Upgrade Calculator',
    intro: 'احسب تكاليف ووقت تطوير المباني والأبحاث وتدريب الجنود والكريستال بدقة من بيانات اللعبة الموثقة بالمصدر، واجمع عدة ترقيات في خطة واحدة مع مقارنة مخزونك وعجزك.',
    stepsGuide: 'اختيار القسم ← اختيار العنصر ← تحديد المستوى الحالي والمستهدف ← إدخال المخزون والسرعة ← عرض النتائج',
    tabs: { buildings: 'المباني', research: 'الأبحاث', troops: 'تدريب الجنود', crystal: 'الكريستال', chiefGear: 'عتاد الحاكم', charms: 'التمائم', heroGear: 'عتاد الأبطال', pets: 'الحيوانات', experts: 'الخبراء', heroes: 'تطوير الأبطال' },
    addBuilding: 'إضافة مبنى إلى الخطة', current: 'الحالي', target: 'المستهدف', notBuilt: 'قبل المستوى الأول (غير مبني)',
    add: 'إضافة إلى الخطة', loadExample: 'تحميل مثال الخطة', clearPlan: 'تفريغ الخطة',
    exampleNote: 'مثال: المحرقة 29←30، السفارة 28←30، مركز الأبحاث 29←30، معسكر المشاة 27←30',
    research: 'بحث', searchResearch: 'فلترة الأبحاث بالاسم…', allTrees: 'كل الأشجار',
    trees: { Growth: 'النمو', Economy: 'الاقتصاد', Battle: 'المعركة', warAcademy: 'الأكاديمية الحربية' },
    uniformCurrent: 'مستوى موحّد حالي للشجرة', uniformTarget: 'مستوى موحّد مستهدف للشجرة', applyUniform: 'تطبيق على الشجرة',
    troopType: 'نوع الجنود', mode: 'الوضع', train: 'تدريب', promote: 'ترقية', tier: 'المستوى (Tier)', sourceTier: 'من مستوى', count: 'العدد',
    promoteHint: 'الترقية تستخدم تكلفة الترقية الخاصة بها، وتنفصل كليًا عن تكلفة التدريب. زمن الترقية غير متوفر في مجموعة البيانات.',
    promoteNoData: 'تنبيه: لا توجد تكلفة ترقية موثقة لهذا المستوى في البيانات (الترقية الموثقة حاليًا إلى T12 فقط).',
    crystalTitle: 'حاسبة الكريستال — المحرقة بعد المستوى 30', crystalIntro: 'اختر مرحلتك الحالية ومستهدفك حتى FC 10 لعرض تكلفة كل خطوة فرعية من الكريستال والكريستال المصقول، ومقارنتها بمخزونك أدناه.',
    fcStageHeaders: { step: 'الخطوة', fc: 'كريستال النار', rfc: 'الكريستال المصقول' },
    plan: 'خطة التطوير', emptyPlan: 'الخطة فارغة — أضف عنصرًا من الأقسام أعلاه لبدء الحساب.',
    autoAdded: 'أُضيف تلقائيًا', raised: 'رُفع تلقائيًا', remove: 'إزالة',
    settings: 'إعدادات المتطلبات', autoBuildings: 'إضافة متطلبات المباني تلقائيًا', autoResearch: 'إضافة متطلبات الأبحاث السابقة تلقائيًا',
    assumed: 'المستوى الافتراضي للمباني المضافة تلقائيًا',
    assumedFurnace: 'من مستوى المحرقة الحالي في خطتك (وإلا من الأول)', assumedFirst: 'من المستوى الأول',
    assumedNote: 'عند إيقاف الإضافة التلقائية تُعرض المتطلبات الخارجية كقائمة معلومات دون احتساب تكلفتها.',
    inventory: 'مخزونك الحالي',     inventoryNote: 'أدخل مواردك المتوفرة لحساب العجز تلقائيًا. تُعرض أيضًا أي مادة خاصة تحتاجها خطتك الحالية (مواد المرحلة الثانية والأثاث) لتتبعها في المخزون نفسه.',
    speeds: 'السرعات والمكافآت', simple: 'مبسّط', detailed: 'تفصيلي', totalPercent: 'إجمالي النسبة',
    bonusName: 'اسم المكافأة (مثال: VIP، تقنية التحالف…)', bonusPct: 'النسبة %', addBonus: 'إضافة مكافأة',
    speedupTitle: 'تسريعات متوفرة', days: 'يوم', hours: 'ساعة', minutes: 'دقيقة', totalMinutes: 'المجموع',
    speedNote: 'تُجمع النسب المئوية كنقاط مئوية لكل فئة على حدة (بناء/بحث/تدريب)، ثم تُحسب المدة = الأساسي ÷ (1 + النسبة)، وتُخصم التسريعات بعدها. أدخل كل مكافأة مرة واحدة فقط لتجنب الازدواج.',
    catNames: { building: 'البناء', research: 'البحث', training: 'التدريب' },
    results: 'النتائج', powerGain: 'القوة المكتسبة', baseTime: 'الوقت الأساسي', boostedTime: 'بعد السرعة', finalTime: 'بعد التسريعات',
    speedupUsed: 'تسريعات مستخدمة', speedupExcess: 'تسريعات فائضة', steps: 'تفاصيل الخطوات', showSteps: 'عرض الخطوات', hideSteps: 'إخفاء الخطوات',
    need: 'المطلوب', have: 'المتوفر', missing: 'الناقص', enough: 'يكفي', notEnough: 'لا يكفي',
    statGains: 'مكاسب الإحصائيات', externalReqs: 'متطلبات سابقة خارج الخطة (معلومات فقط)',
    warnings: 'تنبيهات', noSteps: 'لا توجد خطوات بعد — أكمل الخطة أعلاه.',
    savePlan: 'حفظ الخطة', planNamePh: 'اسم الخطة…', load: 'تحميل', del: 'حذف', savedPlans: 'خطط محفوظة', noSaved: 'لا توجد خطط محفوظة بعد.',
    share: 'مشاركة برابط', copied: 'تم نسخ الرابط', exportCsv: 'تصدير CSV', print: 'طباعة',
    phase2: 'مرحلة ثانية مفعّلة', phase2Items: 'عتاد الحاكم والتمائم، عتاد الأبطال، الحيوانات الأليفة، الخبراء، تطوير الأبطال — أسلحة حصرية للعرض فقط (لا بيانات تكلفة)',
    phase2Note: 'أنظمة المرحلة الثانية لا تحتوي بيانات زمنية في المصدر، لذلك لا تدخل في مجاميع أوقات البناء أو البحث أو التدريب، وتُعرض تكلفتها وقوتها فقط.',
    slot: 'الخانة', track: 'مسار التطوير', hero: 'البطل', pet: 'الحيوان', expert: 'الخبير',
    tracks: { enhancement: 'تحسين (XP)', empowerment: 'تمكين (عتاد أسطوري)', mastery: 'صياغة إتقان' },
    chiefGearNote: 'سُلّم واحد من Common إلى Legendary T6 (150 خطوة) لكل قطعة. توجد في البيانات تحويلات اختيارية بين المواد (مثلًا 10 مخططات تصميم ← 1 كهرمان قمري) لكنها لا تُطبَّق تلقائيًا؛ تكلفة كل خطوة تُعرض بموادها الأصلية دون خلط مواد التصنيع بمواد الترقية.',
    charmNote: 'ثلاث تمائم (مشاة/رماح/رماة) على سلم واحد من 75 خطوة (مستويات ومراحل).',
    hgNote: 'عتاد الأبطال نظام مستقل تمامًا عن عتاد الحاكم: التحسين بـ Enhancement XP، والتمكين بصناديق العتاد الأسطوري والميثريل وأحجار الجوهر في صياغة الإتقان. التكلفة واحدة لكل القطع حسب المسار، أما الإحصائيات فتختلف حسب الخانة ونوع القوات. اختيار البطل للتنظيم والتخطيط فقط.',
    hgStatsAtTarget: 'إحصائيات القطعة عند مستوى التحسين المستهدف:',
    petNote: 'تكلفة كل مستوى = طعام الحيوانات، إضافة إلى مواد التقدم عند مستويات التقدم. قيم القوة والهجوم والدفاع المعروضة بلا تحسين (refinement) غير المشمول في الحساب.',
    petSkillCost: 'تكلفة تطوير مهارة الحيوان غير متوفرة في مجموعة البيانات، لذلك لا تُحتسب أي تكلفة للمهارة.',
    expertNote: 'التقدم بنقاط الألفة لكل مستوى، مع مواد تقدم عند كل 10 مستويات. اسم مادة التقدم غير مسمّى في البيانات، فتُحتسب منفصلة ولا تُدمج مع أي مادة مسماة.',
    heroShardNote: 'الشظايا المحسوبة هي شظايا البطل الخاصة. البيانات لا تفصل بين الشظايا الخاصة والشظايا العامة التي يمكن أن تحل محلها داخل اللعبة، فيُعرض الإجمالي كاملًا بوصفه شظايا خاصة.',
    weaponNoCost: 'السلاح الحصري: لا توجد بيانات تكلفة في مجموعة البيانات (القوة حسب المستوى فقط). لن تُخترع أي تكلفة — تُعرض القوة للمعلومة فقط.',
    weaponNone: 'لا يوجد سلاح حصري لهذا البطل في البيانات.',
    weaponPower: 'قوة السلاح حسب المستوى',
    sourceNote: 'البيانات من مجموعة whiteout-survival-data (رخصة MIT) — مصدر مجتمعي واحد بحالة «تحتاج مراجعة»، أُعيد بناؤها آليًا في ملف بيانات مستقل عن الواجهة. قد تختلف القيم بعد تحديثات اللعبة.',
    warn: {
      'empty-range': 'عنصر بهدف لا يتجاوز الحالي — لن يُحتسب.',
      'unresolved-prereq': 'متطلب مسبق لم تُحسم هويته في البيانات — عُرض دون احتساب تكلفة.',
      'promotion-cost-missing': 'لا توجد تكلفة ترقية موثقة لهذا الهدف في البيانات.',
      'promotion-time-missing': 'زمن الترقية غير متوفر في مجموعة البيانات — حُسبت التكلفة والقوة فقط.',
      'unknown-ref': 'عنصر غير معروف في البيانات.',
    } as Record<string, string>,
  },
  en: {
    kicker: 'Interactive tool', title: 'Upgrade Calculator', titleEn: 'حاسبة التطوير',
    intro: 'Calculate exact costs and times for buildings, research, troop training and Fire Crystal upgrades from source-documented game data, combine several upgrades into one plan, and compare against your stockpile and deficit.',
    stepsGuide: 'Pick a section ← pick an item ← set current/target levels ← enter stockpile & speeds ← view results',
    tabs: { buildings: 'Buildings', research: 'Research', troops: 'Troops', crystal: 'Crystal', chiefGear: 'Chief Gear', charms: 'Charms', heroGear: 'Hero Gear', pets: 'Pets', experts: 'Experts', heroes: 'Hero Upgrades' },
    addBuilding: 'Add building to plan', current: 'Current', target: 'Target', notBuilt: 'Before level 1 (not built)',
    add: 'Add to plan', loadExample: 'Load example plan', clearPlan: 'Clear plan',
    exampleNote: 'Example: Furnace 29→30, Embassy 28→30, Research Center 29→30, Infantry Camp 27→30',
    research: 'Research', searchResearch: 'Filter research by name…', allTrees: 'All trees',
    trees: { Growth: 'Growth', Economy: 'Economy', Battle: 'Battle', warAcademy: 'War Academy' },
    uniformCurrent: 'Uniform current level for tree', uniformTarget: 'Uniform target level for tree', applyUniform: 'Apply to tree',
    troopType: 'Troop type', mode: 'Mode', train: 'Train', promote: 'Promote', tier: 'Tier', sourceTier: 'From tier', count: 'Count',
    promoteHint: 'Promotion uses its own promotion cost, fully separate from training cost. Promotion time is not available in the dataset.',
    promoteNoData: 'Note: no documented promotion cost for this tier in the dataset (documented promotion currently covers T12 only).',
    crystalTitle: 'Crystal calculator — Furnace after level 30', crystalIntro: 'Pick your current stage and target (up to FC 10) to see each sub-step cost in Fire Crystals and Refined Fire Crystals, compared with your stockpile below.',
    fcStageHeaders: { step: 'Step', fc: 'Fire Crystal', rfc: 'Refined FC' },
    plan: 'Upgrade plan', emptyPlan: 'The plan is empty — add an item from the sections above to start calculating.',
    autoAdded: 'Auto-added', raised: 'Auto-raised', remove: 'Remove',
    settings: 'Prerequisite options', autoBuildings: 'Auto-add building prerequisites', autoResearch: 'Auto-add prerequisite research',
    assumed: 'Assumed current level for auto-added buildings',
    assumedFurnace: 'From your Furnace level in the plan (else level 1)', assumedFirst: 'From level 1',
    assumedNote: 'With auto-add off, external prerequisites are listed as information only and are not costed.',
    inventory: 'Your stockpile',     inventoryNote: 'Enter your available resources to compute deficits automatically. Any special material needed by your current plan (phase-2 materials and furniture) is also shown here for tracking in the same stockpile.',
    speeds: 'Speeds & bonuses', simple: 'Simple', detailed: 'Detailed', totalPercent: 'Total percent',
    bonusName: 'Bonus name (e.g. VIP, alliance tech…)', bonusPct: 'Percent %', addBonus: 'Add bonus',
    speedupTitle: 'Available speedups', days: 'days', hours: 'hours', minutes: 'minutes', totalMinutes: 'Total',
    speedNote: 'Percents are summed as percentage points per category (building/research/training), then time = base ÷ (1 + percent%), and speedups are subtracted afterwards. Enter each bonus once to avoid double counting.',
    catNames: { building: 'Building', research: 'Research', training: 'Training' },
    results: 'Results', powerGain: 'Power gained', baseTime: 'Base time', boostedTime: 'After speed', finalTime: 'After speedups',
    speedupUsed: 'Speedups used', speedupExcess: 'Speedups left over', steps: 'Step details', showSteps: 'Show steps', hideSteps: 'Hide steps',
    need: 'Needed', have: 'Available', missing: 'Missing', enough: 'Enough', notEnough: 'Not enough',
    statGains: 'Stat gains', externalReqs: 'Prerequisites outside the plan (info only)',
    warnings: 'Warnings', noSteps: 'No steps yet — complete the plan above.',
    savePlan: 'Save plan', planNamePh: 'Plan name…', load: 'Load', del: 'Delete', savedPlans: 'Saved plans', noSaved: 'No saved plans yet.',
    share: 'Share link', copied: 'Link copied', exportCsv: 'Export CSV', print: 'Print',
    phase2: 'Phase 2 active', phase2Items: 'Chief gear & charms, hero gear, pets, experts, hero upgrades — exclusive weapons info-only (no cost data)',
    phase2Note: 'Phase-2 systems carry no time data in the dataset, so they never enter building/research/training time totals; only their costs and power are counted.',
    slot: 'Slot', track: 'Upgrade track', hero: 'Hero', pet: 'Pet', expert: 'Expert',
    tracks: { enhancement: 'Enhancement (XP)', empowerment: 'Empowerment (Mythic gear)', mastery: 'Mastery forging' },
    chiefGearNote: 'One ladder from Common to Legendary T6 (150 steps) per piece. The dataset also lists optional material converters (e.g. 10 Design Plans → 1 Lunar Amber); they are never applied automatically — each step is costed in its original materials, crafting and upgrade materials stay separate.',
    charmNote: 'Three charms (Infantry / Lancer / Marksman) on one 75-step ladder of levels and stages.',
    hgNote: 'Hero gear is fully independent from chief gear: Enhancement uses Enhancement XP, Empowerment uses Custom Mythic Hero Gear Chests and Mithril, Mastery forging uses Essence Stones. Costs depend only on the track; stats differ by slot and troop type. The hero choice is for planning/labels only.',
    hgStatsAtTarget: 'Piece stats at the target enhancement level:',
    petNote: 'Each level costs Pet Food, plus advancement materials at advancement levels. Power/attack/defense figures exclude refinement, which is not costed.',
    petSkillCost: 'Pet skill upgrade costs are not available in the dataset, so no skill cost is counted.',
    expertNote: 'Progression uses Affinity Points per level, plus advancement material every 10 levels. The advancement consumable is unnamed in the dataset, so it is counted separately and never merged into a named material.',
    heroShardNote: 'Shards counted are the hero-specific shards. The dataset does not split specific vs universal shards (which can substitute in-game), so the total is shown as specific shards.',
    weaponNoCost: 'Exclusive weapon: no cost data exists in the dataset (per-level power only). No cost will be invented — power is shown for information only.',
    weaponNone: 'This hero has no exclusive weapon in the dataset.',
    weaponPower: 'Weapon power by level',
    sourceNote: 'Data from the whiteout-survival-data dataset (MIT license) — a single community source in “needs-review” state, regenerated automatically into a UI-independent data file. Values may change after game updates.',
    warn: {
      'empty-range': 'An item whose target does not exceed its current level — nothing counted.',
      'unresolved-prereq': 'A prerequisite whose identity is unresolved in the data — shown without costing.',
      'promotion-cost-missing': 'No documented promotion cost for this target tier in the dataset.',
      'promotion-time-missing': 'Promotion time is unavailable in the dataset — only cost and power were counted.',
      'unknown-ref': 'An unknown item in the data.',
    } as Record<string, string>,
  },
} as const;

const RES_AR: Record<string, string> = {
  meat: 'لحم', wood: 'خشب', coal: 'فحم', iron: 'حديد', steel: 'فولاذ',
  'fire-crystal': 'كريستال النار', 'refined-fire-crystal': 'الكريستال المصقول', 'fire-crystal-shard': 'شظايا كريستال النار',
  'pet-food': 'طعام الحيوانات', 'expert-affinity': 'نقاط الألفة', 'expert-advancement': 'مواد تقدم الخبير',
};
const CG_SLOT_AR: Record<string, string> = { cap: 'القبعة', watch: 'الساعة', coat: 'المعطف', pants: 'البنطال', ring: 'الخاتم', weapon: 'السلاح' };
const HG_SLOT_AR: Record<string, string> = { goggles: 'النظارات', gloves: 'القفازات', belt: 'الحزام', boots: 'الأحذية' };
const TROOP_TYPE_AR: Record<string, string> = { infantry: 'المشاة', lancer: 'الرماح', marksman: 'الرماة' };
function encHeroName(id: string, ar: boolean): string { const h = HERO_INDEX_BY_ID.get(id); return h ? (ar ? (h.nameAr ?? h.name) : h.name) : id; }
function petDisplayName(id: string, ar: boolean): string { const p = PET_BY_ID.get(id); return p ? (ar ? (p.arName ?? p.name) : p.name) : id; }
function expertDisplayName(id: string, ar: boolean): string { const e = EXPERT_BY_ID.get(id); return e ? (ar ? (e.arName ?? e.name) : e.name) : id; }
function cgSlotName(id: string, ar: boolean): string { return ar ? (CG_SLOT_AR[id] ?? P2_CHIEF_GEAR_SLOTS.find((s) => s.id === id)?.name ?? id) : (P2_CHIEF_GEAR_SLOTS.find((s) => s.id === id)?.name ?? id); }
function hgSlotName(id: string, ar: boolean): string { return ar ? (HG_SLOT_AR[id] ?? P2_HERO_GEAR_SLOTS.find((s) => s.id === id)?.name ?? id) : (P2_HERO_GEAR_SLOTS.find((s) => s.id === id)?.name ?? id); }
function charmSlotName(id: string, ar: boolean): string { return ar ? (TROOP_TYPE_AR[id] ?? P2_CHARM_SLOTS.find((s) => s.id === id)?.name ?? id) : (P2_CHARM_SLOTS.find((s) => s.id === id)?.name ?? id); }
function troopTypeName(t: string, ar: boolean): string { return ar ? (TROOP_TYPE_AR[t] ?? t) : t.charAt(0).toUpperCase() + t.slice(1); }
const CAT_AR: Record<string, string> = {
  Military: 'عسكرية', 'Inner City': 'داخلية', Entertainment: 'ترفيهية', Battle: 'المعركة', Economy: 'الاقتصاد', Growth: 'النمو',
};
const STAT_AR: Record<string, string> = {
  'construction-speed': 'سرعة البناء', 'research-speed': 'سرعة البحث', 'training-speed': 'سرعة التدريب',
  'healing-speed': 'سرعة العلاج', 'infirmary-capacity': 'سعة المشفى', 'training-capacity': 'سعة التدريب',
  'march-queue': 'طوابير المسير', 'rally-capacity': 'سعة الحشد', 'troops-deployment-capacity': 'سعة نشر القوات',
  'troops-attack': 'هجوم القوات', 'troops-defense': 'دفاع القوات', 'troops-health': 'صحة القوات', 'troops-lethality': 'فتك القوات',
};

function bName(b: CalcBuilding, ar: boolean): string { return ar ? (b.arName ?? b.name) : b.name; }
function rName(r: CalcResearch, ar: boolean): string { return ar ? (r.arName ?? r.name) : r.name; }
function tName(t: CalcTroop, ar: boolean): string { return ar ? (t.arName ?? t.name) : t.name; }
function resName(id: string, ar: boolean): string {
  if (ar) return RES_AR[id] ?? CALC_ITEM_NAMES[id]?.arName ?? P2_ITEM_NAMES[id]?.arName ?? CALC_ITEM_NAMES[id]?.name ?? P2_ITEM_NAMES[id]?.name ?? id;
  return CALC_ITEM_NAMES[id]?.name ?? P2_ITEM_NAMES[id]?.name ?? RES_AR[id] ?? id;
}
function statName(key: string, fallback: string, ar: boolean): string {
  if (!ar) return fallback;
  if (STAT_AR[key]) return STAT_AR[key];
  if (key.endsWith('-gathering-speed')) return `سرعة جمع ${key.split('-')[0]}`;
  if (key.endsWith('-output')) return `إنتاج ${key.split('-')[0]}`;
  return fallback;
}

const inputCls = 'w-full px-3 py-2.5 bg-[#070C16] border border-white/[0.1] rounded-xl text-sm text-[#F2F6FB] placeholder:text-[#5D718C] focus:outline-none focus:border-[#55C8D9]/60 focus:bg-[#0D1626] transition-colors tabular-nums';
const labelCls = 'block text-[11px] font-bold text-[#93A5BD] mb-1.5';
const cardCls = 'arctic-panel rounded-2xl p-5 md:p-6';
const goldBtnCls = 'inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-[#B8934A] via-[#D6AE63] to-[#EED9A3] text-[#080E18] font-bold text-sm px-5 py-2.5 shadow-[0_12px_24px_-12px_rgba(214,174,99,0.5)] hover:brightness-105 active:scale-[.98] transition-all disabled:opacity-50 disabled:pointer-events-none';
const ghostBtnCls = 'inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#070C16] border border-white/[0.1] text-xs md:text-sm font-semibold text-[#C8D5E6] hover:text-white hover:border-[#55C8D9]/45 px-3.5 py-2 transition-colors';

const TAB_ICONS: Record<Tab, typeof Building2> = {
  buildings: Building2,
  research: FlaskConical,
  troops: Swords,
  crystal: Flame,
  chiefGear: Crown,
  charms: Gem,
  heroGear: Shield,
  pets: PawPrint,
  experts: GraduationCap,
  heroes: Users,
};

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="block"><span className={labelCls}>{label}</span>{children}</label>;
}

function examplePlan(): PlanItem[] {
  const at = (id: string, from: string, to: string) => ({ kind: 'building' as const, buildingId: id, current: buildingLevelIndex(id, from), target: buildingLevelIndex(id, to) });
  return [at('furnace', '29', '30'), at('embassy', '28', '30'), at('research-center', '29', '30'), at('infantry-camp', '27', '30')];
}

function defaultPayload(): CalcPayload {
  return {
    version: PAYLOAD_VERSION,
    plan: examplePlan(),
    settings: { autoBuildings: true, autoResearch: true, assumedCurrent: 'furnace' },
    inventory: {},
    speedMode: 'simple',
    simplePercents: { building: '', research: '', training: '' },
    detailed: { building: [], research: [], training: [] },
    speedups: { building: { d: '', h: '', m: '' }, research: { d: '', h: '', m: '' }, training: { d: '', h: '', m: '' } },
  };
}

function loadInitialPayload(): CalcPayload {
  try {
    const m = window.location.hash.match(/plan=([A-Za-z0-9_-]+)/);
    if (m) { const p = decodePayload(m[1], defaultPayload()); if (p) return p; }
  } catch { /* ignore */ }
  try {
    const raw = localStorage.getItem(CURRENT_KEY);
    if (raw) { const p = migratePayload(JSON.parse(raw), defaultPayload()); if (p) return p; }
  } catch { /* ignore */ }
  return defaultPayload();
}

function downloadCsv(result: PlanResult, ar: boolean, c: (typeof COPY)[Lang]) {
  const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const lines: string[] = [];
  lines.push([ar ? 'النوع' : 'Kind', ar ? 'العنصر' : 'Item', ar ? 'الخطوة' : 'Step', ar ? 'التكلفة' : 'Cost', `${ar ? 'الوقت الأساسي' : 'Base time'} (${ar ? 'ث' : 's'})`, ar ? 'القوة' : 'Power'].map(esc).join(','));
  const nameOf = (s: PlanResult['steps'][number]) => {
    if (s.kind === 'building') { const b = BUILDING_BY_ID.get(s.refId); return b ? bName(b, ar) : s.refId; }
    if (s.kind === 'research') { const r = RESEARCH_BY_ID.get(s.refId); return r ? rName(r, ar) : s.refId; }
    if (s.kind === 'chiefGear') return cgSlotName(s.refId, ar);
    if (s.kind === 'charm') return charmSlotName(s.refId, ar);
    if (s.kind === 'pet') return petDisplayName(s.refId, ar);
    if (s.kind === 'expert') return expertDisplayName(s.refId, ar);
    if (s.kind === 'heroStar' || s.kind === 'heroGear') return encHeroName(s.refId, ar);
    const t = TROOP_BY_ID.get(s.refId); return t ? tName(t, ar) : s.refId;
  };
  for (const s of result.steps) {
    const cost = Object.entries(s.cost).map(([k, v]) => `${resName(k, ar)} ${v}`).join(' · ');
    lines.push([s.kind, nameOf(s), s.label, cost, s.baseSeconds ?? '', s.power].map(esc).join(','));
  }
  lines.push('');
  lines.push([ar ? 'المورد' : 'Resource', c.need, c.have, c.missing].map(esc).join(','));
  for (const row of result.resourceRows) lines.push([resName(row.itemId, ar), row.need, row.have, row.missing].map(esc).join(','));
  lines.push('');
  lines.push([ar ? 'المؤشر' : 'Metric', ar ? 'القيمة' : 'Value'].map(esc).join(','));
  lines.push([c.powerGain, result.power].map(esc).join(','));
  lines.push([c.baseTime, Math.round(result.totalBaseSeconds)].map(esc).join(','));
  lines.push([c.boostedTime, Math.round(result.totalBoostedSeconds)].map(esc).join(','));
  lines.push([c.finalTime, Math.round(result.totalAfterSpeedupSeconds)].map(esc).join(','));
  const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'movax-upgrade-plan.csv';
  a.click();
  URL.revokeObjectURL(url);
}

export default function UpgradeCalculator() {
  const { lang } = useLang();
  const ar = lang === 'ar';
  const c = COPY[lang];

  const [initial] = useState<CalcPayload>(loadInitialPayload);
  const [plan, setPlan] = useState<PlanItem[]>(initial.plan);
  const [settings, setSettings] = useState<PlanSettings>(initial.settings);
  const [inventory, setInventory] = useState<Record<string, string>>(initial.inventory);
  const [speedMode, setSpeedMode] = useState<'simple' | 'detailed'>(initial.speedMode);
  const [simplePercents, setSimplePercents] = useState<Record<SpeedCategory, string>>(initial.simplePercents);
  const [detailed, setDetailed] = useState<Record<SpeedCategory, BonusEntry[]>>(initial.detailed);
  const [speedups, setSpeedups] = useState<Record<SpeedCategory, SpeedupDHM>>(initial.speedups);

  const [tab, setTab] = useState<Tab>('buildings');
  const [showSteps, setShowSteps] = useState(false);
  const [copied, setCopied] = useState(false);
  const [planName, setPlanName] = useState('');
  const [savedPlans, setSavedPlans] = useState<SavedPlan[]>(() => {
    try { const raw = localStorage.getItem(SAVED_KEY); return raw ? (JSON.parse(raw) as SavedPlan[]) : []; } catch { return []; }
  });

  // building form
  const [bId, setBId] = useState('furnace');
  const [bCurrent, setBCurrent] = useState(-1);
  const [bTarget, setBTarget] = useState(1);
  // research form
  const [tree, setTree] = useState<TreeFilter>('all');
  const [rSearch, setRSearch] = useState('');
  const [rId, setRId] = useState(CALC_RESEARCH[0]?.id ?? '');
  const [rCurrent, setRCurrent] = useState(0);
  const [rTarget, setRTarget] = useState(1);
  const [bulkCurrent, setBulkCurrent] = useState('0');
  const [bulkTarget, setBulkTarget] = useState('1');
  // troop form
  const [tId, setTId] = useState('infantry');
  const [tMode, setTMode] = useState<'train' | 'promote'>('train');
  const [tTier, setTTier] = useState(10);
  const [tSource, setTSource] = useState(9);
  const [tCount, setTCount] = useState('100');
  // crystal form
  const furnaceB = BUILDING_BY_ID.get('furnace');
  const [fcCurrent, setFcCurrent] = useState(() => buildingLevelIndex('furnace', '30'));
  const [fcTarget, setFcTarget] = useState(() => buildingLevelIndex('furnace', 'FC 5'));
  // phase-2 forms
  const [cgSlot, setCgSlot] = useState(P2_CHIEF_GEAR_SLOTS[0]?.id ?? 'cap');
  const [cgCurrent, setCgCurrent] = useState(0);
  const [cgTarget, setCgTarget] = useState(29);
  const [charmId, setCharmId] = useState(P2_CHARM_SLOTS[0]?.id ?? 'infantry');
  const [chCurrent, setChCurrent] = useState(0);
  const [chTarget, setChTarget] = useState(20);
  const [hgHeroId, setHgHeroId] = useState(HERO_INDEX[0]?.id ?? '');
  const [hgSlot, setHgSlot] = useState(P2_HERO_GEAR_SLOTS[0]?.id ?? 'goggles');
  const [hgTroop, setHgTroop] = useState('infantry');
  const [hgTrack, setHgTrack] = useState<HeroGearTrack>('enhancement');
  const [hgCurrent, setHgCurrent] = useState(0);
  const [hgTarget, setHgTarget] = useState(80);
  const [petId, setPetId] = useState(P2_PETS[0]?.id ?? '');
  const [petCurrent, setPetCurrent] = useState(0);
  const [petTarget, setPetTarget] = useState(10);
  const [exId, setExId] = useState(P2_EXPERTS[0]?.id ?? '');
  const [exCurrent, setExCurrent] = useState(0);
  const [exTarget, setExTarget] = useState(10);
  const [hsHeroId, setHsHeroId] = useState('jeronimo');
  const [hsCurrent, setHsCurrent] = useState(0);
  const [hsTarget, setHsTarget] = useState(30);

  const payload = useMemo<CalcPayload>(() => ({ version: PAYLOAD_VERSION, plan, settings, inventory, speedMode, simplePercents, detailed, speedups }), [plan, settings, inventory, speedMode, simplePercents, detailed, speedups]);

  useEffect(() => {
    try { localStorage.setItem(CURRENT_KEY, JSON.stringify(payload)); } catch { /* ignore */ }
  }, [payload]);

  useEffect(() => {
    try { localStorage.setItem(SAVED_KEY, JSON.stringify(savedPlans)); } catch { /* ignore */ }
  }, [savedPlans]);

  const speeds: SpeedSettings = useMemo(() => {
    const percent = {} as Record<SpeedCategory, number>;
    const speedupSeconds = {} as Record<SpeedCategory, number>;
    for (const cat of CATS) {
      percent[cat] = speedMode === 'simple'
        ? parsePercent(simplePercents[cat] ?? '')
        : detailed[cat].reduce((acc, e) => acc + parsePercent(e.pct), 0);
      const s = speedups[cat];
      speedupSeconds[cat] = ((parseNonNegativeInt(s.d) * 24 + parseNonNegativeInt(s.h)) * 60 + parseNonNegativeInt(s.m)) * 60;
    }
    return { percent, speedupSeconds };
  }, [speedMode, simplePercents, detailed, speedups]);

  const inventoryParsed: ResourceMap = useMemo(() => {
    const out: ResourceMap = {};
    for (const [k, v] of Object.entries(inventory)) { const n = parseNonNegativeInt(v); if (n > 0) out[k] = n; }
    return out;
  }, [inventory]);

  const result = useMemo(() => calculatePlan(plan, settings, speeds, inventoryParsed), [plan, settings, speeds, inventoryParsed]);

  const crystalResult = useMemo(() => {
    if (!furnaceB) return null;
    return calculatePlan(
      [{ kind: 'building', buildingId: 'furnace', current: fcCurrent, target: fcTarget }],
      { autoBuildings: false, autoResearch: false, assumedCurrent: 'first' },
      speeds, inventoryParsed,
    );
  }, [furnaceB, fcCurrent, fcTarget, speeds, inventoryParsed]);

  const selectedBuilding = BUILDING_BY_ID.get(bId) ?? CALC_BUILDINGS[0];
  const filteredResearch = useMemo(() => {
    const q = rSearch.trim().toLocaleLowerCase('ar');
    return CALC_RESEARCH.filter((r) => {
      const inTree = tree === 'all' ? true : tree === 'warAcademy' ? r.queue === 'warAcademy' : r.category === tree;
      if (!inTree) return false;
      if (!q) return true;
      return r.name.toLocaleLowerCase('ar').includes(q) || (r.arName ?? '').toLocaleLowerCase('ar').includes(q);
    });
  }, [tree, rSearch]);
  const selectedResearch = RESEARCH_BY_ID.get(rId) ?? filteredResearch[0] ?? CALC_RESEARCH[0];
  const selectedTroop = TROOP_BY_ID.get(tId) ?? CALC_TROOPS[0];
  const selectedTierObj = selectedTroop?.tiers.find((x) => x.tier === tTier);
  const promoteNoData = tMode === 'promote' && selectedTierObj != null && !selectedTierObj.promotionCost;
  const selectedPet = PET_BY_ID.get(petId) ?? P2_PETS[0];
  const selectedExpert = EXPERT_BY_ID.get(exId) ?? P2_EXPERTS[0];
  const selectedHsHero = P2_HERO_BY_ID.get(hsHeroId) ?? P2_HEROES[0];
  const hgTrackMax = hgTrack === 'mastery' ? P2_HG_MASTERY.length : 100;
  const hgPiece = HERO_GEAR_PIECE_BY_KEY.get(`${hgSlot}:${hgTroop}`);
  const hgPieceAtTarget = hgTrack === 'enhancement' && hgPiece ? hgPiece.levels[Math.min(Math.max(hgTarget, 1), hgPiece.levels.length) - 1] : null;
  const heroesWithData = HERO_INDEX.filter((h) => P2_HERO_BY_ID.has(h.id));
  const selectedHsEnc = HERO_INDEX_BY_ID.get(hsHeroId);

  const addBuildingItem = (buildingId: string, current: number, target: number) => {
    setPlan((prev) => [...prev.filter((i) => !(i.kind === 'building' && i.buildingId === buildingId)),
      { kind: 'building', buildingId, current, target }]);
  };
  const addResearchItem = (researchId: string, current: number, target: number) => {
    setPlan((prev) => [...prev.filter((i) => !(i.kind === 'research' && i.researchId === researchId)),
      { kind: 'research', researchId, current, target }]);
  };

  const applyUniform = () => {
    const cur = parseNonNegativeInt(bulkCurrent);
    const tgt = parseNonNegativeInt(bulkTarget);
    const targets = CALC_RESEARCH.filter((r) => (tree === 'all' ? true : tree === 'warAcademy' ? r.queue === 'warAcademy' : r.category === tree));
    setPlan((prev) => {
      const kept = prev.filter((i) => i.kind !== 'research' || !targets.some((t) => t.id === (i as { researchId: string }).researchId));
      const added: PlanItem[] = targets.map((r) => ({
        kind: 'research', researchId: r.id,
        current: Math.min(cur, r.levels.length), target: Math.min(tgt, r.levels.length),
      }));
      return [...kept, ...added];
    });
  };

  const planKey = (item: PlanItem): string => {
    if (item.kind === 'building') return `b:${item.buildingId}`;
    if (item.kind === 'research') return `r:${item.researchId}`;
    if (item.kind === 'troop') return `t:${item.troopId}:${item.mode}:${item.tier}:${item.sourceTier ?? ''}:${item.count}`;
    if (item.kind === 'chiefGear') return `cg:${item.slotId}`;
    if (item.kind === 'charm') return `ch:${item.charmId}`;
    if (item.kind === 'heroGear') return `hg:${item.heroId}:${item.slotId}:${item.troopType}:${item.track}`;
    if (item.kind === 'pet') return `pet:${item.petId}`;
    if (item.kind === 'expert') return `exp:${item.expertId}`;
    return `hs:${item.heroId}`;
  };

  const addP2Item = (item: P2Item) => {
    const k = planKey(item);
    setPlan((prev) => [...prev.filter((i) => planKey(i) !== k), item]);
  };

  const resolvedByKey = useMemo(() => {
    const m = new Map<string, PlanResult['items'][number]>();
    for (const i of result.items) m.set(planKey(i as PlanItem), i);
    return m;
  }, [result]);

  const planLabel = (item: PlanItem): string => {
    if (item.kind === 'building') {
      const b = BUILDING_BY_ID.get(item.buildingId);
      if (!b) return item.buildingId;
      const from = item.current < 0 ? 'Lv 0' : b.levels[Math.min(item.current, b.levels.length - 1)]?.label;
      const to = b.levels[Math.min(Math.max(item.target, 0), b.levels.length - 1)]?.label;
      return `${bName(b, ar)}: ${from} ← ${to}`;
    }
    if (item.kind === 'research') {
      const r = RESEARCH_BY_ID.get(item.researchId);
      return r ? `${rName(r, ar)}: ${item.current} ← ${item.target}` : item.researchId;
    }
    if (item.kind === 'chiefGear') {
      const from = item.current <= 0 ? 'Lv 0' : P2_CHIEF_GEAR_STEPS[Math.min(item.current, P2_CHIEF_GEAR_STEPS.length) - 1]?.name;
      const to = P2_CHIEF_GEAR_STEPS[Math.min(Math.max(item.target, 1), P2_CHIEF_GEAR_STEPS.length) - 1]?.name;
      return `${cgSlotName(item.slotId, ar)}: ${from} ← ${to}`;
    }
    if (item.kind === 'charm') {
      const from = item.current <= 0 ? 'Lv 0' : P2_CHARM_STEPS[Math.min(item.current, P2_CHARM_STEPS.length) - 1]?.name;
      const to = P2_CHARM_STEPS[Math.min(Math.max(item.target, 1), P2_CHARM_STEPS.length) - 1]?.name;
      return `${charmSlotName(item.charmId, ar)}: ${from} ← ${to}`;
    }
    if (item.kind === 'heroGear') {
      return `${encHeroName(item.heroId, ar)} · ${hgSlotName(item.slotId, ar)} · ${troopTypeName(item.troopType, ar)} · ${c.tracks[item.track]}: ${item.current} ← ${item.target}`;
    }
    if (item.kind === 'pet') return `${petDisplayName(item.petId, ar)}: ${item.current} ← ${item.target}`;
    if (item.kind === 'expert') return `${expertDisplayName(item.expertId, ar)}: ${item.current} ← ${item.target}`;
    if (item.kind === 'heroStar') {
      const hero = P2_HERO_BY_ID.get(item.heroId);
      const stepLabel = (idx: number) => idx <= 0 || !hero ? '★0' : `★${hero.steps[Math.min(idx, hero.steps.length) - 1]?.star}.${hero.steps[Math.min(idx, hero.steps.length) - 1]?.tier}`;
      return `${encHeroName(item.heroId, ar)}: ${stepLabel(item.current)} ← ${stepLabel(item.target)}`;
    }
    const t = TROOP_BY_ID.get(item.troopId);
    const base = t ? tName(t, ar) : item.troopId;
    return item.mode === 'train'
      ? `${base} T${item.tier} ×${item.count}`
      : `${base} T${item.sourceTier ?? '?'}→T${item.tier} ×${item.count}`;
  };

  const autoItems = result.items.filter((i) => (i as { autoAdded?: boolean }).autoAdded || (i as { raisedByPrereq?: boolean }).raisedByPrereq);
  const coreOrder = [...CORE_RESOURCES];
  const orderedRows = [...result.resourceRows].sort((a, b) => {
    const ia = coreOrder.indexOf(a.itemId as (typeof CORE_RESOURCES)[number]);
    const ib = coreOrder.indexOf(b.itemId as (typeof CORE_RESOURCES)[number]);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  });
  const grantedPercent = Math.round((orderedRows.filter((r) => r.sufficient).length / Math.max(1, orderedRows.length)) * 100);

  const sharePlan = async () => {
    const url = `${window.location.origin}${window.location.pathname}#plan=${encodePayload(payload)}`;
    try { await navigator.clipboard.writeText(url); } catch { /* fallback below */ }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2500);
    try { window.history.replaceState(null, '', `#plan=${encodePayload(payload)}`); } catch { /* ignore */ }
  };

  const saveCurrentPlan = () => {
    const name = planName.trim() || (ar ? 'خطة بدون اسم' : 'Untitled plan');
    setSavedPlans((prev) => [{ name, savedAt: new Date().toISOString(), payload }, ...prev].slice(0, 30));
    setPlanName('');
  };

  const loadPayload = (p: CalcPayload) => {
    setPlan(p.plan); setSettings(p.settings); setInventory(p.inventory);
    setSpeedMode(p.speedMode); setSimplePercents(p.simplePercents);
    setDetailed(p.detailed); setSpeedups(p.speedups);
  };

  const completedOptions = (max: number, labelOf: (v: number) => string) => (
    <>{Array.from({ length: max + 1 }, (_, i) => <option key={i} value={i}>{labelOf(i)}</option>)}</>
  );
  const chiefStepOptions = () => {
    const groups: Array<{ tier: string; idxs: number[] }> = [];
    P2_CHIEF_GEAR_STEPS.forEach((s, i) => {
      let g = groups.find((x) => x.tier === s.tier);
      if (!g) { g = { tier: s.tier, idxs: [] }; groups.push(g); }
      g.idxs.push(i);
    });
    return (
      <>
        <option value={0}>Lv 0</option>
        {groups.map((g) => (
          <optgroup key={g.tier} label={g.tier}>
            {g.idxs.map((i) => <option key={i} value={i + 1}>{P2_CHIEF_GEAR_STEPS[i].name}</option>)}
          </optgroup>
        ))}
      </>
    );
  };
  const charmStepLabel = (v: number) => (v <= 0 ? 'Lv 0' : P2_CHARM_STEPS[Math.min(v, P2_CHARM_STEPS.length) - 1]?.name ?? `Lv ${v}`);
  const hgStepLabel = (v: number) => {
    if (v <= 0) return 'Lv 0';
    if (hgTrack === 'mastery') { const e = P2_HG_MASTERY[Math.min(v, P2_HG_MASTERY.length) - 1]; return e ? `Lv ${e.level} · Stage ${e.stage}` : `Lv ${v}`; }
    return `Lv ${v}`;
  };
  const hsStepLabel = (v: number) => {
    if (v <= 0 || !selectedHsHero) return '★0';
    const s = selectedHsHero.steps[Math.min(v, selectedHsHero.steps.length) - 1];
    return s ? `★${s.star}.${s.tier}` : '★0';
  };

  const levelOptions = (b: CalcBuilding, withNotBuilt: boolean) => (
    <>
      {withNotBuilt && <option value={-1}>{c.notBuilt}</option>}
      <optgroup label={ar ? 'المستويات العادية' : 'Standard levels'}>
        {b.levels.map((l, i) => l.tier === 'standard' ? <option key={l.label + i} value={i}>{l.label}</option> : null)}
      </optgroup>
      <optgroup label={ar ? 'مراحل الكريستال FC' : 'Fire Crystal (FC) stages'}>
        {b.levels.map((l, i) => l.tier !== 'standard' ? <option key={l.label + i} value={i}>{l.label}</option> : null)}
      </optgroup>
    </>
  );

  const researchPrereqPreview = useMemo(() => {
    if (!selectedResearch) return [] as string[];
    const entry = selectedResearch.levels[Math.min(Math.max(rTarget, 1), selectedResearch.levels.length) - 1];
    if (!entry) return [];
    return entry.prereqs.map((p) => {
      if (p.type === 'building') { const b = BUILDING_BY_ID.get(p.id); return `${ar ? 'مبنى' : 'Building'}: ${b ? bName(b, ar) : p.id} ← ${p.level}`; }
      const r = RESEARCH_BY_ID.get(p.id); return `${ar ? 'بحث' : 'Research'}: ${r ? rName(r, ar) : p.id} ← ${p.level}`;
    });
  }, [selectedResearch, rTarget, ar]);

  const stepRefs = result.steps;
  const groupedSteps = useMemo(() => {
    const groups: Array<{ key: string; title: string; steps: PlanResult['steps'] }> = [];
    const idx = new Map<string, number>();
    for (const s of stepRefs) {
      let title = s.refId;
      if (s.kind === 'building') { const b = BUILDING_BY_ID.get(s.refId); title = b ? bName(b, ar) : s.refId; }
      else if (s.kind === 'research') { const r = RESEARCH_BY_ID.get(s.refId); title = r ? rName(r, ar) : s.refId; }
      else if (s.kind === 'troop') { const t = TROOP_BY_ID.get(s.refId); title = t ? tName(t, ar) : s.refId; }
      else { const it = result.items.find((i) => planKey(i as PlanItem) === s.itemKey); title = it ? planLabel(it as PlanItem) : s.refId; }
      const gk = `${s.itemKey}`;
      let gi = idx.get(gk);
      if (gi == null) { gi = groups.length; idx.set(gk, gi); groups.push({ key: gk, title, steps: [] }); }
      groups[gi].steps.push(s);
    }
    return groups;
  }, [stepRefs, ar]);

  const num = (n: number) => formatCalcNumber(n, lang);
  const dur = (n: number) => formatDuration(n, lang);
  const Crumb = ar ? ChevronLeft : ChevronRight;

  // Real Furnace target extracted from the active plan (no invented level).
  const furnacePlanItem = plan.find((i): i is Extract<PlanItem, { kind: 'building' }> => i.kind === 'building' && i.buildingId === 'furnace');
  const furnaceTargetLabel = furnacePlanItem && furnaceB
    ? (furnaceB.levels[Math.min(Math.max(furnacePlanItem.target, 0), furnaceB.levels.length - 1)]?.label ?? '—')
    : '—';
  const furnaceCurrentLabel = furnacePlanItem && furnaceB
    ? (furnacePlanItem.current < 0 ? 'Lv 0' : (furnaceB.levels[Math.min(furnacePlanItem.current, furnaceB.levels.length - 1)]?.label ?? '—'))
    : '';

  return (
    <Layout>
      {/* Breadcrumb */}
      <nav className="mb-4 flex items-center gap-1.5 text-xs text-[#7A8FA9]" aria-label={ar ? 'مسار التصفح' : 'Breadcrumb'}>
        <Link to="/" className="hover:text-[#F2F6FB] transition-colors">{ar ? 'الرئيسية' : 'Home'}</Link>
        <Crumb className="w-3.5 h-3.5 text-[#5D718C]" />
        <span className="text-[#EED9A3] font-semibold">{c.title}</span>
      </nav>

      {/* Command Header */}
      <ArcticCard variant="gold" hudCorners className="relative overflow-hidden px-6 py-7 md:px-8 md:py-9 mb-6">
        <div
          className="absolute -top-24 -end-20 w-80 h-80 rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(214,174,99,0.14) 0%, transparent 68%)' }}
          aria-hidden
        />
        <div className="relative space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <ActionBadge tone="gold">
              <Calculator className="w-3 h-3" />
              {c.kicker}
            </ActionBadge>
            <ActionBadge tone="emerald">
              <span dir="ltr">{CALC_SOURCE_META.dataset}@{CALC_SOURCE_META.version}</span>
            </ActionBadge>
            <ActionBadge tone="slate">{ar ? 'رخصة MIT' : 'MIT license'}</ActionBadge>
            <ActionBadge tone="amber">{ar ? 'مصدر واحد — يحتاج مراجعة' : 'Single source — needs review'}</ActionBadge>
          </div>
          <h1 className="font-heading font-extrabold text-3xl md:text-4xl lg:text-[42px] text-white tracking-tight">
            {c.title}
          </h1>
          <p className="max-w-3xl text-xs md:text-sm leading-6 text-[#B6C5D8]">{c.intro}</p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-[#7A8FA9]">
            <span>{c.stepsGuide}</span>
            <span>{ar ? 'آخر تحقق:' : 'Last checked:'} <span dir="ltr">{CALC_SOURCE_META.lastChecked}</span></span>
          </div>
        </div>
      </ArcticCard>

      {/* Real Furnace & Active Plan Telemetry Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-6">
        <StatTile
          icon={Flame}
          label={ar ? 'هدف المحرقة في الخطة' : 'Furnace Target'}
          value={furnaceTargetLabel}
          sublabel={furnaceCurrentLabel ? (ar ? `من ${furnaceCurrentLabel}` : `From ${furnaceCurrentLabel}`) : (ar ? 'أضف المحرقة لعرضها' : 'Add Furnace to plan')}
          accent="gold"
        />
        <StatTile
          icon={Layers}
          label={ar ? 'عناصر الخطة' : 'Plan Items'}
          value={plan.length}
          sublabel={autoItems.length > 0 ? (ar ? `+${autoItems.length} تلقائي` : `+${autoItems.length} auto-added`) : (ar ? 'خطة التطوير الحالية' : 'Active queue')}
          accent="cyan"
        />
        <StatTile
          icon={Zap}
          label={c.powerGain}
          value={num(result.power)}
          sublabel={ar ? 'مجموع الخطوات' : 'Total step delta'}
          accent="amber"
        />
        <StatTile
          icon={Clock}
          label={c.finalTime}
          value={dur(result.totalAfterSpeedupSeconds)}
          sublabel={ar ? `كفاية الموارد: ${grantedPercent}%` : `Covered: ${grantedPercent}%`}
          accent="emerald"
        />
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1.5 mb-6 rounded-2xl bg-[#070C16]/90 border border-white/[0.07] p-1.5" role="tablist" aria-label={c.title}>
        {(['buildings', 'research', 'troops', 'crystal', 'chiefGear', 'charms', 'heroGear', 'pets', 'experts', 'heroes'] as Tab[]).map((tabKey) => {
          const Icon = TAB_ICONS[tabKey];
          const active = tab === tabKey;
          return (
            <button
              key={tabKey}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(tabKey)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                active
                  ? 'bg-gradient-to-l from-[#B8934A] to-[#D6AE63] text-[#080E18] shadow-[0_6px_18px_-8px_rgba(214,174,99,0.55)]'
                  : 'text-[#93A5BD] hover:text-white hover:bg-white/[0.04]'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{c.tabs[tabKey]}</span>
            </button>
          );
        })}
      </div>

      {/* Buildings tab */}
      {tab === 'buildings' && (
        <section className={`${cardCls} mb-6`}>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h2 className="font-heading font-bold text-lg text-white">{c.addBuilding}</h2>
            <div className="flex flex-wrap gap-2">
              <button type="button" className={ghostBtnCls} onClick={() => setPlan(examplePlan())}>{c.loadExample}</button>
              <button type="button" className={ghostBtnCls} onClick={() => setPlan([])}>{c.clearPlan}</button>
            </div>
          </div>
          <p className="text-[11px] text-[#68788c] mb-4">{c.exampleNote}</p>
          <div className="grid md:grid-cols-4 gap-3 items-end">
            <Field label={ar ? 'المبنى' : 'Building'}>
              <select className={inputCls} value={bId} onChange={(e) => { setBId(e.target.value); setBCurrent(-1); setBTarget(1); }} aria-label={ar ? 'اختيار المبنى' : 'Choose building'}>
                {CALC_BUILDINGS.map((b) => (
                  <option key={b.id} value={b.id}>{bName(b, ar)}{b.arName ? ` — ${b.name}` : ''} · {b.maxLevelLabel ?? ''}</option>
                ))}
              </select>
            </Field>
            <Field label={c.current}>
              <select className={inputCls} value={bCurrent} onChange={(e) => setBCurrent(Number(e.target.value))} aria-label={c.current}>{levelOptions(selectedBuilding, true)}</select>
            </Field>
            <Field label={c.target}>
              <select className={inputCls} value={bTarget} onChange={(e) => setBTarget(Number(e.target.value))} aria-label={c.target}>{levelOptions(selectedBuilding, false)}</select>
            </Field>
            <button type="button" className={goldBtnCls} onClick={() => addBuildingItem(bId, bCurrent, bTarget)}>{c.add}</button>
          </div>
          <div className="mt-4 flex items-center gap-3">
            <GameImage src={BUILDING_IMAGES[selectedBuilding.id]} alt={selectedBuilding.name} className="w-16 h-16 object-contain rounded-xl bg-white/5 p-1" />
            <p className="text-xs text-[#929EAD] leading-5">
              {selectedBuilding.category ? (ar ? (CAT_AR[selectedBuilding.category] ?? selectedBuilding.category) : selectedBuilding.category) : ''} · {ar ? 'أقصى مستوى' : 'Max'}: {selectedBuilding.maxLevelLabel ?? '—'} · {selectedBuilding.levels.length} {ar ? 'خطوة' : 'steps'}
            </p>
          </div>
        </section>
      )}

      {/* Research tab */}
      {tab === 'research' && (
        <section className={`${cardCls} mb-6`}>
          <h2 className="font-heading font-bold text-lg text-white mb-4">{ar ? 'إضافة بحث إلى الخطة' : 'Add research to plan'}</h2>
          <div className="flex flex-wrap gap-2 mb-4">
            {(['all', 'Growth', 'Economy', 'Battle', 'warAcademy'] as TreeFilter[]).map((t) => (
              <button key={t} type="button" aria-pressed={tree === t} onClick={() => setTree(t)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors ${tree === t ? 'bg-[#7FB0BE] text-[#08111a]' : 'border border-white/10 text-[#B9C4D1] hover:text-white'}`}>
                {t === 'all' ? c.allTrees : c.trees[t]}
              </button>
            ))}
          </div>
          <input type="search" className={`${inputCls} mb-4`} value={rSearch} onChange={(e) => setRSearch(e.target.value)} placeholder={c.searchResearch} aria-label={c.searchResearch} />
          <div className="grid md:grid-cols-4 gap-3 items-end mb-5">
            <Field label={c.research}>
              <select className={inputCls} value={selectedResearch?.id ?? ''} onChange={(e) => { setRId(e.target.value); setRCurrent(0); setRTarget(1); }} aria-label={c.research}>
                {filteredResearch.slice(0, 290).map((r) => (
                  <option key={r.id} value={r.id}>{rName(r, ar)} ({r.levels.length} {ar ? 'مستويات' : 'levels'})</option>
                ))}
              </select>
            </Field>
            <Field label={c.current}>
              <select className={inputCls} value={rCurrent} onChange={(e) => setRCurrent(Number(e.target.value))} aria-label={c.current}>
                {Array.from({ length: (selectedResearch?.levels.length ?? 0) + 1 }, (_, i) => <option key={i} value={i}>{i}</option>)}
              </select>
            </Field>
            <Field label={c.target}>
              <select className={inputCls} value={rTarget} onChange={(e) => setRTarget(Number(e.target.value))} aria-label={c.target}>
                {Array.from({ length: (selectedResearch?.levels.length ?? 0) + 1 }, (_, i) => <option key={i} value={i}>{i}</option>)}
              </select>
            </Field>
            <button type="button" className={goldBtnCls} onClick={() => selectedResearch && addResearchItem(selectedResearch.id, rCurrent, rTarget)}>{c.add}</button>
          </div>
          {researchPrereqPreview.length > 0 && (
            <p className="text-xs text-[#929EAD] leading-6 mb-5">
              {ar ? 'متطلبات المستوى المستهدف: ' : 'Target level prerequisites: '}{researchPrereqPreview.join(' · ')}
            </p>
          )}
          <div className="border-t border-white/5 pt-4 grid md:grid-cols-[1fr_1fr_auto] gap-3 items-end">
            <Field label={c.uniformCurrent}>
              <input className={inputCls} value={bulkCurrent} onChange={(e) => setBulkCurrent(e.target.value)} inputMode="numeric" dir="ltr" aria-label={c.uniformCurrent} />
            </Field>
            <Field label={c.uniformTarget}>
              <input className={inputCls} value={bulkTarget} onChange={(e) => setBulkTarget(e.target.value)} inputMode="numeric" dir="ltr" aria-label={c.uniformTarget} />
            </Field>
            <button type="button" className={ghostBtnCls} onClick={applyUniform}>{c.applyUniform}</button>
          </div>
          <p className="text-[11px] text-[#68788c] mt-2">{filteredResearch.length} {ar ? 'بحث في النطاق الحالي' : 'research items in current filter'}</p>
        </section>
      )}

      {/* Troops tab */}
      {tab === 'troops' && (
        <section className={`${cardCls} mb-6`}>
          <h2 className="font-heading font-bold text-lg text-white mb-1">{ar ? 'إضافة جنود إلى الخطة' : 'Add troops to plan'}</h2>
          <p className="text-xs text-[#929EAD] leading-6 mb-4">{c.promoteHint}</p>
          <div className="grid md:grid-cols-5 gap-3 items-end">
            <Field label={c.troopType}>
              <select className={inputCls} value={tId} onChange={(e) => setTId(e.target.value)} aria-label={c.troopType}>
                {CALC_TROOPS.map((t) => <option key={t.id} value={t.id}>{tName(t, ar)}</option>)}
              </select>
            </Field>
            <Field label={c.mode}>
              <select className={inputCls} value={tMode} onChange={(e) => setTMode(e.target.value as 'train' | 'promote')} aria-label={c.mode}>
                <option value="train">{c.train}</option>
                <option value="promote">{c.promote}</option>
              </select>
            </Field>
            <Field label={c.tier}>
              <select className={inputCls} value={tTier} onChange={(e) => setTTier(Number(e.target.value))} aria-label={c.tier}>
                {selectedTroop.tiers.map((x) => <option key={x.tier} value={x.tier}>T{x.tier}</option>)}
              </select>
            </Field>
            {tMode === 'promote' ? (
              <Field label={c.sourceTier}>
                <select className={inputCls} value={tSource} onChange={(e) => setTSource(Number(e.target.value))} aria-label={c.sourceTier}>
                  {selectedTroop.tiers.filter((x) => x.tier < tTier).map((x) => <option key={x.tier} value={x.tier}>T{x.tier}</option>)}
                </select>
              </Field>
            ) : (
              <Field label={ar ? 'القوة لكل جندي' : 'Power per troop'}>
                <p className="px-3 py-2.5 text-sm text-[#B9C4D1]" dir="ltr">{selectedTierObj?.power ?? '—'} · {selectedTierObj ? dur(selectedTierObj.timeSeconds) : '—'}</p>
              </Field>
            )}
            <Field label={c.count}>
              <input className={inputCls} value={tCount} onChange={(e) => setTCount(e.target.value)} inputMode="numeric" dir="ltr" aria-label={c.count} />
            </Field>
          </div>
          {promoteNoData && <p className="mt-3 text-xs leading-6 text-amber-300">{c.promoteNoData}</p>}
          <button type="button" className={`${goldBtnCls} mt-4`} onClick={() => setPlan((prev) => [...prev, { kind: 'troop', troopId: tId, mode: tMode, tier: tTier, sourceTier: tMode === 'promote' ? tSource : undefined, count: parseNonNegativeInt(tCount) }])}>{c.add}</button>
        </section>
      )}

      {/* Crystal tab */}
      {tab === 'crystal' && furnaceB && (
        <section className={`${cardCls} mb-6`}>
          <h2 className="font-heading font-bold text-lg text-white mb-1">{c.crystalTitle}</h2>
          <p className="text-xs text-[#929EAD] leading-6 mb-4">{c.crystalIntro}</p>
          <div className="grid md:grid-cols-3 gap-3 items-end mb-5">
            <Field label={c.current}>
              <select className={inputCls} value={fcCurrent} onChange={(e) => setFcCurrent(Number(e.target.value))} aria-label={c.current}>
                {levelOptions(furnaceB, false)}
              </select>
            </Field>
            <Field label={c.target}>
              <select className={inputCls} value={fcTarget} onChange={(e) => setFcTarget(Number(e.target.value))} aria-label={c.target}>
                {levelOptions(furnaceB, false)}
              </select>
            </Field>
            <button type="button" className={goldBtnCls} onClick={() => addBuildingItem('furnace', fcCurrent, fcTarget)}>{c.add}</button>
          </div>
          {crystalResult && (
            <div className="overflow-x-auto rounded-xl border border-white/5">
              <table className="w-full text-sm min-w-[520px]">
                <thead><tr className="text-[#929EAD] text-xs border-b border-white/10 bg-white/[0.02]">
                  <th className="p-3 text-start">{c.fcStageHeaders.step}</th>
                  <th className="p-3 text-center">{c.fcStageHeaders.fc}</th>
                  <th className="p-3 text-center">{c.fcStageHeaders.rfc}</th>
                  <th className="p-3 text-center">{c.baseTime}</th>
                  <th className="p-3 text-center">{c.powerGain}</th>
                </tr></thead>
                <tbody>
                  {crystalResult.steps.map((s, i) => (
                    <tr key={i} className="border-b border-white/5 hover:bg-white/[0.02]">
                      <td className="p-3 text-white font-bold" dir="ltr">{s.label}</td>
                      <td className="p-3 text-center text-[#B9C4D1]">{num(s.cost['fire-crystal'] ?? 0)}</td>
                      <td className="p-3 text-center text-[#B9C4D1]">{num(s.cost['refined-fire-crystal'] ?? 0)}</td>
                      <td className="p-3 text-center text-[#B9C4D1]">{dur(s.baseSeconds ?? 0)}</td>
                      <td className="p-3 text-center text-[#B9C4D1]">{num(s.power)}</td>
                    </tr>
                  ))}
                  {crystalResult.steps.length > 0 && (
                    <tr className="bg-[#D6AE63]/5 font-bold">
                      <td className="p-3 text-white">{ar ? 'الإجمالي' : 'Total'}</td>
                      <td className="p-3 text-center text-[#EAD9A8]">{num(crystalResult.resources['fire-crystal'] ?? 0)}</td>
                      <td className="p-3 text-center text-[#EAD9A8]">{num(crystalResult.resources['refined-fire-crystal'] ?? 0)}</td>
                      <td className="p-3 text-center text-[#EAD9A8]">{dur(crystalResult.time.building.baseSeconds)}</td>
                      <td className="p-3 text-center text-[#EAD9A8]">{num(crystalResult.power)}</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Chief gear tab */}
      {tab === 'chiefGear' && (
        <section className={`${cardCls} mb-6`}>
          <h2 className="font-heading font-bold text-lg text-white mb-1">{c.tabs.chiefGear}</h2>
          <p className="text-xs text-[#929EAD] leading-6 mb-4">{c.chiefGearNote}</p>
          <div className="grid md:grid-cols-4 gap-3 items-end">
            <Field label={c.slot}>
              <select className={inputCls} value={cgSlot} onChange={(e) => setCgSlot(e.target.value)} aria-label={c.slot}>
                {P2_CHIEF_GEAR_SLOTS.map((s) => <option key={s.id} value={s.id}>{cgSlotName(s.id, ar)} · {s.troopType}</option>)}
              </select>
            </Field>
            <Field label={c.current}>
              <select className={inputCls} value={cgCurrent} onChange={(e) => setCgCurrent(Number(e.target.value))} aria-label={c.current}>{chiefStepOptions()}</select>
            </Field>
            <Field label={c.target}>
              <select className={inputCls} value={cgTarget} onChange={(e) => setCgTarget(Number(e.target.value))} aria-label={c.target}>{chiefStepOptions()}</select>
            </Field>
            <button type="button" className={goldBtnCls} onClick={() => addP2Item({ kind: 'chiefGear', slotId: cgSlot, current: cgCurrent, target: cgTarget })}>{c.add}</button>
          </div>
          <p className="text-[11px] text-[#68788c] mt-3">{c.phase2Note}</p>
        </section>
      )}

      {/* Charms tab */}
      {tab === 'charms' && (
        <section className={`${cardCls} mb-6`}>
          <h2 className="font-heading font-bold text-lg text-white mb-1">{c.tabs.charms}</h2>
          <p className="text-xs text-[#929EAD] leading-6 mb-4">{c.charmNote}</p>
          <div className="grid md:grid-cols-4 gap-3 items-end">
            <Field label={c.slot}>
              <select className={inputCls} value={charmId} onChange={(e) => setCharmId(e.target.value)} aria-label={c.slot}>
                {P2_CHARM_SLOTS.map((s) => <option key={s.id} value={s.id}>{charmSlotName(s.id, ar)}</option>)}
              </select>
            </Field>
            <Field label={c.current}>
              <select className={inputCls} value={chCurrent} onChange={(e) => setChCurrent(Number(e.target.value))} aria-label={c.current}>{completedOptions(P2_CHARM_STEPS.length, charmStepLabel)}</select>
            </Field>
            <Field label={c.target}>
              <select className={inputCls} value={chTarget} onChange={(e) => setChTarget(Number(e.target.value))} aria-label={c.target}>{completedOptions(P2_CHARM_STEPS.length, charmStepLabel)}</select>
            </Field>
            <button type="button" className={goldBtnCls} onClick={() => addP2Item({ kind: 'charm', charmId, current: chCurrent, target: chTarget })}>{c.add}</button>
          </div>
          <p className="text-[11px] text-[#68788c] mt-3">{c.phase2Note}</p>
        </section>
      )}

      {/* Hero gear tab */}
      {tab === 'heroGear' && (
        <section className={`${cardCls} mb-6`}>
          <h2 className="font-heading font-bold text-lg text-white mb-1">{c.tabs.heroGear}</h2>
          <p className="text-xs text-[#929EAD] leading-6 mb-4">{c.hgNote}</p>
          <div className="grid md:grid-cols-3 gap-3 items-end">
            <Field label={c.hero}>
              <select className={inputCls} value={hgHeroId} onChange={(e) => setHgHeroId(e.target.value)} aria-label={c.hero}>
                {HERO_INDEX.map((h) => <option key={h.id} value={h.id}>{encHeroName(h.id, ar)}</option>)}
              </select>
            </Field>
            <Field label={c.slot}>
              <select className={inputCls} value={hgSlot} onChange={(e) => setHgSlot(e.target.value)} aria-label={c.slot}>
                {P2_HERO_GEAR_SLOTS.map((s) => <option key={s.id} value={s.id}>{hgSlotName(s.id, ar)}</option>)}
              </select>
            </Field>
            <Field label={c.troopType}>
              <select className={inputCls} value={hgTroop} onChange={(e) => setHgTroop(e.target.value)} aria-label={c.troopType}>
                {['infantry', 'lancer', 'marksman'].map((t) => <option key={t} value={t}>{troopTypeName(t, ar)}</option>)}
              </select>
            </Field>
            <Field label={c.track}>
              <select className={inputCls} value={hgTrack} onChange={(e) => { const t = e.target.value as HeroGearTrack; setHgTrack(t); const mx = t === 'mastery' ? P2_HG_MASTERY.length : 100; setHgTarget((v) => Math.min(v, mx)); setHgCurrent(0); }} aria-label={c.track}>
                {(['enhancement', 'empowerment', 'mastery'] as HeroGearTrack[]).map((t) => <option key={t} value={t}>{c.tracks[t]}</option>)}
              </select>
            </Field>
            <Field label={c.current}>
              <select className={inputCls} value={hgCurrent} onChange={(e) => setHgCurrent(Number(e.target.value))} aria-label={c.current}>{completedOptions(hgTrackMax, hgStepLabel)}</select>
            </Field>
            <Field label={c.target}>
              <select className={inputCls} value={hgTarget} onChange={(e) => setHgTarget(Number(e.target.value))} aria-label={c.target}>{completedOptions(hgTrackMax, hgStepLabel)}</select>
            </Field>
          </div>
          <button type="button" className={`${goldBtnCls} mt-4`} onClick={() => addP2Item({ kind: 'heroGear', heroId: hgHeroId, slotId: hgSlot, troopType: hgTroop, track: hgTrack, current: hgCurrent, target: Math.min(hgTarget, hgTrackMax) })}>{c.add}</button>
          {hgPieceAtTarget && hgPiece && (
            <p className="mt-3 text-xs leading-6 text-[#B9C4D1]">
              {c.hgStatsAtTarget} <span dir="ltr">{hgPiece.combatStat}: {num(hgPieceAtTarget.combat)} · {ar ? 'الصحة' : 'Health'}: {num(hgPieceAtTarget.health)} · {hgPiece.percentStat}: {hgPieceAtTarget.percent}%</span>
            </p>
          )}
          <p className="text-[11px] text-[#68788c] mt-2">{c.phase2Note}</p>
        </section>
      )}

      {/* Pets tab */}
      {tab === 'pets' && selectedPet && (
        <section className={`${cardCls} mb-6`}>
          <h2 className="font-heading font-bold text-lg text-white mb-1">{c.tabs.pets}</h2>
          <p className="text-xs text-[#929EAD] leading-6 mb-4">{c.petNote}</p>
          <div className="grid md:grid-cols-4 gap-3 items-end">
            <Field label={c.pet}>
              <select className={inputCls} value={petId} onChange={(e) => { setPetId(e.target.value); setPetCurrent(0); const p = PET_BY_ID.get(e.target.value); setPetTarget(Math.min(10, p?.maxLevel ?? 10)); }} aria-label={c.pet}>
                {P2_PETS.map((p) => <option key={p.id} value={p.id}>{petDisplayName(p.id, ar)}{p.rarity ? ` · ${p.rarity}` : ''}</option>)}
              </select>
            </Field>
            <Field label={c.current}>
              <select className={inputCls} value={petCurrent} onChange={(e) => setPetCurrent(Number(e.target.value))} aria-label={c.current}>{completedOptions(selectedPet.maxLevel, (v) => `Lv ${v}`)}</select>
            </Field>
            <Field label={c.target}>
              <select className={inputCls} value={petTarget} onChange={(e) => setPetTarget(Number(e.target.value))} aria-label={c.target}>{completedOptions(selectedPet.maxLevel, (v) => `Lv ${v}`)}</select>
            </Field>
            <button type="button" className={goldBtnCls} onClick={() => addP2Item({ kind: 'pet', petId, current: petCurrent, target: Math.min(petTarget, selectedPet.maxLevel) })}>{c.add}</button>
          </div>
          {selectedPet.skillName && (
            <p className="mt-3 text-xs leading-6 text-[#B9C4D1]">
              {ar ? 'المهارة' : 'Skill'}: <span dir="ltr">{selectedPet.skillName}{selectedPet.skillValues.length ? ` (${selectedPet.skillValues.join(' / ')})` : ''}</span>
            </p>
          )}
          <p className="mt-1 text-xs leading-6 text-amber-300">{c.petSkillCost}</p>
          <p className="text-[11px] text-[#68788c] mt-2">{c.phase2Note}</p>
        </section>
      )}

      {/* Experts tab */}
      {tab === 'experts' && selectedExpert && (
        <section className={`${cardCls} mb-6`}>
          <h2 className="font-heading font-bold text-lg text-white mb-1">{c.tabs.experts}</h2>
          <p className="text-xs text-[#929EAD] leading-6 mb-4">{c.expertNote}</p>
          <div className="grid md:grid-cols-4 gap-3 items-end">
            <Field label={c.expert}>
              <select className={inputCls} value={exId} onChange={(e) => setExId(e.target.value)} aria-label={c.expert}>
                {P2_EXPERTS.map((x) => <option key={x.id} value={x.id}>{expertDisplayName(x.id, ar)}{x.generation ? ` · G${x.generation}` : ''}</option>)}
              </select>
            </Field>
            <Field label={c.current}>
              <select className={inputCls} value={exCurrent} onChange={(e) => setExCurrent(Number(e.target.value))} aria-label={c.current}>{completedOptions(selectedExpert.affinity.length, (v) => `Lv ${v}`)}</select>
            </Field>
            <Field label={c.target}>
              <select className={inputCls} value={exTarget} onChange={(e) => setExTarget(Number(e.target.value))} aria-label={c.target}>{completedOptions(selectedExpert.affinity.length, (v) => `Lv ${v}`)}</select>
            </Field>
            <button type="button" className={goldBtnCls} onClick={() => addP2Item({ kind: 'expert', expertId: exId, current: exCurrent, target: exTarget })}>{c.add}</button>
          </div>
          <p className="text-[11px] text-[#68788c] mt-3">{c.phase2Note}</p>
        </section>
      )}

      {/* Heroes tab */}
      {tab === 'heroes' && selectedHsHero && (
        <section className={`${cardCls} mb-6`}>
          <h2 className="font-heading font-bold text-lg text-white mb-1">{c.tabs.heroes}</h2>
          <p className="text-xs text-[#929EAD] leading-6 mb-4">{c.heroShardNote}</p>
          <div className="grid md:grid-cols-4 gap-3 items-end">
            <Field label={c.hero}>
              <select className={inputCls} value={hsHeroId} onChange={(e) => { setHsHeroId(e.target.value); setHsCurrent(0); setHsTarget(P2_HERO_BY_ID.get(e.target.value)?.steps.length ?? 30); }} aria-label={c.hero}>
                {heroesWithData.map((h) => <option key={h.id} value={h.id}>{encHeroName(h.id, ar)} — G{h.generation} · {h.rarity} · {h.troopClass}</option>)}
              </select>
            </Field>
            <Field label={c.current}>
              <select className={inputCls} value={hsCurrent} onChange={(e) => setHsCurrent(Number(e.target.value))} aria-label={c.current}>{completedOptions(selectedHsHero.steps.length, hsStepLabel)}</select>
            </Field>
            <Field label={c.target}>
              <select className={inputCls} value={hsTarget} onChange={(e) => setHsTarget(Number(e.target.value))} aria-label={c.target}>{completedOptions(selectedHsHero.steps.length, hsStepLabel)}</select>
            </Field>
            <button type="button" className={goldBtnCls} onClick={() => addP2Item({ kind: 'heroStar', heroId: hsHeroId, current: hsCurrent, target: Math.min(hsTarget, selectedHsHero.steps.length) })}>{c.add}</button>
          </div>
          {selectedHsEnc && (
            <p className="mt-3 text-xs leading-6 text-[#B9C4D1]">
              {encHeroName(hsHeroId, ar)} · G{selectedHsEnc.generation} · {selectedHsEnc.rarity} · {selectedHsEnc.troopClass}
              {selectedHsHero.weapon ? ` · ${ar ? 'سلاح حصري' : 'Exclusive weapon'}: ${selectedHsHero.weapon.name}` : ''}
            </p>
          )}
          {selectedHsHero.weapon ? (
            <div className="mt-4 border-t border-white/5 pt-4">
              <p className="text-sm font-bold text-white">{ar ? 'السلاح الحصري' : 'Exclusive weapon'}: <span dir="ltr">{selectedHsHero.weapon.name}</span></p>
              <p className="text-xs leading-6 text-[#B9C4D1] mt-1">
                {c.weaponPower}: <span dir="ltr">{selectedHsHero.weapon.powers.map((p, i) => `Lv${i + 1}: ${num(p)}`).join(' · ')}</span>
              </p>
              {selectedHsHero.weapon.skills.length > 0 && (
                <p className="text-xs leading-6 text-[#B9C4D1]">
                  {ar ? 'مهارات السلاح' : 'Weapon skills'}: <span dir="ltr">{selectedHsHero.weapon.skills.map((s) => `${s.name} (Lv ${s.unlockLevel ?? '—'})`).join(' · ')}</span>
                </p>
              )}
              <p className="text-xs leading-6 text-amber-300 mt-1">{c.weaponNoCost}</p>
            </div>
          ) : (
            <p className="mt-4 border-t border-white/5 pt-4 text-xs leading-6 text-[#929EAD]">{c.weaponNone}</p>
          )}
          <p className="text-[11px] text-[#68788c] mt-3">{c.phase2Note}</p>
        </section>
      )}

      {/* Plan list */}
      <section className={`${cardCls} mb-6`} aria-label={c.plan}>
        <h2 className="font-heading font-bold text-lg text-white mb-3">{c.plan} <span className="text-[#929EAD] text-sm">({plan.length})</span></h2>
        {plan.length === 0 ? (
          <p className="text-sm text-[#929EAD]">{c.emptyPlan}</p>
        ) : (
          <ul className="space-y-2">
            {plan.map((item, idx) => {
              const key = planKey(item);
              const res = resolvedByKey.get(key);
              const resFlags = res as { autoAdded?: boolean; raisedByPrereq?: boolean } | undefined;
              return (
                <li key={idx} className="flex items-center justify-between gap-3 bg-[#0D1420] border border-white/5 rounded-xl px-4 py-2.5">
                  <span className="text-sm text-white min-w-0 truncate">
                    {planLabel(item)}
                    {resFlags?.autoAdded && <span className="ms-2 px-1.5 py-0.5 rounded bg-[#7FB0BE]/15 text-[#7FB0BE] text-[10px] font-bold">{c.autoAdded}</span>}
                    {resFlags?.raisedByPrereq && <span className="ms-2 px-1.5 py-0.5 rounded bg-[#D6AE63]/15 text-[#EAD9A8] text-[10px] font-bold">{c.raised}</span>}
                  </span>
                  <button type="button" className="text-xs text-red-300 hover:text-red-200 hover:bg-red-500/10 shrink-0 py-1.5 px-2 rounded-md" onClick={() => setPlan((prev) => prev.filter((_, i) => i !== idx))} aria-label={`${c.remove}: ${planLabel(item)}`}>{c.remove}</button>
                </li>
              );
            })}
          </ul>
        )}
        {autoItems.length > 0 && (
          <p className="mt-3 text-[11px] leading-5 text-[#68788c]">
            {ar ? 'عناصر إضافية أُدرجت أو رُفعت تلقائيًا بسبب المتطلبات: ' : 'Extra items added/raised automatically for prerequisites: '}
            {autoItems.map((i) => planLabel(i)).join(' · ')}
          </p>
        )}
      </section>

      {/* Settings + Inventory + Speeds */}
      <div className="grid lg:grid-cols-3 gap-6 mb-6">
        <section className={cardCls} aria-label={c.settings}>
          <h2 className="font-heading font-bold text-lg text-white mb-4">{c.settings}</h2>
          <label className="flex items-start gap-2.5 mb-3 text-sm text-[#B9C4D1] cursor-pointer">
            <input type="checkbox" className="mt-1 w-4 h-4 accent-[#D6AE63]" checked={settings.autoBuildings} onChange={(e) => setSettings((s) => ({ ...s, autoBuildings: e.target.checked }))} />
            <span>{c.autoBuildings}</span>
          </label>
          <label className="flex items-start gap-2.5 mb-4 text-sm text-[#B9C4D1] cursor-pointer">
            <input type="checkbox" className="mt-1 w-4 h-4 accent-[#D6AE63]" checked={settings.autoResearch} onChange={(e) => setSettings((s) => ({ ...s, autoResearch: e.target.checked }))} />
            <span>{c.autoResearch}</span>
          </label>
          <Field label={c.assumed}>
            <select className={inputCls} value={settings.assumedCurrent} disabled={!settings.autoBuildings} onChange={(e) => setSettings((s) => ({ ...s, assumedCurrent: e.target.value as PlanSettings['assumedCurrent'] }))}>
              <option value="furnace">{c.assumedFurnace}</option>
              <option value="first">{c.assumedFirst}</option>
            </select>
          </Field>
          <p className="mt-3 text-[11px] leading-5 text-[#68788c]">{c.assumedNote}</p>
        </section>

        <section className={cardCls} aria-label={c.inventory}>
          <h2 className="font-heading font-bold text-lg text-white mb-1">{c.inventory}</h2>
          <p className="text-[11px] text-[#68788c] leading-5 mb-4">{c.inventoryNote}</p>
          <div className="grid grid-cols-2 gap-3">
            {[...CORE_RESOURCES, ...orderedRows.map((r) => r.itemId).filter((id) => !(CORE_RESOURCES as readonly string[]).includes(id))].map((id) => (
              <label key={id} className="block">
                <span className={`${labelCls} flex items-center gap-1.5`}>
                  <GameImage src={ITEM_IMAGES[id]} alt="" className="w-5 h-5 object-contain" />
                  {resName(id, ar)}
                </span>
                <input className={inputCls} value={inventory[id] ?? ''} onChange={(e) => setInventory((prev) => ({ ...prev, [id]: e.target.value }))} inputMode="numeric" dir="ltr" aria-label={resName(id, ar)} placeholder="0" />
              </label>
            ))}
          </div>
        </section>

        <section className={cardCls} aria-label={c.speeds}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-heading font-bold text-lg text-white">{c.speeds}</h2>
            <div className="flex rounded-lg overflow-hidden border border-white/10 text-xs font-bold">
              <button type="button" aria-pressed={speedMode === 'simple'} onClick={() => setSpeedMode('simple')} className={`px-3 py-2 ${speedMode === 'simple' ? 'bg-[#7FB0BE] text-black' : 'text-[#B9C4D1]'}`}>{c.simple}</button>
              <button type="button" aria-pressed={speedMode === 'detailed'} onClick={() => setSpeedMode('detailed')} className={`px-3 py-2 ${speedMode === 'detailed' ? 'bg-[#7FB0BE] text-black' : 'text-[#B9C4D1]'}`}>{c.detailed}</button>
            </div>
          </div>
          <div className="space-y-5">
            {CATS.map((cat) => (
              <div key={cat} className="border-t border-white/5 pt-3">
                <p className="text-sm font-bold text-white mb-2">
                  {c.catNames[cat]} <span className="text-[#D6AE63] text-xs">· {c.totalPercent}: {speeds.percent[cat]}%</span>
                </p>
                {speedMode === 'simple' ? (
                  <input className={inputCls} value={simplePercents[cat]} onChange={(e) => setSimplePercents((prev) => ({ ...prev, [cat]: e.target.value }))} inputMode="decimal" dir="ltr" placeholder="0%" aria-label={`${c.catNames[cat]} %`} />
                ) : (
                  <div className="space-y-2">
                    {detailed[cat].map((e) => (
                      <div key={e.id} className="flex gap-2">
                        <input className={`${inputCls} flex-1`} value={e.name} placeholder={c.bonusName} aria-label={c.bonusName}
                          onChange={(ev) => setDetailed((prev) => ({ ...prev, [cat]: prev[cat].map((x) => x.id === e.id ? { ...x, name: ev.target.value } : x) }))} />
                        <input className="w-24 px-3 py-2.5 bg-[#0D1420] border border-white/10 rounded-xl text-sm text-white focus:outline-none focus:border-[#D6AE63]/70" value={e.pct} inputMode="decimal" dir="ltr" placeholder={c.bonusPct} aria-label={c.bonusPct}
                          onChange={(ev) => setDetailed((prev) => ({ ...prev, [cat]: prev[cat].map((x) => x.id === e.id ? { ...x, pct: ev.target.value } : x) }))} />
                        <button type="button" className="text-red-300 text-xs px-1 shrink-0" aria-label={c.remove}
                          onClick={() => setDetailed((prev) => ({ ...prev, [cat]: prev[cat].filter((x) => x.id !== e.id) }))}>✕</button>
                      </div>
                    ))}
                    <button type="button" className="text-xs text-[#7FB0BE] hover:underline" onClick={() => setDetailed((prev) => ({ ...prev, [cat]: [...prev[cat], { id: Date.now() + Math.random(), name: '', pct: '' }] }))}>+ {c.addBonus}</button>
                  </div>
                )}
                <p className="text-[11px] font-bold text-[#929EAD] mt-3 mb-1.5">{c.speedupTitle} — {c.catNames[cat]}</p>
                <div className="grid grid-cols-3 gap-2">
                  <input className={inputCls} value={speedups[cat].d} onChange={(e) => setSpeedups((prev) => ({ ...prev, [cat]: { ...prev[cat], d: e.target.value } }))} inputMode="numeric" dir="ltr" placeholder={c.days} aria-label={`${c.catNames[cat]} ${c.days}`} />
                  <input className={inputCls} value={speedups[cat].h} onChange={(e) => setSpeedups((prev) => ({ ...prev, [cat]: { ...prev[cat], h: e.target.value } }))} inputMode="numeric" dir="ltr" placeholder={c.hours} aria-label={`${c.catNames[cat]} ${c.hours}`} />
                  <input className={inputCls} value={speedups[cat].m} onChange={(e) => setSpeedups((prev) => ({ ...prev, [cat]: { ...prev[cat], m: e.target.value } }))} inputMode="numeric" dir="ltr" placeholder={c.minutes} aria-label={`${c.catNames[cat]} ${c.minutes}`} />
                </div>
                <p className="text-[11px] text-[#68788c] mt-1">{c.totalMinutes}: {num(speeds.speedupSeconds[cat] / 60)} {ar ? 'دقيقة' : 'min'}</p>
              </div>
            ))}
          </div>
          <p className="mt-4 text-[11px] leading-5 text-[#68788c]">{c.speedNote}</p>
        </section>
      </div>

      {/* Results */}
      <section className={`${cardCls} mb-6`} aria-label={c.results}>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <h2 className="font-heading font-bold text-xl text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#55C8D9]" />
            {c.results}
          </h2>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={ghostBtnCls} onClick={sharePlan}>
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5 text-[#55C8D9]" />}
              {copied ? c.copied : c.share}
            </button>
            <button type="button" className={ghostBtnCls} onClick={() => downloadCsv(result, ar, c)}>
              <Download className="w-3.5 h-3.5 text-[#D6AE63]" />
              {c.exportCsv}
            </button>
            <button type="button" className={ghostBtnCls} onClick={() => { setShowSteps(true); window.setTimeout(() => window.print(), 60); }}>
              <Printer className="w-3.5 h-3.5 text-[#93A5BD]" />
              {c.print}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-6">
          {[
            { label: c.powerGain, value: num(result.power), cls: 'text-[#F5E6BE]' },
            { label: c.baseTime, value: dur(result.totalBaseSeconds), cls: 'text-[#DCE8F5]' },
            { label: c.boostedTime, value: dur(result.totalBoostedSeconds), cls: 'text-[#9AE6F2]' },
            { label: c.finalTime, value: dur(result.totalAfterSpeedupSeconds), cls: 'text-[#EED9A3]' },
            { label: ar ? 'موارد كافية' : 'Resources covered', value: `${grantedPercent}%`, cls: grantedPercent === 100 ? 'text-emerald-300' : 'text-[#EED9A3]' },
          ].map((s) => (
            <div key={s.label} className="bg-[#070C16]/80 border border-white/[0.07] rounded-2xl px-4 py-3.5 text-center">
              <p className={`text-lg md:text-xl font-heading font-extrabold leading-tight tabular-nums ${s.cls}`}>{s.value}</p>
              <p className="mt-1 text-[11px] text-[#8195B0]">{s.label}</p>
            </div>
          ))}
        </div>

        <div className="grid md:grid-cols-3 gap-3 mb-6">
          {CATS.map((cat) => (
            <div key={cat} className="bg-[#0D1420] border border-white/5 rounded-xl p-4">
              <p className="text-sm font-bold text-white mb-2">{c.catNames[cat]} <span className="text-[11px] text-[#D6AE63]" dir="ltr">({speeds.percent[cat]}%)</span></p>
              <ul className="space-y-1 text-xs text-[#B9C4D1]">
                <li className="flex justify-between"><span>{c.baseTime}</span><span dir="ltr">{dur(result.time[cat].baseSeconds)}</span></li>
                <li className="flex justify-between"><span>{c.boostedTime}</span><span dir="ltr">{dur(result.time[cat].boostedSeconds)}</span></li>
                <li className="flex justify-between"><span>{c.finalTime}</span><span className="text-[#EAD9A8]" dir="ltr">{dur(result.time[cat].afterSpeedupSeconds)}</span></li>
                <li className="flex justify-between text-[#68788c]"><span>{c.speedupUsed}</span><span dir="ltr">{dur(result.time[cat].speedupUsedSeconds)}</span></li>
                {result.time[cat].speedupExcessSeconds > 0 && (
                  <li className="flex justify-between text-[#68788c]"><span>{c.speedupExcess}</span><span dir="ltr">{dur(result.time[cat].speedupExcessSeconds)}</span></li>
                )}
              </ul>
            </div>
          ))}
        </div>

        {orderedRows.length > 0 && (
          <div className="space-y-2.5 mb-6">
            {orderedRows.map((row) => (
              <div key={row.itemId} className="flex flex-col sm:flex-row sm:items-center gap-2 bg-[#0D1420] border border-white/5 rounded-xl px-4 py-3">
                <span className="flex items-center gap-2 sm:w-48 shrink-0">
                  <GameImage src={ITEM_IMAGES[row.itemId]} alt="" className="w-7 h-7 object-contain" />
                  <span className="text-sm text-white font-medium">{resName(row.itemId, ar)}</span>
                </span>
                <span className="flex-1 h-2.5 rounded-full bg-white/5 overflow-hidden min-w-[120px]">
                  <span className={`block h-full rounded-full ${row.sufficient ? 'bg-emerald-400' : 'bg-[#D6AE63]'}`} style={{ width: `${Math.round(row.progress * 100)}%` }} />
                </span>
                <span className="text-xs text-[#B9C4D1] sm:w-72 shrink-0" dir="ltr">
                  {num(row.have)} / {num(row.need)}{row.missing > 0 ? ` · -${num(row.missing)}` : ''}
                </span>
                <span className={`px-2 py-0.5 rounded-md text-[11px] font-bold shrink-0 ${row.sufficient ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20' : 'bg-red-500/10 text-red-300 border border-red-500/20'}`}>
                  {row.sufficient ? c.enough : c.notEnough}
                </span>
              </div>
            ))}
          </div>
        )}

        {Object.keys(result.bonusGains).length > 0 && (
          <div className="mb-6">
            <h3 className="text-sm font-bold text-white mb-2">{c.statGains}</h3>
            <div className="flex flex-wrap gap-1.5">
              {Object.entries(result.bonusGains).sort((a, b) => Math.abs(b[1].delta) - Math.abs(a[1].delta)).slice(0, 14).map(([key, g]) => (
                <span key={key} className="px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-[11px] text-[#B9C4D1]">
                  {statName(key, g.stat, ar)} <span className="text-[#EAD9A8] font-bold" dir="ltr">+{g.delta}{key.endsWith(':combat') || key.endsWith(':health') ? '' : '%'}</span>
                </span>
              ))}
            </div>
          </div>
        )}

        {result.externalRequirements.length > 0 && (
          <div className="mb-6">
            <h3 className="text-sm font-bold text-white mb-2">{c.externalReqs}</h3>
            <div className="flex flex-wrap gap-1.5">
              {result.externalRequirements.slice(0, 24).map((eReq, i) => {
                const label = eReq.type === 'building'
                  ? `${ar ? 'مبنى' : 'Building'}: ${BUILDING_BY_ID.get(eReq.id) ? bName(BUILDING_BY_ID.get(eReq.id)!, ar) : eReq.id}`
                  : `${ar ? 'بحث' : 'Research'}: ${RESEARCH_BY_ID.get(eReq.id) ? rName(RESEARCH_BY_ID.get(eReq.id)!, ar) : eReq.id}`;
                return <span key={i} className="px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-[11px] text-[#B9C4D1]">{label} ← {eReq.level}</span>;
              })}
            </div>
          </div>
        )}

        {result.warnings.length > 0 && (
          <div className="mb-6 rounded-xl border border-amber-500/25 bg-amber-500/[0.06] p-4">
            <h3 className="text-sm font-bold text-amber-200 mb-2">{c.warnings}</h3>
            <ul className="space-y-1 text-xs leading-5 text-amber-100/80">
              {result.warnings.map((w, i) => (
                <li key={i}>• {c.warn[w.code] ?? w.code} <span className="opacity-70" dir="ltr">({w.ref})</span></li>
              ))}
            </ul>
          </div>
        )}

        <button type="button" className={ghostBtnCls} aria-expanded={showSteps} onClick={() => setShowSteps((v) => !v)}>
          {showSteps ? c.hideSteps : c.showSteps} ({result.steps.length})
        </button>

        {showSteps && (
          <div className="mt-4 space-y-3">
            {groupedSteps.length === 0 && <p className="text-sm text-[#929EAD]">{c.noSteps}</p>}
            {groupedSteps.map((g) => (
              <details key={g.key} className="bg-[#0D1420] border border-white/5 rounded-xl px-4 py-3" open>
                <summary className="cursor-pointer text-sm font-bold text-white">{g.title} <span className="text-[#929EAD] text-xs">({g.steps.length})</span></summary>
                <div className="overflow-x-auto mt-2">
                  <table className="w-full text-[12px] min-w-[560px]">
                    <thead><tr className="text-[#68788c] border-b border-white/5">
                      <th className="p-2 text-start">{ar ? 'الخطوة' : 'Step'}</th>
                      <th className="p-2 text-start">{ar ? 'التكلفة' : 'Cost'}</th>
                      <th className="p-2 text-center">{c.baseTime}</th>
                      <th className="p-2 text-center">{c.powerGain}</th>
                    </tr></thead>
                    <tbody>
                      {g.steps.map((s, i) => (
                        <tr key={i} className="border-b border-white/5 last:border-0">
                          <td className="p-2 text-white font-bold" dir="ltr">{s.label}</td>
                          <td className="p-2 text-[#B9C4D1]">{Object.entries(s.cost).map(([k, v]) => `${resName(k, ar)} ${num(v)}`).join(' · ') || '—'}</td>
                          <td className="p-2 text-center text-[#B9C4D1]">{s.baseSeconds == null ? '—' : dur(s.baseSeconds)}</td>
                          <td className="p-2 text-center text-[#B9C4D1]">{num(s.power)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </details>
            ))}
          </div>
        )}
      </section>

      {/* Save / saved plans */}
      <section className={`${cardCls} mb-6`} aria-label={c.savedPlans}>
        <h2 className="font-heading font-bold text-lg text-white mb-4">{c.savedPlans}</h2>
        <div className="flex flex-wrap gap-2 mb-4">
          <input className="flex-1 min-w-[180px] px-4 py-2.5 bg-[#0D1420] border border-white/10 rounded-xl text-sm text-white placeholder:text-[#68788c] focus:outline-none focus:border-[#D6AE63]/70" value={planName} onChange={(e) => setPlanName(e.target.value)} placeholder={c.planNamePh} aria-label={c.planNamePh} />
          <button type="button" className={goldBtnCls} onClick={saveCurrentPlan}>{c.savePlan}</button>
        </div>
        {savedPlans.length === 0 ? (
          <p className="text-sm text-[#929EAD]">{c.noSaved}</p>
        ) : (
          <ul className="space-y-2">
            {savedPlans.map((sp, i) => (
              <li key={i} className="flex flex-wrap items-center justify-between gap-2 bg-[#070C16]/80 border border-white/[0.07] rounded-xl px-4 py-2.5">
                <span className="text-sm font-semibold text-white">{sp.name} <span className="text-[11px] text-[#7A8FA9] tabular-nums" dir="ltr">({sp.savedAt.slice(0, 10)}) · {sp.payload.plan.length}</span></span>
                <span className="flex items-center gap-2">
                  <button type="button" className={ghostBtnCls} onClick={() => loadPayload(sp.payload)}>{c.load}</button>
                  <button type="button" aria-label={c.del} className="inline-flex items-center gap-1 text-xs text-rose-300 hover:text-rose-200 hover:bg-rose-500/10 rounded-lg px-2 py-1.5" onClick={() => setSavedPlans((prev) => prev.filter((_, j) => j !== i))}>
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{c.del}</span>
                  </button>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Phase 2 status */}
      <ArcticCard variant="gold" className="rounded-2xl p-5 mb-6 text-center">
        <ActionBadge tone="gold" className="mb-2">{c.phase2}</ActionBadge>
        <p className="text-sm text-[#C8D5E6]">{c.phase2Items}</p>
        <p className="text-[11px] text-[#7A8FA9] mt-1">{c.phase2Note}</p>
      </ArcticCard>

      <p className="text-[11px] leading-6 text-[#5f6d7d] max-w-3xl">{c.sourceNote}</p>
    </Layout>
  );
}
