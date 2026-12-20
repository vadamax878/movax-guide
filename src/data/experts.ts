import { Expert, ExpertSpecialty } from '../types';
import { EXPERT_IMAGES } from './imageMap';

const talent = (expertId: string, name: string, nameAr: string, desc: string, descAr: string, maxLevel: number, progressions: { label: string; values: (number | string)[] }[]) => ({
  id: `${expertId}-talent`,
  name,
  nameAr,
  img: `/images/experts/${expertId[0].toUpperCase() + expertId.slice(1)}/${expertId[0].toUpperCase() + expertId.slice(1)}-${name.replace(/\s/g, '')}.png`,
  description: desc,
  descriptionAr: descAr,
  type: 'talent' as const,
  maxLevel,
  unlockAffinityLevel: 1,
  affinityRequirements: [{ level: 1, affinityLevel: 1 }],
  progressions,
  costs: [],
});

const skill = (expertId: string, skillName: string, nameAr: string, desc: string, descAr: string, maxLevel: number, unlockAffinity: number, affinityReqs: { level: number; affinityLevel: number }[], progressions: { label: string; values: (number | string)[] }[], costs: { level: number; exp: number; books: number }[], totalSkillReqs?: { level: number; totalSkillLevel: number }[]) => ({
  id: `${expertId}-${skillName.toLowerCase().replace(/\s/g, '-')}`,
  name: skillName,
  nameAr,
  img: `/images/experts/${expertId[0].toUpperCase() + expertId.slice(1)}/skills/${expertId[0].toUpperCase() + expertId.slice(1)}-${skillName.replace(/\s/g, '')}.png`,
  description: desc,
  descriptionAr: descAr,
  type: 'learned' as const,
  maxLevel,
  unlockAffinityLevel: unlockAffinity,
  affinityRequirements: affinityReqs,
  totalSkillRequirements: totalSkillReqs,
  progressions,
  costs,
});

const affinityMilestones = (costs: number[]) => [
  { level: 1, affinityRequired: 1000, statBonus: 1.58 },
  { level: 10, affinityRequired: 320, statBonus: 2.85, advancementCost: costs[0] },
  { level: 20, affinityRequired: 520, statBonus: 4.2, advancementCost: costs[1] },
  { level: 30, affinityRequired: 730, statBonus: 5.55, advancementCost: costs[2] },
  { level: 40, affinityRequired: 1040, statBonus: 6.9, advancementCost: costs[3] },
  { level: 50, affinityRequired: 1450, statBonus: 8.25, advancementCost: costs[4] },
  { level: 60, affinityRequired: 1950, statBonus: 9.6, advancementCost: costs[5] },
  { level: 70, affinityRequired: 2450, statBonus: 10.95, advancementCost: costs[6] },
  { level: 80, affinityRequired: 2950, statBonus: 12.3, advancementCost: costs[7] },
  { level: 90, affinityRequired: 3450, statBonus: 13.65, advancementCost: costs[8] },
  { level: 100, affinityRequired: 3950, statBonus: 15.0, advancementCost: costs[9] },
];

export const EXPERTS: Expert[] = [
  {
    id: 'cyrille',
    slug: 'cyrille',
    name: 'Cyrille',
    nameAr: 'سيريل',
    title: 'Bear Huntress',
    titleAr: 'صيَّادة الدببة',
    specialty: 'Bear Hunt',
    specialtyAr: 'صيد الدببة',
    generation: 1,
    unlockDay: 120,
    image: EXPERT_IMAGES.cyrille,
    baseBonuses: [
      { stat: 'Troops Attack', statKey: 'troops-attack', value: 15, amount: 15, unit: 'percent' },
    ],
    talent: talent('cyrille', 'Earthbreaker', 'كاسح الأرض', "Gives 1 → 5 Seeker Chest(s) every 120 gathering minutes (up to 10 → 30 daily, refreshing at 0:00 UTC).", 'يعطي 1 → 5 صندوق مستكشف كل 120 دقيقة جمع (حتى 10 → 30 يوميًا، يتم التحديث عند 0:00 ت ع م).', 11, [
      { label: 'Chest Gain', values: [1, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5] },
      { label: 'Daily Cap', values: [10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30] },
      { label: 'Power', values: [36000, 72000, 108000, 144000, 180000, 216000, 252000, 288000, 324000, 360000, 396000] },
    ]),
    skills: [
      skill('cyrille', 'Entrapment', 'الإمساك', "Cyrille's group hunting skills increase Bear Hunt Rally Capacity by 30,000 → 300,000.", 'تزيد مهارات سيريل في الصيد الجماعي سعة حشد صيد الدببة بمقدار 30,000 → 300,000.', 10, 1, [{ level: 1, affinityLevel: 1 }, { level: 5, affinityLevel: 30 }, { level: 8, affinityLevel: 50 }, { level: 10, affinityLevel: 70 }], [
        { label: 'Rally Capacity', values: [30000, 60000, 90000, 120000, 150000, 180000, 210000, 240000, 270000, 300000] },
        { label: 'Power', values: [3000, 6000, 9000, 12000, 15000, 18000, 21000, 24000, 27000, 30000] },
      ], [
        { level: 1, exp: 0, books: 0 }, { level: 2, exp: 3600, books: 70 }, { level: 3, exp: 7200, books: 140 }, { level: 4, exp: 10800, books: 210 }, { level: 5, exp: 14400, books: 280 }, { level: 6, exp: 18000, books: 350 }, { level: 7, exp: 21600, books: 420 }, { level: 8, exp: 25200, books: 490 }, { level: 9, exp: 28800, books: 560 }, { level: 10, exp: 32400, books: 630 },
      ]),
      skill('cyrille', 'Scavenging', 'الالتقاط', "No hunting weapon is lost. Recycling grants 1 → 5 x100 Enhancement XP Component rewards every Bear Hunt.", 'لا تُفقد أي أسلحة صيد. تمنح جهود إعادة التدوير 1 → 5 مكافأة من مكونات تعزيز XP بمقدار 100 في كل صيد دب.', 5, 20, [{ level: 1, affinityLevel: 20 }, { level: 3, affinityLevel: 40 }, { level: 5, affinityLevel: 80 }], [
        { label: 'Item Quantity', values: [1, 2, 3, 4, 5] },
        { label: 'Power', values: [13000, 26000, 39000, 52000, 65000] },
      ], [
        { level: 1, exp: 0, books: 0 }, { level: 2, exp: 27600, books: 400 }, { level: 3, exp: 55200, books: 800 }, { level: 4, exp: 110400, books: 1600 }, { level: 5, exp: 220800, books: 3200 },
      ]),
      skill('cyrille', 'Weapon Master', 'إتقان الأسلحة', "Increases Essence Stone rewards obtained in Bear Hunt by 1 → 5.", 'يزيد مكافآت أحجار الجوهر التي يتم الحصول عليها في صيد الدببة بمقدار 1 → 5.', 5, 30, [{ level: 1, affinityLevel: 30 }], [
        { label: 'Essence Stones', values: [1, 2, 3, 4, 5] },
        { label: 'Power', values: [20000, 40000, 60000, 80000, 100000] },
      ], [
        { level: 1, exp: 0, books: 0 }, { level: 2, exp: 43200, books: 500 }, { level: 3, exp: 86400, books: 1000 }, { level: 4, exp: 172800, books: 2000 }, { level: 5, exp: 345600, books: 4000 },
      ], [{ level: 3, totalSkillLevel: 10 }, { level: 5, totalSkillLevel: 15 }]),
      skill('cyrille', 'Ursa\'s Bane', 'لبوة الدب', "Increases Bear Hunt Troops Deployment capacity by 3,000 → 30,000.", 'يزيد سعة نشر قوات صيد الدببة بمقدار 3,000 → 30,000.', 10, 40, [{ level: 1, affinityLevel: 40 }], [
        { label: 'Deployment Capacity', values: [3000, 6000, 9000, 12000, 15000, 18000, 21000, 24000, 27000, 30000] },
        { label: 'Power', values: [7000, 14000, 21000, 28000, 35000, 42000, 49000, 56000, 63000, 70000] },
      ], [
        { level: 1, exp: 0, books: 0 }, { level: 2, exp: 10200, books: 100 }, { level: 3, exp: 20400, books: 200 }, { level: 4, exp: 30600, books: 300 }, { level: 5, exp: 41400, books: 400 }, { level: 6, exp: 51600, books: 500 }, { level: 7, exp: 61800, books: 600 }, { level: 8, exp: 72600, books: 700 }, { level: 9, exp: 82800, books: 800 }, { level: 10, exp: 93000, books: 900 },
      ], [{ level: 5, totalSkillLevel: 18 }, { level: 8, totalSkillLevel: 24 }, { level: 10, totalSkillLevel: 29 }]),
    ],
    affinityLevels: affinityMilestones([5, 15, 30, 50, 75, 105, 140, 180, 225, 275]),
    totalSigilsTo100: 275,
    totalAffinityTo100: 206020,
    f2pRank: 2,
    f2pNote: 'Core priority for all players. Bear Hunt is run frequently by most alliances.',
    isEstimated: true,
    f2pNoteAr: 'أولوية أساسية لجميع اللاعبين. يتم تشغيل صيد الدببة بشكل متكرر من قبل معظم التحالفات.',
  },
  {
    id: 'agnes',
    slug: 'agnes',
    name: 'Agnes',
    nameAr: 'أغنيس',
    title: 'Elite Politician',
    titleAr: 'سياسي نخبة',
    specialty: 'City Economy',
    specialtyAr: 'اقتصاد المدينة',
    generation: 1,
    unlockDay: 120,
    image: EXPERT_IMAGES.agnes,
    baseBonuses: [
      { stat: 'Troops Defense', statKey: 'troops-defense', value: 15, amount: 15, unit: 'percent' },
    ],
    talent: talent('agnes', 'Earthbreaker', 'كاسح الأرض', "Gives 1 → 5 Seeker Chest(s) every 120 gathering minutes (up to 10 → 30 daily, refreshing at 0:00 UTC).", 'يعطي 1 → 5 صندوق مستكشف كل 120 دقيقة جمع (حتى 10 → 30 يوميًا، يتم التحديث عند 0:00 ت ع م).', 11, [
      { label: 'Chest Gain', values: [1, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5] },
      { label: 'Daily Cap', values: [10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30] },
    ]),
    skills: [
      skill('agnes', 'Efficient Recon', 'الاستكشاف الفعال', "Gives 2 → 8 extra Intel missions per day from the Lighthouse.", 'يعطي 2 → 8 مهام استخباراتية إضافية يوميًا من منارة المراقبة.', 5, 10, [{ level: 1, affinityLevel: 10 }, { level: 3, affinityLevel: 30 }, { level: 5, affinityLevel: 50 }], [
        { label: 'Intel Gain', values: [2, 3, 4, 6, 8] },
        { label: 'Power', values: [20000, 40000, 60000, 80000, 100000] },
      ], [
        { level: 1, exp: 0, books: 0 }, { level: 2, exp: 43200, books: 500 }, { level: 3, exp: 86400, books: 1000 }, { level: 4, exp: 172800, books: 2000 }, { level: 5, exp: 345600, books: 4000 },
      ]),
      skill('agnes', 'Optimization', 'التحسين', "Boosts Storehouse Chief Stamina gain by 10 → 40.", 'يزيد مكافأة طاقة الحاكم من مخزن الموارد بمقدار 10 → 40.', 5, 20, [{ level: 1, affinityLevel: 20 }, { level: 3, affinityLevel: 40 }, { level: 5, affinityLevel: 60 }], [
        { label: 'Chief Stamina', values: [10, 15, 20, 30, 40] },
        { label: 'Power', values: [16000, 32000, 48000, 64000, 80000] },
      ], [
        { level: 1, exp: 0, books: 0 }, { level: 2, exp: 34200, books: 400 }, { level: 3, exp: 69000, books: 800 }, { level: 4, exp: 138000, books: 1600 }, { level: 5, exp: 276000, books: 3200 },
      ]),
      skill('agnes', 'Project Management', 'إدارة المشاريع', "Speeds up construction by 2 → 8 hours on every new build and increases research speed by 1% → 5%.", 'يسرع التشييد بمقدار 2 → 8 ساعات على كل مبنى جديد ويزيد سرعة الأبحاث بنسبة 1% → 5%.', 5, 30, [{ level: 1, affinityLevel: 30 }], [
        { label: 'Speed Boost (Hours)', values: [2, 3, 4, 6, 8] },
        { label: 'Research Speed', values: [1, 2, 3, 4, 5] },
        { label: 'Power', values: [7000, 14000, 21000, 28000, 35000] },
      ], [
        { level: 1, exp: 0, books: 0 }, { level: 2, exp: 13800, books: 200 }, { level: 3, exp: 27600, books: 400 }, { level: 4, exp: 55200, books: 800 }, { level: 5, exp: 110400, books: 1600 },
      ], [{ level: 3, totalSkillLevel: 8 }, { level: 5, totalSkillLevel: 12 }]),
      skill('agnes', 'Covert Knowledge', 'المعرفة السرية', "Gives 20 → 120 additional Mystery Badges upon daily mission completion and 1 → 4 more free refreshes at the Mystery Shop.", 'يعطي 20 → 120 شارة لغز إضافية عند إكمال المهام اليومية و 1 → 4 تحديثات مجانية إضافية في متجر الألغاز.', 10, 40, [{ level: 1, affinityLevel: 40 }], [
        { label: 'Item Gain', values: [20, 30, 40, 50, 60, 70, 80, 90, 100, 120] },
        { label: 'Refreshes', values: [1, 1, 1, 2, 2, 2, 3, 3, 3, 4] },
        { label: 'Power', values: [7000, 14000, 21000, 28000, 35000, 42000, 49000, 56000, 63000, 70000] },
      ], [
        { level: 1, exp: 0, books: 0 }, { level: 2, exp: 10200, books: 100 }, { level: 3, exp: 20400, books: 200 }, { level: 4, exp: 30600, books: 300 }, { level: 5, exp: 41400, books: 400 }, { level: 6, exp: 51600, books: 500 }, { level: 7, exp: 61800, books: 600 }, { level: 8, exp: 72600, books: 700 }, { level: 9, exp: 82800, books: 800 }, { level: 10, exp: 93000, books: 900 },
      ], [{ level: 5, totalSkillLevel: 15 }, { level: 8, totalSkillLevel: 20 }, { level: 10, totalSkillLevel: 24 }]),
    ],
    affinityLevels: affinityMilestones([5, 15, 30, 50, 75, 105, 140, 180, 225, 275]),
    totalSigilsTo100: 275,
    totalAffinityTo100: 206020,
    f2pRank: 1,
    f2pNote: 'The safest first investment for F2P. Daily Intel Missions, Mystery Badges, stamina, and Seeker Chests generate value every single day.',
    isEstimated: true,
    f2pNoteAr: 'أكثر استثمار آمن أول شيء للاعب المجاني. مهام الاستخبارات اليومية، وشارات الألغاز، والطاقة، وصناديق المستكشف تولد قيمة كل يوم.',
  },
  {
    id: 'holger',
    slug: 'holger',
    name: 'Holger',
    nameAr: 'هولغر',
    title: 'Arena Legend',
    titleAr: 'أسطورة الساحة',
    specialty: 'Arena',
    specialtyAr: 'الساحة',
    generation: 1,
    unlockDay: 120,
    image: EXPERT_IMAGES.holger,
    baseBonuses: [
      { stat: 'Troops Attack', statKey: 'troops-attack', value: 15, amount: 15, unit: 'percent' },
      { stat: 'Troops Defense', statKey: 'troops-defense', value: 15, amount: 15, unit: 'percent' },
    ],
    talent: talent('holger', 'Blade Dancing', 'رقص الشفرات', "Gives 50% → 100% chance of audience reward: 1 → 3 Arena Star Chest(s).", 'يعطي فرصة 50% → 100% لمكافأة الجمهور: 1 → 3 صندوق نجمة الساحة.', 11, [
      { label: 'Reward Chance', values: [50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 100] },
      { label: 'Chests', values: [1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 3] },
    ]),
    skills: [
      skill('holger', 'Arena Elite', 'النخبة الساحات', "Increases Arena heroes' Attack and Health by 2% → 20%.", 'يزيد هجوم وصحة أبطال الساحة بنسبة 2% → 20%.', 10, 10, [{ level: 1, affinityLevel: 10 }, { level: 5, affinityLevel: 30 }, { level: 8, affinityLevel: 50 }, { level: 10, affinityLevel: 70 }], [
        { label: 'Escort Boost', values: [2, 4, 6, 8, 10, 12, 14, 16, 18, 20] },
        { label: 'Power', values: [42000, 84000, 126000, 168000, 210000, 252000, 294000, 336000, 378000, 420000] },
      ], [
        { level: 1, exp: 0, books: 0 }, { level: 2, exp: 82800, books: 600 }, { level: 3, exp: 165600, books: 1200 }, { level: 4, exp: 248400, books: 1800 }, { level: 5, exp: 331800, books: 2400 }, { level: 6, exp: 414600, books: 3000 }, { level: 7, exp: 497400, books: 3600 }, { level: 8, exp: 580200, books: 4200 }, { level: 9, exp: 663600, books: 4800 }, { level: 10, exp: 746400, books: 5400 },
      ]),
      skill('holger', 'Crowd Pleaser', 'إسعاد الجماهير', "Increases both daily and weekly Arena Tokens earned by 5% → 50%.", 'يزيد رموز الساحة المكتسبة يوميًا وأسبوعيًا بنسبة 5% → 50%.', 10, 20, [{ level: 1, affinityLevel: 20 }, { level: 5, affinityLevel: 40 }, { level: 8, affinityLevel: 60 }, { level: 10, affinityLevel: 80 }], [
        { label: 'Arena Token Gain', values: [5, 10, 15, 20, 25, 30, 35, 40, 45, 50] },
        { label: 'Power', values: [18000, 36000, 54000, 72000, 90000, 108000, 126000, 144000, 162000, 180000] },
      ], [
        { level: 1, exp: 0, books: 0 }, { level: 2, exp: 30600, books: 300 }, { level: 3, exp: 61800, books: 600 }, { level: 4, exp: 93000, books: 900 }, { level: 5, exp: 124200, books: 1200 }, { level: 6, exp: 155400, books: 1500 }, { level: 7, exp: 186600, books: 1800 }, { level: 8, exp: 217200, books: 2100 }, { level: 9, exp: 248400, books: 2400 }, { level: 10, exp: 279600, books: 2700 },
      ]),
      skill('holger', 'Arena Star', 'نجم الساحة', "Gives 0 → 3 more items in the Arena Shop at a 5% → 50% discount.", 'يعطي 0 → 3 عناصر إضافية في متجر الساحة بخصم 5% → 50%.', 10, 30, [{ level: 1, affinityLevel: 30 }], [
        { label: 'Shop Items', values: [1, 1, 1, 1, 1, 2, 2, 2, 2, 3] },
        { label: 'Price Drop', values: [5, 10, 15, 20, 25, 30, 35, 40, 45, 50] },
        { label: 'Power', values: [18000, 36000, 54000, 72000, 90000, 108000, 126000, 144000, 162000, 180000] },
      ], [
        { level: 1, exp: 0, books: 0 }, { level: 2, exp: 30600, books: 300 }, { level: 3, exp: 61800, books: 600 }, { level: 4, exp: 93000, books: 900 }, { level: 5, exp: 124200, books: 1200 }, { level: 6, exp: 155400, books: 1500 }, { level: 7, exp: 186600, books: 1800 }, { level: 8, exp: 217200, books: 2100 }, { level: 9, exp: 248400, books: 2400 }, { level: 10, exp: 279600, books: 2700 },
      ], [{ level: 5, totalSkillLevel: 14 }, { level: 8, totalSkillLevel: 20 }, { level: 10, totalSkillLevel: 28 }]),
      skill('holger', 'Legacy', 'الإرث', "Gives heroes 2% → 20% additional Attack and Health in the Arena.", 'يعطي الأبطال 2% → 20% هجوم وصحة إضافيين في الساحة.', 10, 40, [{ level: 1, affinityLevel: 40 }], [
        { label: 'Hero Stats Up', values: [2, 4, 6, 8, 10, 12, 14, 16, 18, 20] },
        { label: 'Power', values: [42000, 84000, 126000, 168000, 210000, 252000, 294000, 336000, 378000, 420000] },
      ], [
        { level: 1, exp: 0, books: 0 }, { level: 2, exp: 82800, books: 600 }, { level: 3, exp: 165600, books: 1200 }, { level: 4, exp: 248400, books: 1800 }, { level: 5, exp: 331800, books: 2400 }, { level: 6, exp: 414600, books: 3000 }, { level: 7, exp: 497400, books: 3600 }, { level: 8, exp: 580200, books: 4200 }, { level: 9, exp: 663600, books: 4800 }, { level: 10, exp: 746400, books: 5400 },
      ], [{ level: 5, totalSkillLevel: 22 }, { level: 8, totalSkillLevel: 30 }, { level: 10, totalSkillLevel: 39 }]),
    ],
    affinityLevels: affinityMilestones([8, 24, 48, 80, 120, 168, 224, 288, 360, 440]),
    totalSigilsTo100: 440,
    totalAffinityTo100: 513070,
    f2pRank: 3,
    f2pNote: 'Next if you play the Arena daily. Arena Tokens are a valuable recurring currency.',
    isEstimated: true,
    f2pNoteAr: 'التالي إذا كنت تلعب الساحة يوميًا. رموز الساحة هي عملة متكررة ذات قيمة.',
  },
  {
    id: 'romulus',
    slug: 'romulus',
    name: 'Romulus',
    nameAr: 'رومولوس',
    title: 'Military Advisor',
    titleAr: 'مستشار عسكري',
    specialty: 'PvP/Military',
    specialtyAr: 'PvP / عسكري',
    generation: 1,
    unlockDay: 160,
    image: EXPERT_IMAGES.romulus,
    baseBonuses: [
      { stat: 'Troops Lethality', statKey: 'troops-lethality', value: 20, amount: 20, unit: 'percent' },
      { stat: 'Troops Health', statKey: 'troops-health', value: 20, amount: 20, unit: 'percent' },
    ],
    talent: talent('romulus', "Commander's Crest", 'شارة القائد', "Increases heroes' Expedition Army size limit by 300 → 10,000.", 'يزيد حجم جيش البعثة للأبطال بمقدار 300 → 10,000.', 11, [
      { label: 'Deployment Capacity', values: [300, 600, 1000, 1500, 2000, 3000, 4000, 5500, 7000, 8500, 10000] },
    ]),
    skills: [
      skill('romulus', 'Call of War', 'نداء الحرب', "Allows free recruitment of 150 → 600 additional high-level troops from any Camp per day plus 1 → 10 Loyalty Tag(s) from the Enlistment Office.", 'يسمح بالتجنيد المجاني لـ 150 → 600 جندي عالي المستوى إضافي من أي معسكر يوميًا بالإضافة إلى 1 → 10 بطاقة ولاء من مكتب التجنيد.', 10, 10, [{ level: 1, affinityLevel: 10 }, { level: 5, affinityLevel: 30 }, { level: 8, affinityLevel: 50 }, { level: 10, affinityLevel: 70 }], [
        { label: 'Troops', values: [150, 200, 250, 300, 350, 400, 450, 500, 550, 600] },
        { label: 'Loyalty Tag', values: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] },
        { label: 'Power', values: [18000, 36000, 54000, 72000, 90000, 108000, 126000, 144000, 162000, 180000] },
      ], [
        { level: 1, exp: 0, books: 0 }, { level: 2, exp: 30600, books: 300 }, { level: 3, exp: 61800, books: 600 }, { level: 4, exp: 93000, books: 900 }, { level: 5, exp: 124200, books: 1200 }, { level: 6, exp: 155400, books: 1500 }, { level: 7, exp: 186600, books: 1800 }, { level: 8, exp: 217200, books: 2100 }, { level: 9, exp: 248400, books: 2400 }, { level: 10, exp: 279600, books: 2700 },
      ]),
      skill('romulus', 'Last Line', 'خط الدفاع الأخير', "Troops' Attack and Defense +0.5% → 10%.", "هجوم ودفاع القوات +0.5% → 10%.", 20, 20, [{ level: 1, affinityLevel: 20 }, { level: 6, affinityLevel: 30 }, { level: 11, affinityLevel: 50 }, { level: 16, affinityLevel: 70 }], [
        { label: 'Troop Attack', values: [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5, 10] },
        { label: 'Power', values: [108000, 216000, 324000, 432000, 540000, 648000, 756000, 864000, 972000, 1080000, 1188000, 1296000, 1404000, 1512000, 1620000, 1728000, 1836000, 1944000, 2052000, 2160000] },
      ], [
        { level: 1, exp: 0, books: 0 }, { level: 2, exp: 86400, books: 500 }, { level: 3, exp: 172800, books: 1000 }, { level: 4, exp: 259200, books: 1500 }, { level: 5, exp: 345600, books: 2000 }, { level: 6, exp: 432000, books: 2500 }, { level: 7, exp: 518400, books: 3000 }, { level: 8, exp: 604800, books: 3500 }, { level: 9, exp: 691200, books: 4000 }, { level: 10, exp: 777600, books: 4500 }, { level: 11, exp: 864000, books: 5000 }, { level: 12, exp: 950400, books: 5500 }, { level: 13, exp: 1036800, books: 6000 }, { level: 14, exp: 1209600, books: 7000 }, { level: 15, exp: 1382400, books: 8000 }, { level: 16, exp: 1382400, books: 8000 }, { level: 17, exp: 1555200, books: 9000 }, { level: 18, exp: 1555200, books: 9000 }, { level: 19, exp: 1728000, books: 10000 }, { level: 20, exp: 1728000, books: 10000 },
      ]),
      skill('romulus', 'Spirit of Aeetis', 'روح أييتيس', "Troops' Lethality and Health +0.5% → 10%.", "فدية وصحة القوات +0.5% → 10%.", 20, 30, [{ level: 1, affinityLevel: 30 }], [
        { label: 'Troop Lethality', values: [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9, 9.5, 10] },
        { label: 'Power', values: [135000, 270000, 405000, 540000, 675000, 810000, 945000, 1080000, 1215000, 1350000, 1485000, 1620000, 1755000, 1890000, 2025000, 2160000, 2295000, 2430000, 2565000, 2700000] },
      ], [
        { level: 1, exp: 0, books: 0 }, { level: 2, exp: 159000, books: 800 }, { level: 3, exp: 297600, books: 1500 }, { level: 4, exp: 436800, books: 2200 }, { level: 5, exp: 595800, books: 3000 }, { level: 6, exp: 754800, books: 3800 }, { level: 7, exp: 894000, books: 4500 }, { level: 8, exp: 1033200, books: 5200 }, { level: 9, exp: 1192200, books: 6000 }, { level: 10, exp: 1351200, books: 6800 }, { level: 11, exp: 1490400, books: 7500 }, { level: 12, exp: 1629000, books: 8200 }, { level: 13, exp: 1788000, books: 9000 }, { level: 14, exp: 2086200, books: 10500 }, { level: 15, exp: 2384400, books: 12000 }, { level: 16, exp: 2384400, books: 12000 }, { level: 17, exp: 2682600, books: 13500 }, { level: 18, exp: 2682600, books: 13500 }, { level: 19, exp: 2980800, books: 15000 }, { level: 20, exp: 2980800, books: 15000 },
      ], [{ level: 6, totalSkillLevel: 20 }, { level: 11, totalSkillLevel: 30 }, { level: 16, totalSkillLevel: 40 }, { level: 20, totalSkillLevel: 50 }]),
      skill('romulus', 'One Heart', 'قلب واحد', "Enhances your Rally Capacity by 5,000 → 100,000.", "يزيد سعة هجومك الجماعي بمقدار 5,000 → 100,000.", 20, 40, [{ level: 1, affinityLevel: 40 }], [
        { label: 'Rally Capacity', values: [5000, 10000, 15000, 20000, 25000, 30000, 35000, 40000, 45000, 50000, 55000, 60000, 65000, 70000, 75000, 80000, 85000, 90000, 95000, 100000] },
        { label: 'Power', values: [150000, 300000, 450000, 600000, 750000, 900000, 1050000, 1200000, 1350000, 1500000, 1650000, 1800000, 1950000, 2100000, 2250000, 2400000, 2550000, 2700000, 2850000, 3000000] },
      ], [
        { level: 1, exp: 0, books: 0 }, { level: 2, exp: 179400, books: 800 }, { level: 3, exp: 336600, books: 1500 }, { level: 4, exp: 493800, books: 2200 }, { level: 5, exp: 673800, books: 3000 }, { level: 6, exp: 853200, books: 3800 }, { level: 7, exp: 1010400, books: 4500 }, { level: 8, exp: 1167600, books: 5200 }, { level: 9, exp: 1347600, books: 6000 }, { level: 10, exp: 1527600, books: 6800 }, { level: 11, exp: 1684800, books: 7500 }, { level: 12, exp: 1842000, books: 8200 }, { level: 13, exp: 2021400, books: 9000 }, { level: 14, exp: 2358600, books: 10500 }, { level: 15, exp: 2695200, books: 12000 }, { level: 16, exp: 2695200, books: 12000 }, { level: 17, exp: 3032400, books: 13500 }, { level: 18, exp: 3032400, books: 13500 }, { level: 19, exp: 3369600, books: 15000 }, { level: 20, exp: 3369600, books: 15000 },
      ], [{ level: 6, totalSkillLevel: 30 }, { level: 11, totalSkillLevel: 45 }, { level: 16, totalSkillLevel: 55 }, { level: 20, totalSkillLevel: 69 }]),
    ],
    affinityLevels: affinityMilestones([20, 60, 140, 260, 420, 620, 860, 1140, 1460, 1820]),
    totalSigilsTo100: 1820,
    totalAffinityTo100: 939960,
    f2pRank: 8,
    f2pNote: 'Most expensive Gen 1 expert. Flat stat boosts only. Leave until sigil income is comfortable.',
    isEstimated: true,
    f2pNoteAr: 'أغلى خبير في الجيل 1. تعزيزات إحصائية مسطحة فقط. اتركه حتى يصبح دخل السيغيل مريحًا.',
  },
  {
    id: 'baldur',
    slug: 'baldur',
    name: 'Baldur',
    nameAr: 'بالدور',
    title: 'Negotiator',
    titleAr: 'المفاوض',
    specialty: 'Alliance Events',
    specialtyAr: 'فعاليات التحالف',
    generation: 2,
    unlockDay: 200,
    image: EXPERT_IMAGES.baldur,
    baseBonuses: [
      { stat: 'Troops Attack', statKey: 'troops-attack', value: 10, amount: 10, unit: 'percent' },
      { stat: 'Troops Defense', statKey: 'troops-defense', value: 10, amount: 10, unit: 'percent' },
    ],
    talent: talent('baldur', 'Master Negotiator', 'مفاوض ماهر', 'Reduces Alliance Shop prices and increases Alliance Championship rewards.', 'يخفض أسعار متجر التحالف ويزيد مكافآت بطولة التحالف.', 11, [
      { label: 'Price Drop (%)', values: [5, 5, 5, 5, 5, 10, 10, 10, 10, 10, 11] },
      { label: 'Reward Boost (%)', values: [20, 28, 36, 44, 52, 60, 68, 76, 84, 92, 100] },
      { label: 'Power', values: [43000, 86000, 129000, 172000, 215000, 258000, 301000, 344000, 387000, 430000, 473000] },
    ]),
    skills: [
      skill('baldur', 'Alliance Champion', 'بطل التحالف', "Increases Alliance Showdown and Alliance Championship rewards.", 'يزيد مكافآت عرض التحالف وبطولة التحالف.', 10, 10, [{ level: 1, affinityLevel: 10 }, { level: 5, affinityLevel: 30 }, { level: 8, affinityLevel: 50 }, { level: 10, affinityLevel: 70 }], [
        { label: 'Reward Boost', values: [5, 10, 15, 20, 25, 30, 35, 40, 45, 50] },
        { label: 'Power', values: [18000, 36000, 54000, 72000, 90000, 108000, 126000, 144000, 162000, 180000] },
      ], [
        { level: 1, exp: 0, books: 0 }, { level: 2, exp: 30600, books: 300 }, { level: 3, exp: 61800, books: 600 }, { level: 4, exp: 93000, books: 900 }, { level: 5, exp: 124200, books: 1200 }, { level: 6, exp: 155400, books: 1500 }, { level: 7, exp: 186600, books: 1800 }, { level: 8, exp: 217200, books: 2100 }, { level: 9, exp: 248400, books: 2400 }, { level: 10, exp: 279600, books: 2700 },
      ]),
      skill('baldur', 'Crazy Joe Ally', 'حليف Crazy Joe', "Increases Crazy Joe event rewards.", 'يزيد مكافآت حدث Crazy Joe.', 10, 20, [{ level: 1, affinityLevel: 20 }, { level: 5, affinityLevel: 40 }, { level: 8, affinityLevel: 60 }, { level: 10, affinityLevel: 80 }], [
        { label: 'Reward Boost', values: [5, 10, 15, 20, 25, 30, 35, 40, 45, 50] },
        { label: 'Power', values: [18000, 36000, 54000, 72000, 90000, 108000, 126000, 144000, 162000, 180000] },
      ], [
        { level: 1, exp: 0, books: 0 }, { level: 2, exp: 30600, books: 300 }, { level: 3, exp: 61800, books: 600 }, { level: 4, exp: 93000, books: 900 }, { level: 5, exp: 124200, books: 1200 }, { level: 6, exp: 155400, books: 1500 }, { level: 7, exp: 186600, books: 1800 }, { level: 8, exp: 217200, books: 2100 }, { level: 9, exp: 248400, books: 2400 }, { level: 10, exp: 279600, books: 2700 },
      ]),
      skill('baldur', 'Mobilization Master', 'إتقان التعبئة', "Increases Alliance Mobilization rewards and deployment capacity.", 'يزيد مكافآت تعبئة التحالف وسعة النشر.', 10, 30, [{ level: 1, affinityLevel: 30 }], [
        { label: 'Reward Boost', values: [5, 10, 15, 20, 25, 30, 35, 40, 45, 50] },
        { label: 'Power', values: [18000, 36000, 54000, 72000, 90000, 108000, 126000, 144000, 162000, 180000] },
      ], [
        { level: 1, exp: 0, books: 0 }, { level: 2, exp: 30600, books: 300 }, { level: 3, exp: 61800, books: 600 }, { level: 4, exp: 93000, books: 900 }, { level: 5, exp: 124200, books: 1200 }, { level: 6, exp: 155400, books: 1500 }, { level: 7, exp: 186600, books: 1800 }, { level: 8, exp: 217200, books: 2100 }, { level: 9, exp: 248400, books: 2400 }, { level: 10, exp: 279600, books: 2700 },
      ]),
      skill('baldur', 'Shop Negotiator', 'مفاوض المتجر', "Reduces Alliance Shop item prices by 5% → 50%.", "يخفض أسعار عناصر متجر التحالف بنسبة 5% → 50%.", 10, 40, [{ level: 1, affinityLevel: 40 }], [
        { label: 'Price Drop', values: [5, 10, 15, 20, 25, 30, 35, 40, 45, 50] },
        { label: 'Power', values: [18000, 36000, 54000, 72000, 90000, 108000, 126000, 144000, 162000, 180000] },
      ], [
        { level: 1, exp: 0, books: 0 }, { level: 2, exp: 30600, books: 300 }, { level: 3, exp: 61800, books: 600 }, { level: 4, exp: 93000, books: 900 }, { level: 5, exp: 124200, books: 1200 }, { level: 6, exp: 155400, books: 1500 }, { level: 7, exp: 186600, books: 1800 }, { level: 8, exp: 217200, books: 2100 }, { level: 9, exp: 248400, books: 2400 }, { level: 10, exp: 279600, books: 2700 },
      ]),
    ],
    affinityLevels: affinityMilestones([6, 18, 36, 60, 90, 126, 168, 216, 270, 330]),
    totalSigilsTo100: 330,
    totalAffinityTo100: 342380,
    f2pRank: 4,
    f2pNote: 'Core priority once available. Championship Badges help buy sigils for other experts.',
    isEstimated: true,
    f2pNoteAr: 'أولوية أساسية بمجرد توفره. شارات البطولة تساعد في شراء سيغيل للخبراء الآخرين.',
  },
  {
    id: 'fabian',
    slug: 'fabian',
    name: 'Fabian',
    nameAr: 'فابيان',
    title: 'Master of Arms',
    titleAr: 'سيد الأسلحة',
    specialty: 'Foundry Battle',
    specialtyAr: 'معركة المسبك',
    generation: 2,
    unlockDay: 200,
    image: EXPERT_IMAGES.fabian,
    baseBonuses: [
      { stat: 'Troops Lethality', statKey: 'troops-lethality', value: 15, amount: 15, unit: 'percent' },
      { stat: 'Troops Health', statKey: 'troops-health', value: 15, amount: 15, unit: 'percent' },
    ],
    talent: talent('fabian', 'Arsenal Expertise', 'خبرة الترسانة', 'Increases Arsenal Token rewards from Foundry Battle and Tundra Hellfire.', 'يزيد مكافآت رموز الترسانة من معركة المسبك ونار التندرا الجهنمية.', 11, [
      { label: 'Token Boost', values: [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55] },
    ]),
    skills: [
      skill('fabian', 'Foundry Combat', 'قتال المسبك', "Increases troop stats in Foundry Battle.", 'يزيد إحصائيات القوات في معركة المسبك.', 10, 10, [{ level: 1, affinityLevel: 10 }, { level: 5, affinityLevel: 30 }, { level: 8, affinityLevel: 50 }, { level: 10, affinityLevel: 70 }], [
        { label: 'Stat Boost', values: [5, 10, 15, 20, 25, 30, 35, 40, 45, 50] },
        { label: 'Power', values: [18000, 36000, 54000, 72000, 90000, 108000, 126000, 144000, 162000, 180000] },
      ], [
        { level: 1, exp: 0, books: 0 }, { level: 2, exp: 30600, books: 300 }, { level: 3, exp: 61800, books: 600 }, { level: 4, exp: 93000, books: 900 }, { level: 5, exp: 124200, books: 1200 }, { level: 6, exp: 155400, books: 1500 }, { level: 7, exp: 186600, books: 1800 }, { level: 8, exp: 217200, books: 2100 }, { level: 9, exp: 248400, books: 2400 }, { level: 10, exp: 279600, books: 2700 },
      ]),
      skill('fabian', 'Hellfire Recovery', 'تعافي الجحيم', "Increases troop recovery in Tundra Hellfire.", 'يزيد استعادة القوات في نار التندرا الجهنمية.', 10, 20, [{ level: 1, affinityLevel: 20 }, { level: 5, affinityLevel: 40 }, { level: 8, affinityLevel: 60 }, { level: 10, affinityLevel: 80 }], [
        { label: 'Recovery Boost', values: [5, 10, 15, 20, 25, 30, 35, 40, 45, 50] },
        { label: 'Power', values: [18000, 36000, 54000, 72000, 90000, 108000, 126000, 144000, 162000, 180000] },
      ], [
        { level: 1, exp: 0, books: 0 }, { level: 2, exp: 30600, books: 300 }, { level: 3, exp: 61800, books: 600 }, { level: 4, exp: 93000, books: 900 }, { level: 5, exp: 124200, books: 1200 }, { level: 6, exp: 155400, books: 1500 }, { level: 7, exp: 186600, books: 1800 }, { level: 8, exp: 217200, books: 2100 }, { level: 9, exp: 248400, books: 2400 }, { level: 10, exp: 279600, books: 2700 },
      ]),
      skill('fabian', 'Arsenal Commander', 'قائد الترسانة', "Increases Arsenal Token gain by 5% → 50%.", 'يزيد مكسب رموز الترسانة بنسبة 5% → 50%.', 10, 30, [{ level: 1, affinityLevel: 30 }], [
        { label: 'Token Gain', values: [5, 10, 15, 20, 25, 30, 35, 40, 45, 50] },
        { label: 'Power', values: [18000, 36000, 54000, 72000, 90000, 108000, 126000, 144000, 162000, 180000] },
      ], [
        { level: 1, exp: 0, books: 0 }, { level: 2, exp: 30600, books: 300 }, { level: 3, exp: 61800, books: 600 }, { level: 4, exp: 93000, books: 900 }, { level: 5, exp: 124200, books: 1200 }, { level: 6, exp: 155400, books: 1500 }, { level: 7, exp: 186600, books: 1800 }, { level: 8, exp: 217200, books: 2100 }, { level: 9, exp: 248400, books: 2400 }, { level: 10, exp: 279600, books: 2700 },
      ]),
      skill('fabian', 'War Prep', 'استعداد للحرب', "Increases rally capacity and troop deployment in Foundry Battle.", 'يزيد سعة الهجوم الجماعي ونشر القوات في معركة المسبك.', 10, 40, [{ level: 1, affinityLevel: 40 }], [
        { label: 'Rally Capacity', values: [5000, 10000, 15000, 20000, 25000, 30000, 35000, 40000, 45000, 50000] },
        { label: 'Power', values: [18000, 36000, 54000, 72000, 90000, 108000, 126000, 144000, 162000, 180000] },
      ], [
        { level: 1, exp: 0, books: 0 }, { level: 2, exp: 30600, books: 300 }, { level: 3, exp: 61800, books: 600 }, { level: 4, exp: 93000, books: 900 }, { level: 5, exp: 124200, books: 1200 }, { level: 6, exp: 155400, books: 1500 }, { level: 7, exp: 186600, books: 1800 }, { level: 8, exp: 217200, books: 2100 }, { level: 9, exp: 248400, books: 2400 }, { level: 10, exp: 279600, books: 2700 },
      ]),
    ],
    affinityLevels: affinityMilestones([12, 36, 72, 120, 180, 252, 336, 432, 540, 660]),
    totalSigilsTo100: 660,
    totalAffinityTo100: 854450,
    f2pRank: 7,
    f2pNote: 'Specialized. Only worth it if your alliance actively plays Foundry Battle or Tundra Hellfire.',
    isEstimated: true,
    f2pNoteAr: 'متخصص. يستحق ذلك فقط إذا كان تحالفك يلعب معركة المسبك أو نار التندرا الجهنمية بنشاط.',
  },
  {
    id: 'valeria',
    slug: 'valeria',
    name: 'Valeria',
    nameAr: 'فاليريا',
    title: 'High Marshal',
    titleAr: 'المارشال العالي',
    specialty: 'SvS Battle Phase',
    specialtyAr: 'مرحلة معركة SvS',
    generation: 2,
    unlockDay: 200,
    image: EXPERT_IMAGES.valeria,
    baseBonuses: [
      { stat: 'Troops Lethality', statKey: 'troops-lethality', value: 20, amount: 20, unit: 'percent' },
      { stat: 'Troops Health', statKey: 'troops-health', value: 20, amount: 20, unit: 'percent' },
    ],
    talent: talent('valeria', 'Sunfire Command', 'قيادة الناري', 'Increases State of Power combat and preparation bonuses.', 'يزيد مكافآت القتال والاستعداد في حالة القوة.', 11, [
      { label: 'Combat Boost', values: [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55] },
    ]),
    skills: [
      skill('valeria', 'SvS Tactics', 'تكتيكات SvS', "Increases troop stats in State of Power battles.", 'يزيد إحصائيات القوات في معارك حالة القوة.', 10, 10, [{ level: 1, affinityLevel: 10 }, { level: 5, affinityLevel: 30 }, { level: 8, affinityLevel: 50 }, { level: 10, affinityLevel: 70 }], [
        { label: 'Stat Boost', values: [5, 10, 15, 20, 25, 30, 35, 40, 45, 50] },
        { label: 'Power', values: [18000, 36000, 54000, 72000, 90000, 108000, 126000, 144000, 162000, 180000] },
      ], [
        { level: 1, exp: 0, books: 0 }, { level: 2, exp: 30600, books: 300 }, { level: 3, exp: 61800, books: 600 }, { level: 4, exp: 93000, books: 900 }, { level: 5, exp: 124200, books: 1200 }, { level: 6, exp: 155400, books: 1500 }, { level: 7, exp: 186600, books: 1800 }, { level: 8, exp: 217200, books: 2100 }, { level: 9, exp: 248400, books: 2400 }, { level: 10, exp: 279600, books: 2700 },
      ]),
      skill('valeria', 'Preparation Master', 'إتقان الاستعداد', "Increases State of Power preparation points.", 'يزيد نقاط الاستعداد في حالة القوة.', 10, 20, [{ level: 1, affinityLevel: 20 }, { level: 5, affinityLevel: 40 }, { level: 8, affinityLevel: 60 }, { level: 10, affinityLevel: 80 }], [
        { label: 'Prep Points', values: [5, 10, 15, 20, 25, 30, 35, 40, 45, 50] },
        { label: 'Power', values: [18000, 36000, 54000, 72000, 90000, 108000, 126000, 144000, 162000, 180000] },
      ], [
        { level: 1, exp: 0, books: 0 }, { level: 2, exp: 30600, books: 300 }, { level: 3, exp: 61800, books: 600 }, { level: 4, exp: 93000, books: 900 }, { level: 5, exp: 124200, books: 1200 }, { level: 6, exp: 155400, books: 1500 }, { level: 7, exp: 186600, books: 1800 }, { level: 8, exp: 217200, books: 2100 }, { level: 9, exp: 248400, books: 2400 }, { level: 10, exp: 279600, books: 2700 },
      ]),
      skill('valeria', 'Sunfire Token', 'رمز نار الشمس', "Increases Sunfire Token rewards by 5% → 50%.", 'يزيد مكافآت رموز نار الشمس بنسبة 5% → 50%.', 10, 30, [{ level: 1, affinityLevel: 30 }], [
        { label: 'Token Gain', values: [5, 10, 15, 20, 25, 30, 35, 40, 45, 50] },
        { label: 'Power', values: [18000, 36000, 54000, 72000, 90000, 108000, 126000, 144000, 162000, 180000] },
      ], [
        { level: 1, exp: 0, books: 0 }, { level: 2, exp: 30600, books: 300 }, { level: 3, exp: 61800, books: 600 }, { level: 4, exp: 93000, books: 900 }, { level: 5, exp: 124200, books: 1200 }, { level: 6, exp: 155400, books: 1500 }, { level: 7, exp: 186600, books: 1800 }, { level: 8, exp: 217200, books: 2100 }, { level: 9, exp: 248400, books: 2400 }, { level: 10, exp: 279600, books: 2700 },
      ]),
      skill('valeria', 'Rally Commander', 'قائد الهجوم الجماعي', "Increases rally capacity in State of Power.", 'يزيد سعة الهجوم الجماعي في حالة القوة.', 10, 40, [{ level: 1, affinityLevel: 40 }], [
        { label: 'Rally Capacity', values: [5000, 10000, 15000, 20000, 25000, 30000, 35000, 40000, 45000, 50000] },
        { label: 'Power', values: [18000, 36000, 54000, 72000, 90000, 108000, 126000, 144000, 162000, 180000] },
      ], [
        { level: 1, exp: 0, books: 0 }, { level: 2, exp: 30600, books: 300 }, { level: 3, exp: 61800, books: 600 }, { level: 4, exp: 93000, books: 900 }, { level: 5, exp: 124200, books: 1200 }, { level: 6, exp: 155400, books: 1500 }, { level: 7, exp: 186600, books: 1800 }, { level: 8, exp: 217200, books: 2100 }, { level: 9, exp: 248400, books: 2400 }, { level: 10, exp: 279600, books: 2700 },
      ]),
    ],
    affinityLevels: affinityMilestones([20, 60, 120, 200, 300, 420, 560, 720, 900, 1100]),
    totalSigilsTo100: 1100,
    totalAffinityTo100: 1571080,
    f2pRank: 6,
    f2pNote: 'High priority for competitive SvS players. Expensive but impactful.',
    isEstimated: true,
    f2pNoteAr: 'أولوية عالية للاعبين التنافسيين في SvS. مكلف لكنه مؤثّر.',
  },
  {
    id: 'ronne',
    slug: 'ronne',
    name: 'Ronne',
    nameAr: 'روني',
    title: 'Convoy Queen',
    titleAr: 'ملكة القافلة',
    specialty: 'Tundra Trade Route',
    specialtyAr: 'طريق تجارة التندرا',
    generation: 2,
    unlockDay: 230,
    image: EXPERT_IMAGES.ronne,
    baseBonuses: [
      { stat: 'Troops Attack', statKey: 'troops-attack', value: 15, amount: 15, unit: 'percent' },
      { stat: 'Troops Defense', statKey: 'troops-defense', value: 15, amount: 15, unit: 'percent' },
    ],
    talent: talent('ronne', 'Tundra Trade', 'تجارة التندرا', 'Increases Tundra Trade Route truck speed and cargo capacity.', 'يزيد سرعة وشحنة شاحنات طريق تجارة التندرا.', 11, [
      { label: 'Cargo Boost', values: [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55] },
    ]),
    skills: [
      skill('ronne', 'Convoy Protection', 'حماية القافلة', "Increases convoy combat stats in Tundra Trade Route.", 'يزيد إحصائيات قتال القافلة في طريق تجارة التندرا.', 10, 10, [{ level: 1, affinityLevel: 10 }, { level: 5, affinityLevel: 30 }, { level: 8, affinityLevel: 50 }, { level: 10, affinityLevel: 70 }], [
        { label: 'Combat Boost', values: [5, 10, 15, 20, 25, 30, 35, 40, 45, 50] },
        { label: 'Power', values: [18000, 36000, 54000, 72000, 90000, 108000, 126000, 144000, 162000, 180000] },
      ], [
        { level: 1, exp: 0, books: 0 }, { level: 2, exp: 30600, books: 300 }, { level: 3, exp: 61800, books: 600 }, { level: 4, exp: 93000, books: 900 }, { level: 5, exp: 124200, books: 1200 }, { level: 6, exp: 155400, books: 1500 }, { level: 7, exp: 186600, books: 1800 }, { level: 8, exp: 217200, books: 2100 }, { level: 9, exp: 248400, books: 2400 }, { level: 10, exp: 279600, books: 2700 },
      ]),
      skill('ronne', 'Faster Trucks', 'شاحنات أسرع', "Increases truck speed in Tundra Trade Route.", 'يزيد سرعة الشاحنات في طريق تجارة التندرا.', 10, 20, [{ level: 1, affinityLevel: 20 }, { level: 5, affinityLevel: 40 }, { level: 8, affinityLevel: 60 }, { level: 10, affinityLevel: 80 }], [
        { label: 'Speed Boost', values: [5, 10, 15, 20, 25, 30, 35, 40, 45, 50] },
        { label: 'Power', values: [18000, 36000, 54000, 72000, 90000, 108000, 126000, 144000, 162000, 180000] },
      ], [
        { level: 1, exp: 0, books: 0 }, { level: 2, exp: 30600, books: 300 }, { level: 3, exp: 61800, books: 600 }, { level: 4, exp: 93000, books: 900 }, { level: 5, exp: 124200, books: 1200 }, { level: 6, exp: 155400, books: 1500 }, { level: 7, exp: 186600, books: 1800 }, { level: 8, exp: 217200, books: 2100 }, { level: 9, exp: 248400, books: 2400 }, { level: 10, exp: 279600, books: 2700 },
      ]),
      skill('ronne', 'Extra Cargo', 'شحنة إضافية', "Increases cargo capacity and raid rewards in Tundra Trade Route.", 'يزيد سعة الشحنة ومكافآت الغارة في طريق تجارة التندرا.', 10, 30, [{ level: 1, affinityLevel: 30 }], [
        { label: 'Cargo Boost', values: [5, 10, 15, 20, 25, 30, 35, 40, 45, 50] },
        { label: 'Power', values: [18000, 36000, 54000, 72000, 90000, 108000, 126000, 144000, 162000, 180000] },
      ], [
        { level: 1, exp: 0, books: 0 }, { level: 2, exp: 30600, books: 300 }, { level: 3, exp: 61800, books: 600 }, { level: 4, exp: 93000, books: 900 }, { level: 5, exp: 124200, books: 1200 }, { level: 6, exp: 155400, books: 1500 }, { level: 7, exp: 186600, books: 1800 }, { level: 8, exp: 217200, books: 2100 }, { level: 9, exp: 248400, books: 2400 }, { level: 10, exp: 279600, books: 2700 },
      ]),
      skill('ronne', 'Trade Master', 'إتقان التجارة', "Increases Tundra Trade Route rally capacity.", 'يزيد سعة الهجوم الجماعي في طريق تجارة التندرا.', 10, 40, [{ level: 1, affinityLevel: 40 }], [
        { label: 'Rally Capacity', values: [5000, 10000, 15000, 20000, 25000, 30000, 35000, 40000, 45000, 50000] },
        { label: 'Power', values: [18000, 36000, 54000, 72000, 90000, 108000, 126000, 144000, 162000, 180000] },
      ], [
        { level: 1, exp: 0, books: 0 }, { level: 2, exp: 30600, books: 300 }, { level: 3, exp: 61800, books: 600 }, { level: 4, exp: 93000, books: 900 }, { level: 5, exp: 124200, books: 1200 }, { level: 6, exp: 155400, books: 1500 }, { level: 7, exp: 186600, books: 1800 }, { level: 8, exp: 217200, books: 2100 }, { level: 9, exp: 248400, books: 2400 }, { level: 10, exp: 279600, books: 2700 },
      ]),
    ],
    affinityLevels: affinityMilestones([8, 24, 48, 80, 120, 168, 224, 288, 360, 440]),
    totalSigilsTo100: 440,
    totalAffinityTo100: 513070,
    f2pRank: 9,
    f2pNote: 'Low priority for most players. Only develop if Trade Route rewards matter to you.',
    isEstimated: true,
    f2pNoteAr: 'أولوية منخفضة لمعظم اللاعبين. قم بالتطوير فقط إذا كانت مكافآت طريق التجارة تهمك.',
  },
  {
    id: 'kathy',
    slug: 'kathy',
    name: 'Kathy',
    nameAr: 'كاثي',
    title: 'Mining Specialist',
    titleAr: 'متخصص التعدين',
    specialty: 'Mining Specialist',
    specialtyAr: 'متخصص التعدين',
    generation: 3,
    unlockDay: 225,
    image: EXPERT_IMAGES.kathy,
    baseBonuses: [
      { stat: 'Troops Lethality', statKey: 'troops-lethality', value: 15, amount: 15, unit: 'percent' },
      { stat: 'Troops Health', statKey: 'troops-health', value: 15, amount: 15, unit: 'percent' },
    ],
    talent: talent('kathy', 'Mine Mastery', 'إتقان المنجم', 'Increases Frostfire Mine XP and Orichalcum rewards.', 'يزيد مكافآت XP والأوريكالكم في منجم الصقيع الناري.', 11, [
      { label: 'Mine Boost', values: [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55] },
    ]),
    skills: [
      skill('kathy', 'Mine Combat', 'قتال المنجم', "Increases troop stats in Frostfire Mine combat.", 'يزيد إحصائيات القوات في قتال منجم الصقيع الناري.', 10, 10, [{ level: 1, affinityLevel: 10 }, { level: 5, affinityLevel: 30 }, { level: 8, affinityLevel: 50 }, { level: 10, affinityLevel: 70 }], [
        { label: 'Stat Boost', values: [5, 10, 15, 20, 25, 30, 35, 40, 45, 50] },
        { label: 'Power', values: [18000, 36000, 54000, 72000, 90000, 108000, 126000, 144000, 162000, 180000] },
      ], [
        { level: 1, exp: 0, books: 0 }, { level: 2, exp: 30600, books: 300 }, { level: 3, exp: 61800, books: 600 }, { level: 4, exp: 93000, books: 900 }, { level: 5, exp: 124200, books: 1200 }, { level: 6, exp: 155400, books: 1500 }, { level: 7, exp: 186600, books: 1800 }, { level: 8, exp: 217200, books: 2100 }, { level: 9, exp: 248400, books: 2400 }, { level: 10, exp: 279600, books: 2700 },
      ]),
      skill('kathy', 'Orichalcum Gain', 'مكسب الأوريكالكم', "Increases Orichalcum rewards from Frostfire Mine.", 'يزيد مكافآت الأوريكالكم من منجم الصقيع الناري.', 10, 20, [{ level: 1, affinityLevel: 20 }, { level: 5, affinityLevel: 40 }, { level: 8, affinityLevel: 60 }, { level: 10, affinityLevel: 80 }], [
        { label: 'Ore Gain', values: [5, 10, 15, 20, 25, 30, 35, 40, 45, 50] },
        { label: 'Power', values: [18000, 36000, 54000, 72000, 90000, 108000, 126000, 144000, 162000, 180000] },
      ], [
        { level: 1, exp: 0, books: 0 }, { level: 2, exp: 30600, books: 300 }, { level: 3, exp: 61800, books: 600 }, { level: 4, exp: 93000, books: 900 }, { level: 5, exp: 124200, books: 1200 }, { level: 6, exp: 155400, books: 1500 }, { level: 7, exp: 186600, books: 1800 }, { level: 8, exp: 217200, books: 2100 }, { level: 9, exp: 248400, books: 2400 }, { level: 10, exp: 279600, books: 2700 },
      ]),
      skill('kathy', 'Charm Materials', 'مواد التعويذة', "Increases Charm material rewards from Frostfire Mine.", 'يزيد مكافآت مواد التعويذة من منجم الصقيع الناري.', 10, 30, [{ level: 1, affinityLevel: 30 }], [
        { label: 'Material Gain', values: [5, 10, 15, 20, 25, 30, 35, 40, 45, 50] },
        { label: 'Power', values: [18000, 36000, 54000, 72000, 90000, 108000, 126000, 144000, 162000, 180000] },
      ], [
        { level: 1, exp: 0, books: 0 }, { level: 2, exp: 30600, books: 300 }, { level: 3, exp: 61800, books: 600 }, { level: 4, exp: 93000, books: 900 }, { level: 5, exp: 124200, books: 1200 }, { level: 6, exp: 155400, books: 1500 }, { level: 7, exp: 186600, books: 1800 }, { level: 8, exp: 217200, books: 2100 }, { level: 9, exp: 248400, books: 2400 }, { level: 10, exp: 279600, books: 2700 },
      ]),
      skill('kathy', 'Mine Patrol', 'دورية المنجم', "Increases Mine Patrol rewards and attempts.", 'يزيد مكافآت ومحاولات دورية المنجم.', 10, 40, [{ level: 1, affinityLevel: 40 }], [
        { label: 'Patrol Boost', values: [5, 10, 15, 20, 25, 30, 35, 40, 45, 50] },
        { label: 'Power', values: [18000, 36000, 54000, 72000, 90000, 108000, 126000, 144000, 162000, 180000] },
      ], [
        { level: 1, exp: 0, books: 0 }, { level: 2, exp: 30600, books: 300 }, { level: 3, exp: 61800, books: 600 }, { level: 4, exp: 93000, books: 900 }, { level: 5, exp: 124200, books: 1200 }, { level: 6, exp: 155400, books: 1500 }, { level: 7, exp: 186600, books: 1800 }, { level: 8, exp: 217200, books: 2100 }, { level: 9, exp: 248400, books: 2400 }, { level: 10, exp: 279600, books: 2700 },
      ]),
    ],
    affinityLevels: affinityMilestones([10, 30, 60, 100, 150, 210, 280, 360, 450, 550]),
    totalSigilsTo100: 550,
    totalAffinityTo100: 769270,
    f2pRank: 7,
    f2pNote: 'Specialized. Prioritize when Frostfire Mine and Charm materials matter.',
    isEstimated: true,
    f2pNoteAr: 'متخصص. أعط الأولوية عندما تكون منجم الصقيع الناري ومواد التعويذة مهمة.',
  },
  {
    id: 'gareth',
    slug: 'gareth',
    name: 'Gareth',
    nameAr: 'غاريث',
    title: 'Ironthorn Chief',
    titleAr: 'رئيس الشوك الحديدي',
    specialty: 'Troop Survivability',
    specialtyAr: 'قدرة القوات على البقاء',
    generation: 3,
    unlockDay: 270,
    image: EXPERT_IMAGES.gareth,
    baseBonuses: [
      { stat: 'Troops Lethality', statKey: 'troops-lethality', value: 30, amount: 30, unit: 'percent' },
      { stat: 'Troops Health', statKey: 'troops-health', value: 30, amount: 30, unit: 'percent' },
    ],
    talent: talent('gareth', 'Iron Defense', 'الدفاع الحديدي', 'Increases Infirmary capacity and troop Defense and Health.', 'يزيد سعة المشفى الميداني ودفاع وصحة القوات.', 11, [
      { label: 'Defense Boost', values: [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55] },
    ]),
    skills: [
      skill('gareth', 'Troop Training', 'تدريب القوات', "Increases daily troop training rewards.", 'يزيد مكافآت تدريب القوات اليومية.', 10, 10, [{ level: 1, affinityLevel: 10 }, { level: 5, affinityLevel: 30 }, { level: 8, affinityLevel: 50 }, { level: 10, affinityLevel: 70 }], [
        { label: 'Training Boost', values: [5, 10, 15, 20, 25, 30, 35, 40, 45, 50] },
        { label: 'Power', values: [18000, 36000, 54000, 72000, 90000, 108000, 126000, 144000, 162000, 180000] },
      ], [
        { level: 1, exp: 0, books: 0 }, { level: 2, exp: 30600, books: 300 }, { level: 3, exp: 61800, books: 600 }, { level: 4, exp: 93000, books: 900 }, { level: 5, exp: 124200, books: 1200 }, { level: 6, exp: 155400, books: 1500 }, { level: 7, exp: 186600, books: 1800 }, { level: 8, exp: 217200, books: 2100 }, { level: 9, exp: 248400, books: 2400 }, { level: 10, exp: 279600, books: 2700 },
      ]),
      skill('gareth', 'Healing Speed', 'سرعة الشفاء', "Increases healing speed in the Infirmary.", 'يزيد سرعة الشفاء في المشفى الميداني.', 10, 20, [{ level: 1, affinityLevel: 20 }, { level: 5, affinityLevel: 40 }, { level: 8, affinityLevel: 60 }, { level: 10, affinityLevel: 80 }], [
        { label: 'Healing Boost', values: [5, 10, 15, 20, 25, 30, 35, 40, 45, 50] },
        { label: 'Power', values: [18000, 36000, 54000, 72000, 90000, 108000, 126000, 144000, 162000, 180000] },
      ], [
        { level: 1, exp: 0, books: 0 }, { level: 2, exp: 30600, books: 300 }, { level: 3, exp: 61800, books: 600 }, { level: 4, exp: 93000, books: 900 }, { level: 5, exp: 124200, books: 1200 }, { level: 6, exp: 155400, books: 1500 }, { level: 7, exp: 186600, books: 1800 }, { level: 8, exp: 217200, books: 2100 }, { level: 9, exp: 248400, books: 2400 }, { level: 10, exp: 279600, books: 2700 },
      ]),
      skill('gareth', 'Troop Durability', 'متانة القوات', "Increases troop Defense and Health by 5% → 50%.", 'يزيد دفاع وصحة القوات بنسبة 5% → 50%.', 10, 30, [{ level: 1, affinityLevel: 30 }], [
        { label: 'Durability Boost', values: [5, 10, 15, 20, 25, 30, 35, 40, 45, 50] },
        { label: 'Power', values: [18000, 36000, 54000, 72000, 90000, 108000, 126000, 144000, 162000, 180000] },
      ], [
        { level: 1, exp: 0, books: 0 }, { level: 2, exp: 30600, books: 300 }, { level: 3, exp: 61800, books: 600 }, { level: 4, exp: 93000, books: 900 }, { level: 5, exp: 124200, books: 1200 }, { level: 6, exp: 155400, books: 1500 }, { level: 7, exp: 186600, books: 1800 }, { level: 8, exp: 217200, books: 2100 }, { level: 9, exp: 248400, books: 2400 }, { level: 10, exp: 279600, books: 2700 },
      ]),
      skill('gareth', 'Infirmary Capacity', 'سعة المشفى الميداني', "Increases Infirmary capacity by 5% → 50%.", 'يزيد سعة المشفى الميداني بنسبة 5% → 50%.', 10, 40, [{ level: 1, affinityLevel: 40 }], [
        { label: 'Capacity Boost', values: [5, 10, 15, 20, 25, 30, 35, 40, 45, 50] },
        { label: 'Power', values: [18000, 36000, 54000, 72000, 90000, 108000, 126000, 144000, 162000, 180000] },
      ], [
        { level: 1, exp: 0, books: 0 }, { level: 2, exp: 30600, books: 300 }, { level: 3, exp: 61800, books: 600 }, { level: 4, exp: 93000, books: 900 }, { level: 5, exp: 124200, books: 1200 }, { level: 6, exp: 155400, books: 1500 }, { level: 7, exp: 186600, books: 1800 }, { level: 8, exp: 217200, books: 2100 }, { level: 9, exp: 248400, books: 2400 }, { level: 10, exp: 279600, books: 2700 },
      ]),
    ],
    affinityLevels: affinityMilestones([30, 90, 210, 390, 630, 930, 1290, 1710, 2190, 2730]),
    totalSigilsTo100: 2730,
    totalAffinityTo100: 2561350,
    f2pRank: 10,
    f2pNote: 'Most expensive expert overall. Early training skill has value, but major skills need long-term investment.',
    isEstimated: true,
    f2pNoteAr: 'أغلى خبير بشكل عام. مهارة التدريب المبكرة لها قيمة، لكن المهارات الرئيسية تحتاج استثمار طويل الأمد.',
  },
  {
    id: 'justus',
    slug: 'justus',
    name: 'Justus',
    nameAr: 'جاستس',
    title: 'Royal Counselor',
    titleAr: 'المستشار الملكي',
    specialty: 'Expert Growth',
    specialtyAr: 'نمو الخبراء',
    generation: 3,
    unlockDay: 360,
    image: EXPERT_IMAGES.justus,
    baseBonuses: [
      { stat: 'Troops Attack', statKey: 'troops-attack', value: 15, amount: 15, unit: 'percent' },
      { stat: 'Troops Defense', statKey: 'troops-defense', value: 15, amount: 15, unit: 'percent' },
    ],
    talent: talent('justus', 'Former Glory', 'المجد السابق', 'Dynasty Honor Chests contain more Expert growth materials.', 'تحتوي صناديق شرف السلالة على مواد نمو خبراء أكثر.', 11, [
      { label: 'Material Boost', values: [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55] },
    ]),
    skills: [
      skill('justus', 'Glorious Gains', 'مكاسب مجيدة', "Increases Dynasty Honor Chest rewards from Exploration, beast rallies and Trek Encounters.", 'يزيد مكافآت صناديق شرف السلالة من الاستكشاف وهجمات الوحوش ومقابلات التريك.', 10, 10, [{ level: 1, affinityLevel: 10 }, { level: 5, affinityLevel: 30 }, { level: 8, affinityLevel: 50 }, { level: 10, affinityLevel: 70 }], [
        { label: 'Reward Boost', values: [5, 10, 15, 20, 25, 30, 35, 40, 45, 50] },
        { label: 'Power', values: [18000, 36000, 54000, 72000, 90000, 108000, 126000, 144000, 162000, 180000] },
      ], [
        { level: 1, exp: 0, books: 0 }, { level: 2, exp: 30600, books: 300 }, { level: 3, exp: 61800, books: 600 }, { level: 4, exp: 93000, books: 900 }, { level: 5, exp: 124200, books: 1200 }, { level: 6, exp: 155400, books: 1500 }, { level: 7, exp: 186600, books: 1800 }, { level: 8, exp: 217200, books: 2100 }, { level: 9, exp: 248400, books: 2400 }, { level: 10, exp: 279600, books: 2700 },
      ]),
      skill('justus', 'Treasure Seeker', 'باحث عن الكنوز', "Increases Labyrinth Raid rewards.", 'يزيد مكافآت غارة المتاهة.', 10, 20, [{ level: 1, affinityLevel: 20 }, { level: 5, affinityLevel: 40 }, { level: 8, affinityLevel: 60 }, { level: 10, affinityLevel: 80 }], [
        { label: 'Reward Boost', values: [5, 10, 15, 20, 25, 30, 35, 40, 45, 50] },
        { label: 'Power', values: [18000, 36000, 54000, 72000, 90000, 108000, 126000, 144000, 162000, 180000] },
      ], [
        { level: 1, exp: 0, books: 0 }, { level: 2, exp: 30600, books: 300 }, { level: 3, exp: 61800, books: 600 }, { level: 4, exp: 93000, books: 900 }, { level: 5, exp: 124200, books: 1200 }, { level: 6, exp: 155400, books: 1500 }, { level: 7, exp: 186600, books: 1800 }, { level: 8, exp: 217200, books: 2100 }, { level: 9, exp: 248400, books: 2400 }, { level: 10, exp: 279600, books: 2700 },
      ]),
      skill('justus', 'Master Diplomat', 'دبلوماسي ماهر', "Increases Pet Adventure attempts and rewards.", 'يزيد محاولات ومكافآت مغامرات الحيوانات الأليفة.', 10, 30, [{ level: 1, affinityLevel: 30 }], [
        { label: 'Adventure Boost', values: [5, 10, 15, 20, 25, 30, 35, 40, 45, 50] },
        { label: 'Power', values: [18000, 36000, 54000, 72000, 90000, 108000, 126000, 144000, 162000, 180000] },
      ], [
        { level: 1, exp: 0, books: 0 }, { level: 2, exp: 30600, books: 300 }, { level: 3, exp: 61800, books: 600 }, { level: 4, exp: 93000, books: 900 }, { level: 5, exp: 124200, books: 1200 }, { level: 6, exp: 155400, books: 1500 }, { level: 7, exp: 186600, books: 1800 }, { level: 8, exp: 217200, books: 2100 }, { level: 9, exp: 248400, books: 2400 }, { level: 10, exp: 279600, books: 2700 },
      ]),
      skill('justus', 'Fortune Wayfarer', 'مسافر الحظ', "Increases Dynasty Honor Chest drop rates for Expert Sigils and Books of Knowledge.", 'يزيد معدلات إسقاط صناديق شرف السلالة لسيغيل الخبراء وكتب المعرفة.', 10, 40, [{ level: 1, affinityLevel: 40 }], [
        { label: 'Drop Rate', values: [5, 10, 15, 20, 25, 30, 35, 40, 45, 50] },
        { label: 'Power', values: [18000, 36000, 54000, 72000, 90000, 108000, 126000, 144000, 162000, 180000] },
      ], [
        { level: 1, exp: 0, books: 0 }, { level: 2, exp: 30600, books: 300 }, { level: 3, exp: 61800, books: 600 }, { level: 4, exp: 93000, books: 900 }, { level: 5, exp: 124200, books: 1200 }, { level: 6, exp: 155400, books: 1500 }, { level: 7, exp: 186600, books: 1800 }, { level: 8, exp: 217200, books: 2100 }, { level: 9, exp: 248400, books: 2400 }, { level: 10, exp: 279600, books: 2700 },
      ]),
    ],
    affinityLevels: affinityMilestones([8, 24, 48, 80, 120, 168, 224, 288, 360, 440]),
    totalSigilsTo100: 440,
    totalAffinityTo100: 513070,
    f2pRank: 5,
    f2pNote: 'Good value for F2P. His chests feed your other experts and he needs only 440 sigils to max.',
    isEstimated: true,
    f2pNoteAr: 'قيمة جيدة للاعب المجاني. صناديقها تغذي خبراءك الآخرين وتحتاج فقط 440 سيغيل للوصول إلى الحد الأقصى.',
  },
];

export const EXPERT_SPECIALTIES: Record<ExpertSpecialty, { label: string; labelAr: string }> = {
  'Bear Hunt': { label: 'Bear Hunt', labelAr: 'صيد الدببة' },
  'City Economy': { label: 'City Economy', labelAr: 'اقتصاد المدينة' },
  'Arena': { label: 'Arena', labelAr: 'الساحة' },
  'PvP/Military': { label: 'PvP / Military', labelAr: 'PvP / عسكري' },
  'Alliance Events': { label: 'Alliance Events', labelAr: 'فعاليات التحالف' },
  'Foundry Battle': { label: 'Foundry Battle', labelAr: 'معركة المسبك' },
  'SvS Battle Phase': { label: 'SvS Battle Phase', labelAr: 'مرحلة معركة SvS' },
  'Tundra Trade Route': { label: 'Tundra Trade Route', labelAr: 'طريق تجارة التندرا' },
  'Mining Specialist': { label: 'Mining Specialist', labelAr: 'متخصص التعدين' },
  'Troop Survivability': { label: 'Troop Survivability', labelAr: 'قدرة القوات على البقاء' },
  'Expert Growth': { label: 'Expert Growth', labelAr: 'نمو الخبراء' },
};

export const EXPERT_GENERATIONS: { gen: number; label: string; labelAr: string; day: number }[] = [
  { gen: 1, label: 'Generation 1', labelAr: 'الجيل 1', day: 120 },
  { gen: 2, label: 'Generation 2', labelAr: 'الجيل 2', day: 200 },
  { gen: 3, label: 'Generation 3', labelAr: 'الجيل 3', day: 230 },
];

export const EXPERT_UNLOCK_NOTE_AR = 'نظام الخبراء يبدأ بالظهور عند وصول عمر المقاطعة إلى 120 يومًا تقريبًا. لا يظهر جميع الخبراء في نفس اليوم — يظهر كل خبير حسب عمر المقاطعة والتحديثات.';
export const EXPERT_UNLOCK_NOTE_EN = 'The Expert System starts appearing when your state reaches approximately day 120. Not all experts appear on the same day — each expert unlocks based on state age and updates.';
