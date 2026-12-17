import { Link, useParams } from 'react-router-dom';
import { useState } from 'react';
import Layout from '../components/layout/Layout';
import HeroCard from '../components/heroes/HeroCard';
import GameImage from '../components/ui/GameImage';
import { HERO_PORTRAITS, EVENT_IMAGES, PET_IMAGES, BUILDING_IMAGES, CHIEF_GEAR_BY_SLOT_RARITY, HERO_GEAR_IMAGES } from '../data/imageMap';
import { HEROES } from '../data/heroes';
import { EVENTS } from '../data/events';
import { COMBAT_PLANS } from '../data/combatPlans';
import { GENERATIONS } from '../data/generations';
import {
  EVENT_LIB, PETS_LIB, TROOPS_LIB, BUILDINGS_LIB, RESEARCH_LIB,
  EXPERTS_LIB, CHIEF_GEAR_SLOTS, CHARM_SLOTS, HERO_GEAR_SLOTS,
} from '../data/sections';
import { BATTLE_TYPES, TROOP_CLASSES, RARITIES } from '../constants';
import { useLang } from '../i18n';
import type { ReactNode } from 'react';

const TITLES: Record<string, { ar: string; en: string }> = {
  'hero-skills': { ar: 'مهارات الأبطال', en: 'Hero Skills' },
  'hero-stats': { ar: 'إحصائيات الأبطال', en: 'Hero Stats' },
  'hero-uses': { ar: 'استخدامات الأبطال', en: 'Hero Uses' },
  formations: { ar: 'التشكيلات والحشود', en: 'Formations & Rallies' },
  'events-alliance': { ar: 'فعاليات التحالف', en: 'Alliance Events' },
  'events-solo': { ar: 'الفعاليات الفردية', en: 'Solo Events' },
  'events-seasonal': { ar: 'فعاليات المواسم والعطلات', en: 'Seasonal & Holiday Events' },
  'events-svs': { ar: 'فعاليات SVS', en: 'SVS Events' },
  'events-tips': { ar: 'شرح الفعاليات والنصائح', en: 'Event Guides & Tips' },
  pets: { ar: 'الحيوانات الأليفة — المهارات والتطوير', en: 'Pets — Skills & Growth' },
  'pets-guide': { ar: 'أفضل استخدامات الحيوانات الأليفة', en: 'Best Pet Uses' },
  buildings: { ar: 'المباني ومتطلبات التطوير', en: 'Buildings & Requirements' },
  research: { ar: 'الأبحاث والتقنيات', en: 'Research & Technologies' },
  troops: { ar: 'الجيش — الأنواع والمستويات', en: 'Army — Types & Levels' },
  chief: { ar: 'الحاكم والعتاد والتمائم', en: 'Chief, Gear & Charms' },
  experts: { ar: 'الخبراء', en: 'Experts' },
  svs: { ar: 'حرب الولايات SVS', en: 'SVS — State vs State' },
  guides: { ar: 'الأدلة والنصائح الشائعة', en: 'Guides & Common Tips' },
};

const CAT_AR: Record<string, string> = { alliance: 'تحالف', solo: 'فردية', holiday: 'عطلة/موسم', rookie: 'مبتدئين' };

// Arabic category labels for dataset categories (UI translation of structural
// category values only — item/research names themselves are NOT translated here).
const CATEGORY_AR: Record<string, string> = {
  Battle: 'القتال', Economy: 'الاقتصاد', Growth: 'النمو والتطوير',
  'Hero Items': 'عناصر الأبطال', Event: 'الفعاليات', Chest: 'الصناديق',
  Resources: 'الموارد', Furniture: 'الأثاث', Others: 'أخرى', Buff: 'التعزيزات',
  Speedups: 'التسريعات', Experts: 'الخبراء', Military: 'المباني العسكرية',
  Entertainment: 'مباني الترفيه', 'Inner City': 'مباني المدينة الداخلية',
  'Chief Material': 'مواد الحاكم', Pet: 'الحيوانات الأليفة',
  Teleporter: 'أدوات الانتقال', 'Fire Crystal': 'بلور النار',
  'Hero Gear Material': 'مواد عتاد الأبطال',
};
function categoryLabel(cat: string | null | undefined, arMode: boolean): string {
  if (!cat) return '—';
  if (!arMode) return cat;
  const t11 = cat.match(/^T(11|12) (Infantry|Lancer|Marksman)$/);
  if (t11) return `المستوى ${t11[1]} — ${TROOP_CLASSES[t11[2].toLowerCase()]?.labelAr ?? t11[2]}`;
  return CATEGORY_AR[cat] ?? cat;
}

const COST_AR: Record<string, string> = { meat: 'لحم', wood: 'خشب', coal: 'فحم', iron: 'حديد' };

// Community Arabic names for gear slots (common nouns used by Arabic players).
// These are COMMUNITY terms, not official in-game names — labelled as such in UI.
const COMMUNITY_SLOT_AR: Record<string, string> = {
  Cap: 'قبعة', Watch: 'ساعة يد', Coat: 'معطف', Pants: 'سروال', Ring: 'خاتم', Weapon: 'سلاح',
  Goggles: 'نظارات', Gloves: 'قفازات', Belt: 'حزام', Boots: 'حذاء',
};

// Practical intro per section: `doc` = what the documented data on this page is;
// `tips` = community strategy guidance (labelled as such in the UI, never as facts).
const INTROS: Record<string, { docAr: string; docEn: string; tipsAr: string[]; tipsEn: string[] }> = {
  'hero-skills': {
    docAr: 'مهارات كل بطل مقسمة إلى ثلاث مجموعات: الاستكشاف (تُستخدم في طور الاستكشاف)، البعثة/المسيرة (تُستخدم عند إرسال المسيرات)، والموهبة. الاسم الإنجليزي يظهر بجوار العربي حتى يمكنك مطابقة المهارة داخل اللعبة.',
    docEn: 'Each hero\'s skills split into Exploration, Expedition/March and Talent groups. The English name sits next to the Arabic one so you can match the skill in-game.',
    tipsAr: ['اقرأ وصف كل مهارة قبل التطوير: المهارة النشطة تغيّر نتيجة المعركة مباشرة، والسلبية تعمل باستمرار.', 'رتّب أولوية تطوير المهارات حسب دور البطل (هجوم جماعي، حامية، استكشاف) لا حسب الاسم.'],
    tipsEn: ['Read every skill description before upgrading: active skills change battles directly, passive ones work continuously.', 'Prioritize skills by the hero\'s role (rally, garrison, exploration), not by name.'],
  },
  'hero-stats': {
    docAr: 'جدول موثّق بالجيل والندرة وفئة القوات وعدد المهارات وضرر الاستكشاف كما في بيانات الموقع. الإحصائيات القتالية الكاملة لكل بطل تجدها في صفحته الخاصة.',
    docEn: 'Documented table: generation, rarity, troop class, skill count and exploration damage from site data. Full combat stats live on each hero\'s own page.',
    tipsAr: ['قارن الأبطال داخل نفس الجيل وفئة القوات — المقارنة عبر الأجيال مضلّلة لأن الأحدث أقوى عادة.'],
    tipsEn: ['Compare heroes within the same generation and troop class — cross-generation comparisons mislead because newer heroes are usually stronger.'],
  },
  'hero-uses': {
    docAr: 'الأبطال مجمّعون حسب فئة القوات (مشاة، رماح، رماة). افتح بطاقة أي بطل لترى مهاراته وتقييمه وأفضل مسيراته.',
    docEn: 'Heroes grouped by troop class (infantry, lancer, marksman). Open any hero card for skills, ratings and best marches.',
    tipsAr: ['ابنِ نواة متوازنة: بطل مشاة قوي في المقدمة، وضرر رماح/رماة خلفه.', 'أبطال الاقتصاد (جمع الخشب والحديد واللحم والفحم والطاقة) وظيفتهم خارج المعارك — لا تهدر تطويرهم القتالي.'],
    tipsEn: ['Build a balanced core: a strong infantry frontline with lancer/marksman damage behind it.', 'Economic heroes (wood, iron, meat, coal, energy gathering) serve outside battles — don\'t waste combat upgrades on them.'],
  },
  formations: {
    docAr: 'خطط قتال مجمّعة من بيانات الموقع مع نسبة المشاة/الرماح/الرماة والأبطال الموصى بهم لكل خطة.',
    docEn: 'Combat plans grouped from site data, each with its infantry/lancer/marksman ratio and recommended heroes.',
    tipsAr: ['النسبة في الخطة نقطة بداية: عدّلها حسب قوات العدو (رماة العدو تعاقبهم الرماح غالبًا).', 'لا ترسل مسيرة كاملة بلا مشاة في المقدمة في المعارك الكبيرة.'],
    tipsEn: ['Treat plan ratios as a starting point: adjust against the enemy army (lancers punish enemy marksmen).', 'Never send a full march without an infantry frontline in large battles.'],
  },
  'events-alliance': {
    docAr: 'فعاليات تُنسب نقاطها للتحالف كاملًا أو تتطلب تنسيق أعضاء التحالف، مع تصنيف المصدر ووصف كل فعالية.',
    docEn: 'Events whose points count for the whole alliance or need member coordination, with source category and description.',
    tipsAr: ['وزّع المهام داخل التحالف قبل بدء الفعالية (بناء، جمع، قتال) لتجنب تكرار الجهد.', 'تابع ترتيب التحالف لا نقاطك الفردية فقط في هذه الفعاليات.'],
    tipsEn: ['Assign roles inside the alliance before the event starts (building, gathering, combat) to avoid duplicated effort.', 'Watch the alliance rank, not only your personal points, in these events.'],
  },
  'events-solo': {
    docAr: 'فعاليات فردية تُقيَّم بنقاطك الشخصية ومكافآتها تُصرف لك مباشرة. التصنيف والجدولة من مصدر البيانات.',
    docEn: 'Solo events scored on your personal points with rewards paid directly to you. Category and schedule from the dataset.',
    tipsAr: ['ادّخر التسريعات والموارد لبداية الفعالية الفردية لتحصد مراحل النقاط الأولى مبكرًا.', 'لا تنفق الجواهر على مراحل متأخرة إلا إذا كان الترتيب العام يستحق.'],
    tipsEn: ['Save speedups and resources for the start of a solo event to clear early point stages.', 'Don\'t spend gems on late stages unless the overall ranking is worth it.'],
  },
  'events-seasonal': {
    docAr: 'فعاليات موسمية وعطلات تتكرر في مواسم محددة. أسماء بعضها عربية موثقة من الويكي الرسمي وبعضها من بيانات الموقع.',
    docEn: 'Seasonal and holiday events that repeat in set seasons. Some Arabic names are wiki-verified, others come from site data.',
    tipsAr: ['تحقق من أيام الفعالية قبل إنفاق أي موارد، فبعضها أيام قليلة فقط.'],
    tipsEn: ['Check the event days before spending anything — some run for only a few days.'],
  },
  'events-svs': {
    docAr: 'فعاليات مرتبطة بحرب الولايات SVS (مقاطعة القوة State of Power). التفاصيل الكاملة في صفحة الفعالية ودليل SVS.',
    docEn: 'Events tied to SVS (State of Power). Full details on the event page and in the SVS guide.',
    tipsAr: ['راجع دليل SVS قبل يوم المعركة: التحضير والنقاط أهم من القتال العشوائي.'],
    tipsEn: ['Read the SVS guide before battle day: preparation and points beat random fighting.'],
  },
  'events-tips': {
    docAr: 'نصائح عملية لكل فعالية من صفحات الفعاليات في الموقع (أول 3 نصائح من كل فعالية).',
    docEn: 'Practical tips per event, taken from the site\'s event pages (first 3 tips of each).',
    tipsAr: ['هذه نصائح مجتمعية للعب، وليست جزءًا من بيانات اللعبة الموثقة. طبّقها حسب رصيدك وأهدافك.'],
    tipsEn: ['These are community gameplay tips, not documented game data. Apply them to your resources and goals.'],
  },
  pets: {
    docAr: 'قائمة الحيوانات الأليفة مع الندرة وأقصى مستوى ومهارة كل حيوان من مجموعة البيانات. الأسماء العربية الموثقة تُعرض أولًا.',
    docEn: 'Pet list with rarity, max level and each pet\'s skill from the dataset. Verified Arabic names are shown first.',
    tipsAr: ['فعّل مهارات القتال (زيادة الهجوم/الدفاع/سعة المسيرة) قبل المعركة مباشرة حتى لا تهدر مدتها.', 'طوّر حيوانات الدعم (تقليل وقت البناء وطاقة الحاكم) لأنها تعمل باستمرار.', 'ادّخر طعام الحيوانات للحيوانات التي تستخدمها فعليًا في الحرب أو الاقتصاد.'],
    tipsEn: ['Activate combat pet skills (attack/defense/march capacity) right before battle so their duration isn\'t wasted.', 'Level support pets (build-time and chief-energy refunds) because they work continuously.', 'Save pet food for pets you actually use in war or economy.'],
  },
  'pets-guide': {
    docAr: 'نفس بيانات الحيوانات (ندرة، مستوى أقصى، مهارة) مركّزة على الاستخدام. الدليل النصي الكامل في صفحة الحيوانات الأليفة.',
    docEn: 'The same pet data (rarity, max level, skill) focused on usage. The full written guide is on the Pets page.',
    tipsAr: ['لحشد الدببة: ضرر الرماة أولًا — فعّل حيوانات زيادة الضرر والسعة قبل فتح الحشد.', 'لقائد الحشد: حيوان زيادة سعة الحشد يرفع عدد المنضمين المسموح.'],
    tipsEn: ['Bear hunt: marksman damage first — activate damage and capacity pets before opening the rally.', 'Rally leaders: the rally-capacity pet raises how many can join.'],
  },
  buildings: {
    docAr: 'جدول بالمباني وفئتها وأقصى مستوى وعدد مستوياتها من مجموعة البيانات. الأسماء العربية الموثقة من الويكي الرسمي تُعرض حيث توفرت.',
    docEn: 'Buildings table with category, max level and level count from the dataset. Verified Arabic names from the official wiki are shown where available.',
    tipsAr: ['الفرن (Furnace) يفتح معظم المباني — طوّره أولًا ولا تؤخره.', 'رتّب التطوير حسب فائدة المبنى المباشرة (إنتاج، تدريب، أبحاث) لا حسب الشكل.'],
    tipsEn: ['The Furnace unlocks most buildings — upgrade it first and don\'t delay it.', 'Order upgrades by direct benefit (production, training, research), not by appearance.'],
  },
  research: {
    docAr: 'الأبحاث مجمّعة حسب الفئة مع عدد مستويات كل بحث. الأسماء العربية للبحوث الظاهرة موثقة من الويكي الرسمي العربي؛ ما لم يُوثّق يبقى بالإنجليزية مع حالته «تحتاج مراجعة».',
    docEn: 'Research grouped by category with each research\'s level count. Arabic names shown are verified from the official wiki; unverified ones stay English with "needs-review" status.',
    tipsAr: ['أولوية شائعة: أبحاث الاقتصاد والبناء لزيادة الإنتاج، ثم أبحاث القتال (هجوم/دفاع/صحة)، ثم أبحاث القوات المتقدمة.', 'لا توزّع النقاط على كل الفروع: ركّز على فرع واحد حتى النهاية.'],
    tipsEn: ['Common priority: economy/building research for production, then combat research (attack/defense/health), then advanced troop research.', 'Don\'t spread points across every branch: finish one branch at a time.'],
  },
  troops: {
    docAr: 'جداول موثقة لكل فئة قوات: القوة، مستوى معسكر التدريب الذي يفتح كل مستوى، زمن التدريب، والتكلفة الأساسية (لحم/خشب/فحم/حديد).',
    docEn: 'Documented tables per troop type: power, the training-camp level that unlocks each tier, training time and base cost (meat/wood/coal/iron).',
    tipsAr: ['المشاة في المقدمة (صحة عالية)، الرماح تعاقب الرماة بسرعتها، الرماة ضرر بعيد خلف الخط.', 'درّب بكمية كافية قبل الحروب: خسارة المسيرة بأكملها أسوأ من التراجع المبكر.'],
    tipsEn: ['Infantry hold the front (high health), lancers punish marksmen with speed, marksmen deal ranged damage from behind.', 'Train enough troops before wars: losing the whole march is worse than retreating early.'],
  },
  chief: {
    docAr: 'فتحات عتاد الحاكم الست مع ندراتها، وفئات تمائم الحاكم، وفتحات عتاد الأبطال الأربع. الأسماء العربية لقطع العتاد أسماء مجتمعية متداولة (ليست رسمية).',
    docEn: 'The six chief-gear slots with their rarities, chief charm groups and the four hero-gear slots. Arabic gear-slot names are common community terms (not official).',
    tipsAr: ['املأ فتحات التمائم الـ18 ولا تترك أي فتحات فارغة.', 'ركّز العتاد الذهبي على 3 أبطال أساسيين (مشاة/رماح/رماة) بدل توزيعه على الجميع.', 'طبّق خامات التطوير خلال أحداث التطوير لمكافآت إضافية.'],
    tipsEn: ['Fill all 18 charm slots — never leave slots empty.', 'Concentrate gold gear on 3 core heroes (infantry/lancer/marksman) instead of spreading it.', 'Spend upgrade materials during development events for extra rewards.'],
  },
  experts: {
    docAr: 'قائمة الخبراء مع تخصصاتهم ومهاراتهم من مجموعة البيانات.',
    docEn: 'Experts list with specialties and skills from the dataset.',
    tipsAr: ['عيّن الخبير صاحب التخصص المناسب للمبنى/المهمة التي تطوّرها الآن.'],
    tipsEn: ['Assign the expert whose specialty matches the building/task you are upgrading now.'],
  },
  resources: {
    docAr: 'عناصر وعملات اللعبة مجمّعة حسب الفئة. الأسماء العربية الظاهرة موثقة من الويكي الرسمي؛ الباقي بالإنجليزية حتى يُوثّق. الاسم الإنجليزي يظهر تحت العربي للتمييز بين عناصر متشابهة الاسم.',
    docEn: 'Game items and currencies grouped by category. Arabic names shown are wiki-verified; the rest stay English until verified. The English name appears under the Arabic one to tell similar items apart.',
    tipsAr: ['ادّخر الصناديق والتسريعات الكبيرة لأحداث التطوير والفعاليات المجمعة.', 'لا تفتح صناديق الاختيار إلا عندما تحتاج العنصر فعلًا.'],
    tipsEn: ['Save big chests and speedups for development and accumulation events.', 'Don\'t open choice chests until you actually need the item.'],
  },
  svs: {
    docAr: 'صفحة SVS (مقاطعة القوة): وصف الفعالية واستراتيجيتها وجدولها من المصدر، مضافًا إليها خطط القتال ذات الصلة من بيانات الموقع.',
    docEn: 'The SVS (State of Power) page: event description, strategy and source schedule, plus related combat plans from site data.',
    tipsAr: ['أيام التحضير: استخدم التسريعات والموارد في بناء جيشك وتعزيزاته قبل يوم المعركة.', 'يوم المعركة: نقاط القتل والاحتلال أهم من الانتقام العشوائي — قاتل حيث النقاط.', 'حافظ على قواتك: الجندي الميت في يوم المعركة لا يعود خلال نفس اليوم.'],
    tipsEn: ['Preparation days: spend speedups and resources on your army before battle day.', 'Battle day: kill and occupation points beat random revenge — fight where the points are.', 'Preserve your troops: a soldier killed on battle day does not return the same day.'],
  },
  guides: {
    docAr: 'أدلة ونصائح مجمّعة من صفحات الفعاليات والأبطال وخطط القتال في الموقع، مع روابط لأدلة التطوير والاقتصاد والتقييم.',
    docEn: 'Guides and tips gathered from the site\'s event pages, heroes and combat plans, with links to development, economy and ratings guides.',
    tipsAr: ['هذه خلاصات مجتمعية للعب، بينما الأرقام والجداول في باقي الأقسام موثقة المصدر.'],
    tipsEn: ['These are community gameplay summaries, while numbers and tables elsewhere are source-documented.'],
  },
};

function Shell({ topic, children, note }: { topic: string; children: ReactNode; note?: string }) {
  const { lang } = useLang();
  const arMode = lang === 'ar';
  const title = TITLES[topic];
  const intro = INTROS[topic];
  return (
    <Layout>
      <div className="mb-8">
        <Link to="/" className="text-xs text-[#7FB0BE] hover:text-[#9CC7D2]">{lang === 'ar' ? 'الرئيسية' : 'Home'}</Link>
        <span className="text-xs text-[#5f6d7d]"> / </span>
        <h1 className="text-2xl md:text-4xl font-heading font-bold text-white mt-2">{title ? (lang === 'ar' ? title.ar : title.en) : topic}</h1>
      </div>
      {intro && (
        <div className="mb-8 bg-[#101722] border border-white/5 rounded-2xl p-5 space-y-4">
          <div>
            <span className="inline-block px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-[11px] text-emerald-300 mb-2">
              {arMode ? 'معلومات موثقة' : 'Documented data'}
            </span>
            <p className="text-sm leading-7 text-[#B9C4D1]">{arMode ? intro.docAr : intro.docEn}</p>
          </div>
          <div>
            <span className="inline-block px-2 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-300 mb-2">
              {arMode ? 'نصائح مجتمعية للعب' : 'Community gameplay tips'}
            </span>
            <ul className="list-disc ps-5 space-y-1 text-[13px] leading-6 text-[#B9C4D1]">
              {(arMode ? intro.tipsAr : intro.tipsEn).map((tip, i) => <li key={i}>{tip}</li>)}
            </ul>
          </div>
        </div>
      )}
      {children}
      {note && <p className="mt-10 text-[11px] leading-6 text-[#5f6d7d] max-w-3xl">{note}</p>}
    </Layout>
  );
}

function FilterInput({ value, onChange, ar }: { value: string; onChange: (v: string) => void; ar: boolean }) {
  return (
    <input
      type="search"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={ar ? 'فلترة بالاسم (عربي أو إنجليزي)…' : 'Filter by name (Arabic or English)…'}
      aria-label={ar ? 'فلترة القائمة' : 'Filter list'}
      className="w-full md:max-w-md mb-6 px-4 py-2.5 bg-[#101722] border border-white/10 rounded-xl text-sm text-white placeholder:text-[#68788c] focus:outline-none focus:border-[#7FB0BE]"
    />
  );
}

const matchesFilter = (q: string, ...texts: Array<string | null | undefined>) => {
  const needle = q.trim().toLocaleLowerCase('ar');
  if (!needle) return true;
  return texts.some((t) => (t ?? '').toLocaleLowerCase('ar').includes(needle));
};

const pickName = (arName: string | null | undefined, name: string) => arName || name;
const cardCls = 'bg-[#101722] border border-white/5 rounded-2xl p-5 hover:border-[#7FB0BE]/40 transition-colors';
const chipCls = 'inline-block px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-[11px] text-[#B9C4D1]';

function EventList({ slugs }: { slugs: string[] }) {
  const evs = EVENTS.filter((e) => slugs.includes(e.slug));
  if (!evs.length) return <p className="text-[#929EAD]">—</p>;
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {evs.map((e) => (
        <Link key={e.slug} to={`/events/${e.slug}`} className={cardCls}>
          <GameImage src={EVENT_IMAGES[e.slug]} alt={e.name} className="w-full h-28 object-cover rounded-xl mb-3" />
          <h3 className="font-bold text-white">{e.nameAr}</h3>
          <p className="text-xs text-[#929EAD] mt-0.5" dir="ltr">{e.name}</p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {EVENT_LIB[e.slug]?.category && <span className={chipCls}>{CAT_AR[EVENT_LIB[e.slug].category ?? ''] ?? EVENT_LIB[e.slug].category}</span>}
            {e.relatedGenerations.length > 0 && <span className={chipCls}>{e.relatedGenerations.slice(0, 3).map((g) => `Gen ${g}`).join(' · ')}</span>}
          </div>
          <p className="mt-3 text-[13px] leading-6 text-[#B9C4D1] line-clamp-3">{e.descriptionAr}</p>
        </Link>
      ))}
    </div>
  );
}

function TroopMixBar({ mix }: { mix: { infantry: number; lancer: number; marksman: number } }) {
  const rows = [
    { label: 'المشاة', v: mix.infantry, c: 'bg-sky-500' },
    { label: 'الرماح', v: mix.lancer, c: 'bg-emerald-500' },
    { label: 'الرماة', v: mix.marksman, c: 'bg-[#7FB0BE]' },
  ];
  return (
    <div className="space-y-1.5 mt-3">
      {rows.map((r) => (
        <div key={r.label} className="flex items-center gap-2 text-[11px]">
          <span className="w-12 text-[#B9C4D1]">{r.label}</span>
          <span className="flex-1 h-2 rounded-full bg-white/5 overflow-hidden"><span className={`block h-full ${r.c}`} style={{ width: `${r.v}%` }} /></span>
          <span className="w-9 text-white/80">{r.v}%</span>
        </div>
      ))}
    </div>
  );
}

export default function SectionHub() {
  const { topic = '' } = useParams();
  const { lang } = useLang();
  const ar = lang === 'ar';
  const [filter, setFilter] = useState('');
  const libNote = ar
    ? 'الأسماء والأرقام الإنجليزية من مجموعة بيانات مجتمع اللعبة المثبتة (whiteout-survival-data@0.12.0) وحالتها «تحتاج مراجعة» حتى تقاطعها مع مصدر ثانٍ. الأسماء العربية الرسمية تُستخدم عند توفرها في بنك الأسماء.'
    : 'English names/numbers come from the pinned community dataset (whiteout-survival-data@0.12.0) and stay "needs-review" until cross-checked with a second source. Official Arabic names are used where available in the names bank.';

  switch (topic) {
    case 'hero-skills': return (
      <Shell topic={topic} note={ar ? 'المهارات كما هي في بيانات الموقع الحالية (عربي/إنجليزي).' : 'Skills from current site data.'}>
        <div className="grid md:grid-cols-2 gap-4">
          {HEROES.map((h) => (
            <div key={h.slug} className={cardCls}>
              <div className="flex items-center gap-3">
                <GameImage src={HERO_PORTRAITS[h.slug]} alt={h.name} className="w-12 h-12 shrink-0 rounded-lg object-cover object-top bg-white/5" />
                <div>
                  <Link to={`/heroes/${h.slug}`} className="font-bold text-white hover:text-[#9CC7D2]">{ar ? h.nameAr : h.name}</Link>
                  <span className="block text-xs text-[#929EAD]" dir="ltr">{h.name} · Gen {h.generation}</span>
                </div>
              </div>
              <ul className="mt-3 space-y-2">
                {h.skills.map((s) => (
                  <li key={s.name} className="text-[13px] text-[#B9C4D1]">
                    <span className="text-white/90 font-medium">{ar ? s.nameAr : s.name}</span>{' '}
                    <span className="text-[#68788c]" dir="ltr">({s.name})</span>{' '}
                    <span className={chipCls}>{s.type === 'active' ? (ar ? 'نشطة' : 'Active') : s.type === 'passive' ? (ar ? 'سلبية' : 'Passive') : (ar ? 'بعثة' : 'Expedition')}</span>
                    {(ar ? s.descriptionAr : s.description) && (
                      <span className="block text-[12px] leading-5 text-[#929EAD] mt-0.5 line-clamp-2">{ar ? s.descriptionAr : s.description}</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Shell>
    );

    case 'hero-stats': return (
      <Shell topic={topic} note={ar ? 'ضرر الاستكشاف من بيانات الموقع عند توفره؛ بقية الإحصائيات التفصيلية في صفحة كل بطل.' : 'Exploration damage from site data where available.'}>
        <div className="overflow-x-auto bg-[#101722] border border-white/5 rounded-2xl">
          <table className="w-full text-sm">
            <thead><tr className="text-[#929EAD] text-xs border-b border-white/5">
              <th className="p-3 text-start">{ar ? 'البطل' : 'Hero'}</th><th className="p-3">{ar ? 'الجيل' : 'Gen'}</th>
              <th className="p-3">{ar ? 'الندرة' : 'Rarity'}</th><th className="p-3">{ar ? 'الفئة' : 'Class'}</th>
              <th className="p-3">{ar ? 'المهارات' : 'Skills'}</th><th className="p-3">{ar ? 'ضرر الاستكشاف' : 'Expl. DMG'}</th>
            </tr></thead>
            <tbody>
              {HEROES.map((h) => (
                <tr key={h.slug} className="border-b border-white/5 hover:bg-white/[0.02]">
                  <td className="p-3"><GameImage src={HERO_PORTRAITS[h.slug]} alt="" className="inline-block w-8 h-8 rounded-md object-cover object-top align-middle me-2 bg-white/5" /><Link to={`/heroes/${h.slug}`} className="text-white hover:text-[#9CC7D2] font-medium">{ar ? h.nameAr : h.name}</Link> <span className="text-[#68788c] text-xs" dir="ltr">{h.name}</span></td>
                  <td className="p-3 text-center text-[#B9C4D1]">{h.generation}</td>
                  <td className="p-3 text-center"><span className={RARITIES[h.rarity]?.color}>{ar ? RARITIES[h.rarity]?.labelAr : RARITIES[h.rarity]?.label}</span></td>
                  <td className="p-3 text-center text-[#B9C4D1]">{ar ? TROOP_CLASSES[h.troopClass]?.labelAr : TROOP_CLASSES[h.troopClass]?.label}</td>
                  <td className="p-3 text-center text-[#B9C4D1]">{h.skills.length}</td>
                  <td className="p-3 text-center text-[#B9C4D1]">{h.explorationDamage ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Shell>
    );

    case 'hero-uses': return (
      <Shell topic={topic}>
        {(Object.keys(TROOP_CLASSES) as Array<keyof typeof TROOP_CLASSES>).map((tc) => (
          <section key={tc} className="mb-10">
            <h2 className="font-heading font-bold text-xl text-white mb-4">{ar ? TROOP_CLASSES[tc].labelAr : TROOP_CLASSES[tc].label} ({HEROES.filter((h) => h.troopClass === tc).length})</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-5 gap-4">
              {HEROES.filter((h) => h.troopClass === tc).map((h) => <HeroCard key={h.slug} hero={h} />)}
            </div>
          </section>
        ))}
      </Shell>
    );

    case 'formations': return (
      <Shell topic={topic} note={ar ? 'خطط قتال من بيانات الموقع الحالية. نسب القوات كما في مصدر الخطة.' : 'Combat plans from current site data.'}>
        <div className="grid md:grid-cols-2 gap-4">
          {COMBAT_PLANS.map((p) => (
            <div key={p.slug} className={cardCls}>
              <h3 className="font-bold text-white">{ar ? p.nameAr : p.name}</h3>
              <p className="text-[11px] text-[#7FB0BE] mt-1">{ar ? BATTLE_TYPES[p.battleType]?.labelAr : BATTLE_TYPES[p.battleType]?.label}</p>
              <p className="mt-2 text-[13px] leading-6 text-[#B9C4D1]">{ar ? p.descriptionAr : p.description}</p>
              <TroopMixBar mix={p.troopMix} />
              {p.recommendedHeroes.length > 0 && (
                <p className="mt-3 text-xs text-[#929EAD]">
                  {p.recommendedHeroes.map((s) => {
                    const h = HEROES.find((x) => x.slug === s);
                    return h ? <Link key={s} to={`/heroes/${s}`} className="text-[#9CC7D2] hover:underline ms-1">{ar ? h.nameAr : h.name}</Link> : null;
                  })}
                </p>
              )}
            </div>
          ))}
        </div>
      </Shell>
    );

    case 'events-alliance':
    case 'events-solo':
    case 'events-seasonal': {
      const want = topic === 'events-alliance' ? 'alliance' : topic === 'events-solo' ? 'solo' : 'holiday';
      const slugs = Object.entries(EVENT_LIB).filter(([, v]) => v.category === want).map(([k]) => k);
      return (
        <Shell topic={topic} note={libNote}>
          <EventList slugs={slugs} />
        </Shell>
      );
    }

    case 'events-svs': {
      const ev = EVENTS.find((e) => e.slug === 'state-of-power');
      const svsTips = ev?.tipsAr ?? [];
      return (
        <Shell topic={topic} note={libNote}>
          {ev && (
            <div className={`${cardCls} mb-6`}>
              <GameImage src={EVENT_IMAGES[ev.slug]} alt={ev.name} className="w-full h-40 object-cover rounded-xl mb-4" />
              <Link to={`/events/${ev.slug}`} className="font-heading font-bold text-xl text-white hover:text-[#9CC7D2]">{ev.nameAr}</Link>
              <p className="text-xs text-[#929EAD]" dir="ltr">{ev.name}</p>
              <p className="mt-3 text-sm leading-7 text-[#B9C4D1]">{ev.descriptionAr}</p>
              <p className="mt-2 text-sm leading-7 text-[#B9C4D1]">{ev.strategyAr}</p>
              {EVENT_LIB[ev.slug]?.schedule && <p className="mt-3 text-[12px] text-[#68788c]" dir="ltr">Schedule (source): {EVENT_LIB[ev.slug].schedule}</p>}
            </div>
          )}
          <div className="mb-6">
            <h2 className="font-heading font-bold text-xl text-white mb-4">{ar ? 'محتوى حرب الولايات SVS — ضمن الفعاليات والأحداث' : 'SVS State vs State Content — Within Events & Events'}</h2>
            <div className="space-y-5">
              <div className={`${cardCls} p-5`}>
                <h3 className="font-bold text-white text-lg mb-2">{ar ? '1. التحضير لحرب الولايات' : '1. SVS Preparation'}</h3>
                <p className="text-[#B9C4D1] text-sm leading-6">{svsTips.find(t => t.includes('المرحلة الأولى') || t.includes('التجهيز')) || svsTips[1] || ar ? 'مرحلة التجهيز تستمر 5 أيام. كل يوم له مهام محددة تجمع نقاط من خلال البناء والأبحاث وتدريب القوات وتطوير الأبطال.' : 'Preparation phase lasts 5 days. Each day has specific tasks gathering points through building, research, troop training, and hero development.'}</p>
                <ul className="mt-3 space-y-1 text-[13px] leading-6 text-[#B9C4D1] list-disc ps-5">
                  <li>{svsTips.find(t => t.includes('اليوم 1') || t.includes('بناء المدينة')) || ar ? 'اليوم 1: بناء المدينة وتطوير المباني.' : 'Day 1: City building and development.'}</li>
                  <li>{svsTips.find(t => t.includes('اليوم 2') || t.includes('البحث')) || ar ? 'اليوم 2: الأبحاث والمهارات الأساسية.' : 'Day 2: Research and basic skills.'}</li>
                  <li>{svsTips.find(t => t.includes('اليوم 3') || t.includes('قتل الوحوش')) || ar ? 'اليوم 3: قتل الوحوش على الخريطة.' : 'Day 3: Monster hunting on the map.'}</li>
                  <li>{svsTips.find(t => t.includes('اليوم 4') || t.includes('تطوير الأبطال')) || ar ? 'اليوم 4: تطوير الأبطال والمعدات.' : 'Day 4: Hero and gear development.'}</li>
                  <li>{svsTips.find(t => t.includes('اليوم 5') || t.includes('تعزيز القوة')) || ar ? 'اليوم 5: تعزيز القوة الإجمالية للحساب.' : 'Day 5: Overall power boosting.'}</li>
                </ul>
              </div>
              <div className={`${cardCls} p-5`}>
                <h3 className="font-bold text-white text-lg mb-2">{ar ? '2. أيام تجهيز النقاط' : '2. Point Build Days'}</h3>
                <p className="text-[#B9C4D1] text-sm leading-6">{svsTips.find(t => t.includes('أكبر عدد من النقاط')) || svsTips[2] || 'هدف مرحلة التجهيز هو جمع أكبر عدد من النقاط لكسب المرحلة والدخول إلى المعركة بأفضلية.'}</p>
                <ul className="mt-3 space-y-1 text-[13px] leading-6 text-[#B9C4D1] list-disc ps-5">
                  <li>{ar ? 'احفظ بلورات النار، التسريعات، شظايا الأبطال، ميثريل، وعلامات الخبير لمدة 2-3 أسابيع قبل الحدث.' : 'Save Fire Crystals, speedups, hero shards, Mithril, and Expert badges for 2-3 weeks before the event.'}</li>
                  <li>{ar ? 'الشظايا تسجل فقط في اليوم الذي تسجل فيه. استخدم كل عنصر في اليوم الصحيح.' : 'Shards only count on the day you use them. Use each item on the correct day.'}</li>
                  <li>{ar ? 'لا تنفق كل مواردك في اليوم 1 أو اليوم 2. قسّم مخزونك عبر كامل الحدث.' : 'Do not spend all resources on day 1 or 2. Split your stockpile across the entire event.'}</li>
                </ul>
              </div>
              <div className={`${cardCls} p-5`}>
                <h3 className="font-bold text-white text-lg mb-2">{ar ? '3. يوم الحرب' : '3. Battle Day'}</h3>
                <p className="text-[#B9C4D1] text-sm leading-6">{svsTips.find(t => t.includes('مرحلة المعركة') || t.includes('حرب القلعة')) || svsTips[5] || ar ? 'في مرحلة المعركة، المواجهة الفعلية بين الولايتين على قلعة نار الشمس. كل ولاية تحاول السيطرة على القلعة والاحتفاظ بها.' : 'In the battle phase, the actual confrontation between the two states over the Sunfire Castle. Each state tries to control and hold the castle.'}</p>
                <ul className="mt-3 space-y-1 text-[13px] leading-6 text-[#B9C4D1] list-disc ps-5">
                  <li>{ar ? 'في مرحلة المعركة، تحصل على 3 Teleports مجانية للعبور إلى دولة العدو.' : 'During battle phase, you get 3 free Teleports to cross to the enemy state.'}</li>
                  <li>{ar ? 'الهجوم ينزع درعك ولا يمكنك إعادة تفعيله لمدة 30 دقيقة. حافظ على درعك عندما لا تكون مهاجمًا.' : 'Attacking removes your shield and you cannot reactivate it for 30 minutes. Keep your shield when not attacking.'}</li>
                  <li>{ar ? 'معركة القلعة: تحالف واحد يسيطر على القلعة لمدة 2.5 ساعة متواصلة، أو أطول فترة إجمالية.' : 'Castle Battle: One alliance controls the castle for 2.5 continuous hours, or the longest total time.'}</li>
                  <li>{ar ? 'رتب الهجمات الجماعية بحيث تصل الراليات بفارق ثانية أو ثانيتين.' : 'Organize group attacks so rallies arrive within a second or two of each other.'}</li>
                  <li>{ar ? 'مرحلة التعافي الميداني بعد المعركة تستعيد ما يصل إلى 90% من القوات المفقودة.' : 'Post-battle field recovery restores up to 90% of lost troops.'}</li>
                </ul>
              </div>
              <div className={`${cardCls} p-5`}>
                <h3 className="font-bold text-white text-lg mb-2">{ar ? '4. نصائح التطوير وتوفير الموارد' : '4. Development Tips & Resource Saving'}</h3>
                <p className="text-[#B9C4D1] text-sm leading-6">{svsTips.find(t => t.includes('المطلوب مننا') || t.includes('مواردنا')) || svsTips[4] || ar ? 'جهز مواردك وتسريعاتك من بدري، والالتزام بتعليمات قادة الولاية والتحالف، والمشاركة في التجهيز كل واحد حسب قدرته.' : 'Prepare your resources and speedups early, follow state and alliance instructions, and participate in preparation according to your ability.'}</p>
                <ul className="mt-3 space-y-1 text-[13px] leading-6 text-[#B9C4D1] list-disc ps-5">
                  <li>{ar ? 'احفظ بلورات النار، الم speedups، شظايا الأبطال، ميثريل، وعلامات الخبير لمدة 2-3 أسابيع قبل الحدث.' : 'Save Fire Crystals, speedups, hero shards, Mithril, and Expert badges 2-3 weeks before the event.'}</li>
                  <li>{ar ? 'اللاعب المجاني يجب أن يركز على بلوغ milestone كل يوم وليس على المنافسة على الترتيب.' : 'F2P players should focus on reaching daily milestones rather than competing for ranking.'}</li>
                  <li>{ar ? 'أرسل جهود التجميع قبل اليوم 7 بحيث تعود بعد إعادة التعجيل وتحسب نقاطًا.' : 'Send gathering efforts before day 7 so they return after speedup and count points.'}</li>
                </ul>
              </div>
              <div className={`${cardCls} p-5`}>
                <h3 className="font-bold text-white text-lg mb-2">{ar ? '5. تكتيكات الحرب والتشكيلات' : '5. War Tactics & Formations'}</h3>
                <p className="text-[#B9C4D1] text-sm leading-6">{svsTips.find(t => t.includes('التشكيلات') || t.includes('توزيع الأدوار')) || svsTips[6] || ar ? 'وقت الحرب: نلتزم بالتشكيلات وتوزيع الأدوار، وممنوع الاجتهاد الفردي والهجمات العشوائية.' : 'During war: commit to formations and role distribution, no individual improvisation or random attacks.'}</p>
                <ul className="mt-3 space-y-1 text-[13px] leading-6 text-[#B9C4D1] list-disc ps-5">
                  <li>{ar ? 'وقت الحرب: التزم بالتشكيلات وتوزيع الأدوار، ممنوع الاجتهاد الفردي والهجمات العشوائية.' : 'During war: commit to formations and role distribution, no individual improvisation or random attacks.'}</li>
                  <li>{ar ? 'SVS مش منافسة لاعب ضد لاعب، دي ولاية كاملة بتلعب كفريق واحد. كل نقطة وكل مشاركة بتفرق!' : 'SVS is not player vs player, it is the whole state playing as a team. Every point and every participation counts!'}</li>
                  <li>{ar ? 'SVS هي حرب ومنافسة بين ولايتنا وولاية تانية، وبتتكون من مرحلتين أساسيتين.' : 'SVS is a war and competition between our state and another state, consisting of two main phases.'}</li>
                </ul>
              </div>
              <div className={`${cardCls} p-5`}>
                <h3 className="font-bold text-white text-lg mb-2">{ar ? '6. معلومات الحشود والدفاع' : '6. Rally & Defense Information'}</h3>
                <p className="text-[#B9C4D1] text-sm leading-6">{ar ? 'معلومات عن الحشود، الدفاع، والاستراتيجية الجماعية في حرب الولايات.' : 'Information about rallies, defense, and collective strategy in State vs State war.'}</p>
                <ul className="mt-3 space-y-1 text-[13px] leading-6 text-[#B9C4D1] list-disc ps-5">
                  <li>{ar ? 'نلتزم بالتشكيلات وتوزيع الأدوار، وممنوع الاجتهاد الفردي والهجمات العشوائية.' : 'Commit to formations and role distribution, no individual improvisation or random attacks.'}</li>
                  <li>{ar ? 'رتب الهجمات الجماعية بحيث تصل الراليات بفارق ثانية أو ثانيتين.' : 'Organize group attacks so rallies arrive within a second or two of each other.'}</li>
                  <li>{ar ? 'كل نقطة وكل مشاركة بتفرق!' : 'Every point and every participation counts!'}</li>
                </ul>
              </div>
            </div>
          </div>
          <div className="mt-6 flex flex-wrap gap-3 text-sm">
            <Link to="/sections/formations" className="text-[#7FB0BE] hover:underline">{ar ? 'خطط التشكيلات ←' : 'Formation plans ←'}</Link>
            <Link to="/events/state-of-power" className="text-[#7FB0BE] hover:underline">{ar ? 'تفاصيل حدث مقاطعة القوة ←' : 'State of Power event details ←'}</Link>
          </div>
        </Shell>
      );
    }

    case 'events-tips': return (
      <Shell topic={topic}>
        <div className="grid md:grid-cols-2 gap-4">
          {EVENTS.filter((e) => e.tipsAr.length).map((e) => (
            <div key={e.slug} className={cardCls}>
              <Link to={`/events/${e.slug}`} className="font-bold text-white hover:text-[#9CC7D2]">{e.nameAr}</Link>
              <ul className="mt-2 space-y-1.5 list-disc ps-5 text-[13px] leading-6 text-[#B9C4D1]">
                {e.tipsAr.slice(0, 3).map((tip, i) => <li key={i}>{tip}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </Shell>
    );

    case 'pets':
    case 'pets-guide': return (
      <Shell topic={topic} note={libNote}>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {PETS_LIB.map((p) => (
            <div key={p.id} className={cardCls}>
              <GameImage src={PET_IMAGES[p.id]} alt={p.name} className="h-32 w-full object-contain mb-3" />
              <h3 className="font-bold text-white">{ar ? pickName(p.arName, p.name) : p.name}</h3>
              {ar && p.arName && <p className="text-[11px] text-[#68788c]" dir="ltr">{p.name}</p>}
              <div className="mt-2 flex flex-wrap gap-1.5">
                {p.rarity && <span className={chipCls}>{ar ? ({ Common: 'شائع', Rare: 'نادر', Epic: 'ملحمي', Legendary: 'أسطوري', Mythic: 'أسطوري مطلق' } as Record<string, string>)[p.rarity] ?? p.rarity : p.rarity}</span>}
                {p.maxLevel != null && <span className={chipCls}>{ar ? `مستوى ${p.maxLevel}` : `Lv ${p.maxLevel}`}</span>}
              </div>
              {p.skillName && <p className="mt-3 text-[13px] text-[#9CC7D2] font-medium">{p.skillName}</p>}
              {p.skillDesc && <p className="mt-1 text-[12px] leading-5 text-[#B9C4D1] line-clamp-3">{p.skillDesc}</p>}
              {p.unlock && <p className="mt-2 text-[11px] text-[#929EAD]">{'furnaceLevel' in p.unlock && p.unlock.furnaceLevel != null ? (ar ? `يُفتح عند الفرن مستوى ${p.unlock.furnaceLevel} · ` : `Furnace Lv ${p.unlock.furnaceLevel} · `) : ''}{'daysRequired' in p.unlock ? (ar ? `${p.unlock.daysRequired} يوم` : `${p.unlock.daysRequired}d`) : ''}</p>}
            </div>
          ))}
        </div>
        <p className="mt-6 text-sm"><Link to="/pets" className="text-[#7FB0BE] hover:underline">{ar ? 'دليل الحيوانات الأليفة الكامل في الموقع ←' : 'Full pets guide on the site ←'}</Link></p>
      </Shell>
    );

    case 'buildings': return (
      <Shell topic={topic} note={libNote}>
        <FilterInput value={filter} onChange={setFilter} ar={ar} />
        <div className="overflow-x-auto bg-[#101722] border border-white/5 rounded-2xl">
          <table className="w-full text-sm">
            <thead><tr className="text-[#929EAD] text-xs border-b border-white/5">
              <th className="p-3 text-start">{ar ? 'المبنى' : 'Building'}</th><th className="p-3">{ar ? 'الفئة' : 'Category'}</th>
              <th className="p-3">{ar ? 'أقصى مستوى' : 'Max Level'}</th><th className="p-3">{ar ? 'المستويات' : 'Levels'}</th>
            </tr></thead>
            <tbody>
              {BUILDINGS_LIB.filter((b) => matchesFilter(filter, b.name, b.arName)).map((b) => (
                <tr key={b.id} className="border-b border-white/5 hover:bg-white/[0.02]">
                  <td className="p-3 text-white font-medium"><GameImage src={BUILDING_IMAGES[b.id]} alt="" className="inline-block w-10 h-10 object-contain align-middle me-2" />{ar ? (b.arName ?? b.name) : b.name}{ar && b.arName ? <span className="block text-[11px] text-[#68788c]" dir="ltr">{b.name}</span> : null}</td>
                  <td className="p-3 text-center text-[#B9C4D1]">{categoryLabel(b.category, ar)}</td>
                  <td className="p-3 text-center text-[#B9C4D1]">{b.maxLevelLabel ?? '—'}</td>
                  <td className="p-3 text-center text-[#B9C4D1]">{b.levelsCount ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-6 text-sm"><Link to="/development" className="text-[#7FB0BE] hover:underline">{ar ? 'أولويات ومتطلبات التطوير التفصيلية ←' : 'Detailed development priorities ←'}</Link></p>
      </Shell>
    );

    case 'research': {
      const filtered = RESEARCH_LIB.filter((r) => matchesFilter(filter, r.name, r.arName));
      const groups = filtered.reduce<Record<string, typeof RESEARCH_LIB[number][]>>((acc, r) => {
        const k = r.category ?? '—';
        (acc[k] ??= []).push(r);
        return acc;
      }, {});
      return (
        <Shell topic={topic} note={libNote}>
          <FilterInput value={filter} onChange={setFilter} ar={ar} />
          {filtered.length === 0 && <p className="text-[#929EAD] text-sm">{ar ? 'لا نتائج مطابقة للفلتر.' : 'No results match the filter.'}</p>}
          {Object.entries(groups).map(([cat, items]) => (
            <details key={cat} className={`${cardCls} mb-3`} open={cat === 'Battle'}>
              <summary className="cursor-pointer font-bold text-white">{ar ? categoryLabel(cat, true) : dirLtr(cat)} <span className="text-[#929EAD] text-xs">({items.length})</span></summary>
              <ul className="mt-3 grid sm:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-1.5 text-[13px] text-[#B9C4D1]">
                {items.map((r) => (
                  <li key={r.id} className="text-start">
                    {ar ? (r.arName ?? r.name) : r.name}
                    {ar && r.arName && <span className="block text-[11px] text-[#68788c]" dir="ltr">{r.name}</span>}
                    <span className="text-[#68788c]"> · {r.levelsCount ?? '?'} {ar ? 'مستوى' : 'levels'}</span>
                  </li>
                ))}
              </ul>
            </details>
          ))}
        </Shell>
      );
    }

    case 'troops': return (
      <Shell topic={topic} note={libNote}>
        {TROOPS_LIB.map((t) => (
          <section key={t.id} className="mb-10">
            <h2 className="font-heading font-bold text-xl text-white mb-4">{ar ? (TROOP_CLASSES[t.id]?.labelAr ?? t.name) : t.name}</h2>
            <div className="overflow-x-auto bg-[#101722] border border-white/5 rounded-2xl">
              <table className="w-full text-sm">
                <thead><tr className="text-[#929EAD] text-xs border-b border-white/5">
                  <th className="p-3">{ar ? 'المستوى' : 'Tier'}</th><th className="p-3">{ar ? 'القوة' : 'Power'}</th>
                  <th className="p-3">{ar ? 'فتح عند معسكر' : 'Unlock Camp'}</th><th className="p-3">{ar ? 'زمن التدريب (ث)' : 'Train (s)'}</th>
                  <th className="p-3">{ar ? 'التكلفة الأساسية' : 'Base Cost'}</th>
                </tr></thead>
                <tbody>
                  {t.tiers.map((x) => (
                    <tr key={x.tier} className="border-b border-white/5 hover:bg-white/[0.02]">
                      <td className="p-3 text-center text-white font-bold">T{x.tier}</td>
                      <td className="p-3 text-center text-[#B9C4D1]">{x.power ?? '—'}</td>
                      <td className="p-3 text-center text-[#B9C4D1]">{x.unlockCampLevel ?? '—'}</td>
                      <td className="p-3 text-center text-[#B9C4D1]">{x.trainingTimeSeconds ?? '—'}</td>
                      <td className="p-3 text-center text-[12px] text-[#B9C4D1]" dir={ar ? undefined : 'ltr'}>{x.cost.slice(0, 3).map((c) => `${ar ? (COST_AR[c.itemId] ?? c.itemId) : c.itemId} ${c.amount}`).join(' · ') || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ))}
      </Shell>
    );

    case 'chief': return (
      <Shell topic={topic} note={libNote}>
        <p className="text-[12px] text-[#929EAD] mb-4">
          {ar
            ? 'أسماء القطع العربية أسماء مجتمعية متداولة بين اللاعبين العرب (قبعة، ساعة يد…) وليست أسماء رسمية من داخل اللعبة.'
            : 'Arabic slot names are common community terms used by Arabic players (cap, watch…), not official in-game names.'}
        </p>
        <div className="grid md:grid-cols-3 gap-4">
          <div className={cardCls}>
            <h3 className="font-bold text-white mb-3">{ar ? 'عتاد الحاكم' : 'Chief Gear'} ({CHIEF_GEAR_SLOTS.length})</h3>
            <ul className="space-y-1.5 text-[13px] text-[#B9C4D1]">
              {CHIEF_GEAR_SLOTS.map((g) => {
                const bestRarity = (['Mythic', 'Legendary', 'Epic', 'Rare', 'Common'] as const).find((r) => g.rarities.includes(r));
                return (
                <li key={g.id}>
                  <GameImage src={bestRarity ? CHIEF_GEAR_BY_SLOT_RARITY[`${g.name}-${bestRarity}`] : undefined} alt={g.name} className="inline-block w-9 h-9 object-contain align-middle me-2" />
                  <span className="text-white/90">{ar ? (COMMUNITY_SLOT_AR[g.name] ?? g.name) : g.name}</span>{' '}
                  <span className="text-[#68788c]" dir="ltr">({g.name})</span>{' '}
                  <span className="text-[#68788c]">· {ar ? (TROOP_CLASSES[g.troopType.toLowerCase()]?.labelAr ?? g.troopType) : g.troopType} · {g.rarities.join('/')}</span>
                </li>
                );
              })}
            </ul>
          </div>
          <div className={cardCls}>
            <h3 className="font-bold text-white mb-3">{ar ? 'تمائم الحاكم' : 'Chief Charms'} ({CHARM_SLOTS.length})</h3>
            <ul className="space-y-1.5 text-[13px] text-[#B9C4D1]">
              {CHARM_SLOTS.map((c) => (
                <li key={c.id}>
                  <span className="text-white/90">{ar ? (TROOP_CLASSES[c.troopType.toLowerCase()]?.labelAr ?? c.name) : c.name}</span>{' '}
                  <span className="text-[#68788c]" dir="ltr">({c.name})</span>{' '}
                  <span className="text-[#68788c]">· {c.slotsCount ?? '?'} {ar ? 'فتحة' : 'slots'}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className={cardCls}>
            <h3 className="font-bold text-white mb-3">{ar ? 'عتاد الأبطال' : 'Hero Gear'} ({HERO_GEAR_SLOTS.length})</h3>
            <ul className="space-y-1.5 text-[13px] text-[#B9C4D1]">
              {HERO_GEAR_SLOTS.map((g) => {
                const firstVariant = g.variants[0];
                return (
                <li key={g.id}>
                  <GameImage src={firstVariant ? HERO_GEAR_IMAGES[`${g.name.toLowerCase()}-${firstVariant}`] : undefined} alt={g.name} className="inline-block w-9 h-9 object-contain align-middle me-2" />
                  <span className="text-white/90">{ar ? (COMMUNITY_SLOT_AR[g.name] ?? g.name) : g.name}</span>{' '}
                  <span className="text-[#68788c]" dir="ltr">({g.name})</span>{' '}
                  <span className="text-[#68788c]">· {g.variants.map((v) => (ar ? (TROOP_CLASSES[v]?.labelAr ?? v) : v)).join('/')}</span>
                </li>
                );
              })}
            </ul>
          </div>
        </div>
      </Shell>
    );

    case 'experts': return (
      <Shell topic={topic} note={libNote}>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {EXPERTS_LIB.map((x) => (
            <div key={x.id} className={cardCls}>
              <h3 className="font-bold text-white">{ar ? pickName(x.arName, x.name) : x.name}</h3>
              {ar && x.arName && <p className="text-[11px] text-[#68788c]" dir="ltr">{x.name}</p>}
              {x.title && <p className="text-xs text-[#7FB0BE] mt-0.5">{x.title}</p>}
              <div className="mt-2 flex flex-wrap gap-1.5">
                {x.specialty && <span className={chipCls}>{x.specialty}</span>}
                {x.generation != null && <span className={chipCls}>Gen {x.generation}</span>}
              </div>
              {x.skillNames.length > 0 && <p className="mt-2 text-[12px] text-[#B9C4D1]">{x.skillNames.join(' · ')}</p>}
            </div>
          ))}
        </div>
      </Shell>
    );

    case 'svs': {
      return (
        <Shell topic={topic} note={libNote}>
          <div className={`${cardCls} p-6 text-center`}>
            <h2 className="font-heading font-bold text-xl text-white mb-4">{ar ? 'حرب الولايات SVS' : 'SVS State vs State'}</h2>
            <p className="text-[#B9C4D1] text-sm mb-6">{ar ? 'نُقل محتوى حرب الولايات إلى قسم الفعاليات والأحداث. انقر أدناه للانتقال إلى الصفحة.' : 'SVS content has been moved to the Events & Events section. Click below to go to the page.'}</p>
            <Link to="/sections/events-svs" className="px-6 py-3 bg-[#D6AE63] text-black font-bold rounded-xl hover:bg-[#EAD9A8] transition-colors">
              {ar ? 'الذهاب إلى فعاليات SVS' : 'Go to SVS Events'}
            </Link>
          </div>
        </Shell>
      );
    }

    case 'guides': return (
      <Shell topic={topic}>
        <div className="grid md:grid-cols-2 gap-4">
          {EVENTS.filter((e) => e.tipsAr.length).slice(0, 8).map((e) => (
            <div key={e.slug} className={cardCls}>
              <Link to={`/events/${e.slug}`} className="font-bold text-white hover:text-[#9CC7D2]">{e.nameAr}</Link>
              <ul className="mt-2 list-disc ps-5 space-y-1 text-[13px] leading-6 text-[#B9C4D1]">
                {e.tipsAr.slice(0, 2).map((tip, i) => <li key={i}>{tip}</li>)}
              </ul>
            </div>
          ))}
          {HEROES.filter((h) => h.economicTips).slice(0, 6).map((h) => (
            <div key={h.slug} className={cardCls}>
              <Link to={`/heroes/${h.slug}`} className="font-bold text-white hover:text-[#9CC7D2]">{ar ? h.nameAr : h.name}</Link>
              <p className="mt-2 text-[13px] leading-6 text-[#B9C4D1]">{h.economicTips?.march} · {h.economicTips?.priority}</p>
            </div>
          ))}
          {COMBAT_PLANS.filter((p) => p.tipsAr.length).slice(0, 6).map((p) => (
            <div key={p.slug} className={cardCls}>
              <Link to="/sections/formations" className="font-bold text-white hover:text-[#9CC7D2]">{p.nameAr}</Link>
              <ul className="mt-2 list-disc ps-5 space-y-1 text-[13px] leading-6 text-[#B9C4D1]">
                {p.tipsAr.slice(0, 2).map((tip, i) => <li key={i}>{tip}</li>)}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap gap-3 text-sm">
          <Link to="/development" className="text-[#7FB0BE] hover:underline">{ar ? 'أدلة التطوير ←' : 'Development guides ←'}</Link>
          <Link to="/economy" className="text-[#7FB0BE] hover:underline">{ar ? 'أدلة الاقتصاد ←' : 'Economy guides ←'}</Link>
          <Link to="/about-ratings" className="text-[#7FB0BE] hover:underline">{ar ? 'حول التقييم ←' : 'About ratings ←'}</Link>
          <Link to={`/generations/${GENERATIONS[GENERATIONS.length - 1]?.number}`} className="text-[#7FB0BE] hover:underline">{ar ? 'أحدث جيل ←' : 'Latest generation ←'}</Link>
        </div>
      </Shell>
    );

    default: return (
      <Shell topic={topic}>
        <p className="text-[#B9C4D1]">{ar ? 'هذا القسم الفرعي غير معروف.' : 'Unknown subsection.'}</p>
        <div className="mt-4 grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {Object.entries(TITLES).map(([k, v]) => (
            <Link key={k} to={`/sections/${k}`} className={cardCls}><span className="text-white font-medium">{ar ? v.ar : v.en}</span></Link>
          ))}
        </div>
      </Shell>
    );
  }
}

function dirLtr(s: string) {
  return <span dir="ltr">{s}</span>;
}
