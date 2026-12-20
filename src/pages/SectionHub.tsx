import { Link, useParams, Navigate } from 'react-router-dom';
import { useState } from 'react';
import {
  BookOpen,
  Building2,
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Compass,
  Crown,
  Database,
  Flame,
  FlaskConical,
  GraduationCap,
  Info,
  Lightbulb,
  PawPrint,
  Search,
  ShieldCheck,
  Sparkles,
  Swords,
  Users,
  X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import Layout from '../components/layout/Layout';
import GameImage from '../components/ui/GameImage';
import ArcticCard from '../components/ui/ArcticCard';
import ActionBadge from '../components/ui/ActionBadge';
import { EVENT_IMAGES, PET_IMAGES, BUILDING_IMAGES } from '../data/imageMap';
import { HEROES } from '../data/heroes';
import { EVENTS } from '../data/events';
import { COMBAT_PLANS } from '../data/combatPlans';
import { GENERATIONS } from '../data/generations';
import {
  EVENT_LIB, PETS_LIB, TROOPS_LIB, BUILDINGS_LIB, RESEARCH_LIB,
  EXPERTS_LIB,
} from '../data/sections';
import { BATTLE_TYPES, TROOP_CLASSES } from '../constants';
import { useLang } from '../i18n';
import type { ReactNode } from 'react';

const TITLES: Record<string, { ar: string; en: string }> = {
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
  guides: { ar: 'الأدلة والنصائح الشائعة', en: 'Guides & Common Tips' },
};

const TOPIC_ICONS: Record<string, LucideIcon> = {
  formations: Swords,
  'events-alliance': Users,
  'events-solo': Calendar,
  'events-seasonal': Sparkles,
  'events-svs': Flame,
  'events-tips': Lightbulb,
  pets: PawPrint,
  'pets-guide': PawPrint,
  buildings: Building2,
  research: FlaskConical,
  troops: Swords,
  chief: Crown,
  experts: GraduationCap,
  guides: BookOpen,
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

// Practical intro per section: `doc` = what the documented data on this page is;
// `tips` = community strategy guidance (labelled as such in the UI, never as facts).
const INTROS: Record<string, { docAr: string; docEn: string; tipsAr: string[]; tipsEn: string[] }> = {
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
  const Crumb = arMode ? ChevronLeft : ChevronRight;
  const Icon = TOPIC_ICONS[topic] ?? Compass;

  return (
    <Layout>
      <div className="space-y-6 arctic-rise">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-[#7A8FA9]">
          <Link to="/" className="hover:text-[#9AE6F2] transition-colors">{arMode ? 'الرئيسية' : 'Home'}</Link>
          <Crumb className="w-3.5 h-3.5 text-[#4A5D75]" />
          <Link to="/archive" className="hover:text-[#9AE6F2] transition-colors">{arMode ? 'الأرشيف' : 'Archive'}</Link>
          <Crumb className="w-3.5 h-3.5 text-[#4A5D75]" />
          <span className="text-[#9AE6F2] font-semibold">{title ? (arMode ? title.ar : title.en) : topic}</span>
        </nav>

        <ArcticCard variant="cyan" hudCorners className="p-6 md:p-8">
          <div className="flex flex-col md:flex-row md:items-center gap-4">
            <span className="w-12 h-12 rounded-2xl bg-[#55C8D9]/12 border border-[#55C8D9]/30 text-[#55C8D9] flex items-center justify-center shrink-0">
              <Icon className="w-6 h-6" strokeWidth={1.8} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#55C8D9] mb-1">
                {arMode ? 'قسم مرجعي' : 'Reference Section'}
              </p>
              <h1 className="font-heading font-bold text-2xl sm:text-3xl md:text-4xl text-[#F2F6FB] tracking-tight leading-tight">
                {title ? (arMode ? title.ar : title.en) : topic}
              </h1>
            </div>
          </div>

          {intro && (
            <div className="mt-6 pt-5 border-t border-white/[0.08] grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="rounded-xl bg-[#070C16]/75 border border-emerald-400/20 p-4">
                <div className="mb-2">
                  <ActionBadge tone="emerald">
                    <ShieldCheck className="w-3 h-3" />
                    <span>{arMode ? 'معلومات موثقة' : 'Documented data'}</span>
                  </ActionBadge>
                </div>
                <p className="text-[13px] leading-relaxed text-[#C8D5E6]">{arMode ? intro.docAr : intro.docEn}</p>
              </div>
              <div className="rounded-xl bg-[#070C16]/75 border border-amber-400/20 p-4">
                <div className="mb-2">
                  <ActionBadge tone="amber">
                    <Info className="w-3 h-3" />
                    <span>{arMode ? 'نصائح مجتمعية للعب' : 'Community gameplay tips'}</span>
                  </ActionBadge>
                </div>
                <ul className="space-y-1.5 text-[13px] leading-relaxed text-[#C8D5E6]">
                  {(arMode ? intro.tipsAr : intro.tipsEn).map((tip, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-2 w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" aria-hidden />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </ArcticCard>

        <div>{children}</div>

        {note && (
          <ArcticCard variant="subtle" className="p-4 flex items-start gap-2.5 text-[11px] leading-relaxed text-[#7A8FA9]">
            <Database className="w-3.5 h-3.5 mt-0.5 text-[#55C8D9] shrink-0" />
            <span>{note}</span>
          </ArcticCard>
        )}
      </div>
    </Layout>
  );
}

function FilterInput({ value, onChange, ar, count }: { value: string; onChange: (v: string) => void; ar: boolean; count?: number }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
      <div className="relative w-full md:max-w-md">
        <Search className="w-4 h-4 text-[#7A8FA9] absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
        <input
          type="search"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={ar ? 'فلترة بالاسم (عربي أو إنجليزي)…' : 'Filter by name (Arabic or English)…'}
          aria-label={ar ? 'فلترة القائمة' : 'Filter list'}
          className="w-full ps-10 pe-9 py-2.5 bg-[#070C16] border border-white/[0.08] rounded-xl text-sm text-[#F2F6FB] placeholder:text-[#5D718C] focus:outline-none focus:border-[#55C8D9]/60 transition-colors"
        />
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            aria-label={ar ? 'مسح البحث' : 'Clear filter'}
            className="absolute top-1/2 -translate-y-1/2 end-2.5 p-1 text-[#7A8FA9] hover:text-[#F2F6FB] transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
      {count != null && (
        <ActionBadge tone="cyan">
          <span className="tabular-nums">{count}</span>
          <span>{ar ? 'نتيجة' : 'results'}</span>
        </ActionBadge>
      )}
    </div>
  );
}

const matchesFilter = (q: string, ...texts: Array<string | null | undefined>) => {
  const needle = q.trim().toLocaleLowerCase('ar');
  if (!needle) return true;
  return texts.some((t) => (t ?? '').toLocaleLowerCase('ar').includes(needle));
};

const pickName = (arName: string | null | undefined, name: string) => arName || name;
const cardCls = 'arctic-panel rounded-2xl p-5 hover:border-[#55C8D9]/40 transition-colors';
const chipCls = 'inline-flex items-center px-2 py-0.5 rounded-full bg-white/[0.06] border border-white/10 text-[11px] font-medium text-[#C8D5E6]';

function EventList({ slugs }: { slugs: string[] }) {
  const evs = EVENTS.filter((e) => slugs.includes(e.slug));
  if (!evs.length) return <p className="text-[#93A5BD]">—</p>;
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {evs.map((e) => (
        <Link key={e.slug} to={`/events/${e.slug}`} className="group block">
          <ArcticCard interactive className="h-full p-4 flex flex-col gap-3">
            <div className="flex items-start gap-3.5">
              <div className="w-14 h-14 rounded-2xl overflow-hidden bg-[#070C16] border border-white/[0.08] p-1.5 shrink-0 flex items-center justify-center">
                <GameImage src={EVENT_IMAGES[e.slug]} alt={e.name} className="w-full h-full object-contain" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-heading font-bold text-[#F2F6FB] group-hover:text-[#9AE6F2] transition-colors leading-snug">{e.nameAr}</h3>
                <p className="text-xs text-[#7A8FA9] mt-0.5 truncate" dir="ltr">{e.name}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {EVENT_LIB[e.slug]?.category && (
                <ActionBadge tone="cyan">{CAT_AR[EVENT_LIB[e.slug].category ?? ''] ?? EVENT_LIB[e.slug].category}</ActionBadge>
              )}
              {e.relatedGenerations.length > 0 && (
                <span className={chipCls} dir="ltr">{e.relatedGenerations.slice(0, 3).map((g) => `Gen ${g}`).join(' · ')}</span>
              )}
            </div>
            <p className="text-[13px] leading-relaxed text-[#B6C5D8] line-clamp-3 flex-1">{e.descriptionAr}</p>
          </ArcticCard>
        </Link>
      ))}
    </div>
  );
}

function TroopMixBar({ mix, ar }: { mix: { infantry: number; lancer: number; marksman: number }; ar: boolean }) {
  const rows = [
    { label: ar ? 'المشاة' : 'Infantry', v: mix.infantry, c: 'bg-sky-400' },
    { label: ar ? 'الرماح' : 'Lancer', v: mix.lancer, c: 'bg-emerald-400' },
    { label: ar ? 'الرماة' : 'Marksman', v: mix.marksman, c: 'bg-[#55C8D9]' },
  ];
  return (
    <div className="space-y-2 mt-4">
      {rows.map((r) => (
        <div key={r.label} className="flex items-center gap-2.5 text-xs">
          <span className="w-16 text-[#C8D5E6] font-medium shrink-0">{r.label}</span>
          <span className="flex-1 h-2 rounded-full bg-white/[0.06] overflow-hidden">
            <span className={`block h-full rounded-full ${r.c}`} style={{ width: `${r.v}%` }} />
          </span>
          <span className="w-10 text-end tabular-nums text-[#F2F6FB] font-semibold">{r.v}%</span>
        </div>
      ))}
    </div>
  );
}

export default function SectionHub() {
  const { topic = '' } = useParams();
  const { lang } = useLang();
  const ar = lang === 'ar';
  const Crumb = ar ? ChevronLeft : ChevronRight;
  const [filter, setFilter] = useState('');
  const libNote = ar
    ? 'الأسماء والأرقام الإنجليزية من مجموعة بيانات مجتمع اللعبة المثبتة (whiteout-survival-data@0.12.0) وحالتها «تحتاج مراجعة» حتى تقاطعها مع مصدر ثانٍ. الأسماء العربية الرسمية تُستخدم عند توفرها في بنك الأسماء.'
    : 'English names/numbers come from the pinned community dataset (whiteout-survival-data@0.12.0) and stay "needs-review" until cross-checked with a second source. Official Arabic names are used where available in the names bank.';

  // Redirects for old/removed section paths
  const redirectTo: Record<string, string> = {
    chief: '/development',
    resources: '/economy',
    svs: '/sections/events-svs',
    events: '/sections/events-tips',
    'events-alliance': '/sections/guides',
  };
  if (redirectTo[topic]) {
    return <Navigate to={redirectTo[topic]} replace />;
  }

  switch (topic) {
    case 'formations': return (
      <Shell topic={topic} note={ar ? 'خطط قتال من بيانات الموقع الحالية. نسب القوات كما في مصدر الخطة.' : 'Combat plans from current site data.'}>
        <div className="grid md:grid-cols-2 gap-4">
          {COMBAT_PLANS.map((p) => (
            <ArcticCard key={p.slug} interactive className="p-5 flex flex-col">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-heading font-bold text-lg text-[#F2F6FB]">{ar ? p.nameAr : p.name}</h3>
                <ActionBadge tone="cyan">
                  {ar ? BATTLE_TYPES[p.battleType]?.labelAr : BATTLE_TYPES[p.battleType]?.label}
                </ActionBadge>
              </div>
              <p className="mt-2.5 text-[13px] leading-relaxed text-[#B6C5D8] flex-1">{ar ? p.descriptionAr : p.description}</p>
              <TroopMixBar mix={p.troopMix} ar={ar} />
              {p.recommendedHeroes.length > 0 && (
                <div className="mt-4 pt-3 border-t border-white/[0.06] flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] text-[#7A8FA9] me-1">{ar ? 'الأبطال:' : 'Heroes:'}</span>
                  {p.recommendedHeroes.map((s) => {
                    const h = HEROES.find((x) => x.slug === s);
                    return h ? (
                      <Link
                        key={s}
                        to={`/heroes/${s}`}
                        className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#55C8D9]/10 border border-[#55C8D9]/25 text-[#9AE6F2] hover:bg-[#55C8D9]/20 transition-colors"
                      >
                        {ar ? h.nameAr : h.name}
                      </Link>
                    ) : null;
                  })}
                </div>
              )}
            </ArcticCard>
          ))}
        </div>
      </Shell>
    );

    case 'events-solo':
    case 'events-seasonal': {
      const want = topic === 'events-solo' ? 'solo' : 'holiday';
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
            <ArcticCard variant="gold" className="p-5 md:p-6 mb-6">
              <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                <div className="w-20 h-20 md:w-24 md:h-24 rounded-2xl overflow-hidden bg-[#070C16]/90 border border-[#D6AE63]/25 p-2 shrink-0 flex items-center justify-center">
                  <GameImage src={EVENT_IMAGES[ev.slug]} alt={ev.name} className="w-full h-full object-contain" />
                </div>
                <div className="min-w-0 flex-1">
                  <Link to={`/events/${ev.slug}`} className="font-heading font-bold text-xl md:text-2xl text-[#F5E6BE] hover:text-white transition-colors">
                    {ev.nameAr}
                  </Link>
                  <p className="text-xs text-[#93A5BD] mt-0.5"><span dir="ltr" className="inline-block">{ev.name}</span></p>
                  <p className="mt-3 text-sm leading-relaxed text-[#DCE8F5]">{ev.descriptionAr}</p>
                  <p className="mt-2 text-sm leading-relaxed text-[#B6C5D8]">{ev.strategyAr}</p>
                </div>
              </div>
              {EVENT_LIB[ev.slug]?.schedule && (
                <p className="mt-4 text-[11px] font-mono text-[#7A8FA9] bg-[#070C16]/70 border border-white/[0.06] rounded-lg px-3 py-2 break-all" dir="ltr">
                  Schedule (source): {EVENT_LIB[ev.slug].schedule}
                </p>
              )}
            </ArcticCard>
          )}
          <div className="mb-6">
            <h2 className="font-heading font-bold text-xl text-[#F2F6FB] mb-4">
              {ar ? 'محتوى حرب الولايات SVS' : 'SVS State vs State Content'}
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <ArcticCard className="p-5">
                <h3 className="font-heading font-bold text-[#F2F6FB] text-base mb-2">{ar ? '1. التحضير لحرب الولايات' : '1. SVS Preparation'}</h3>
                <p className="text-[#B6C5D8] text-sm leading-relaxed">{svsTips.find((t) => t.includes('المرحلة الأولى') || t.includes('التجهيز')) || svsTips[1] || (ar ? 'مرحلة التجهيز تستمر 5 أيام. كل يوم له مهام محددة تجمع نقاط من خلال البناء والأبحاث وتدريب القوات وتطوير الأبطال.' : 'Preparation phase lasts 5 days. Each day has specific tasks gathering points through building, research, troop training, and hero development.')}</p>
                <ul className="mt-3 space-y-1.5 text-[13px] leading-relaxed text-[#C8D5E6] list-disc ps-5">
                  <li>{svsTips.find((t) => t.includes('اليوم 1') || t.includes('بناء المدينة')) || (ar ? 'اليوم 1: بناء المدينة وتطوير المباني.' : 'Day 1: City building and development.')}</li>
                  <li>{svsTips.find((t) => t.includes('اليوم 2') || t.includes('البحث')) || (ar ? 'اليوم 2: الأبحاث والمهارات الأساسية.' : 'Day 2: Research and basic skills.')}</li>
                  <li>{svsTips.find((t) => t.includes('اليوم 3') || t.includes('قتل الوحوش')) || (ar ? 'اليوم 3: قتل الوحوش على الخريطة.' : 'Day 3: Monster hunting on the map.')}</li>
                  <li>{svsTips.find((t) => t.includes('اليوم 4') || t.includes('تطوير الأبطال')) || (ar ? 'اليوم 4: تطوير الأبطال والمعدات.' : 'Day 4: Hero and gear development.')}</li>
                  <li>{svsTips.find((t) => t.includes('اليوم 5') || t.includes('تعزيز القوة')) || (ar ? 'اليوم 5: تعزيز القوة الإجمالية للحساب.' : 'Day 5: Overall power boosting.')}</li>
                </ul>
              </ArcticCard>
              <ArcticCard className="p-5">
                <h3 className="font-heading font-bold text-[#F2F6FB] text-base mb-2">{ar ? '2. أيام تجهيز النقاط' : '2. Point Build Days'}</h3>
                <p className="text-[#B6C5D8] text-sm leading-relaxed">{svsTips.find((t) => t.includes('أكبر عدد من النقاط')) || svsTips[2] || 'هدف مرحلة التجهيز هو جمع أكبر عدد من النقاط لكسب المرحلة والدخول إلى المعركة بأفضلية.'}</p>
                <ul className="mt-3 space-y-1.5 text-[13px] leading-relaxed text-[#C8D5E6] list-disc ps-5">
                  <li>{ar ? 'احفظ بلورات النار، التسريعات، شظايا الأبطال، ميثريل، وعلامات الخبير لمدة 2-3 أسابيع قبل الحدث.' : 'Save Fire Crystals, speedups, hero shards, Mithril, and Expert badges for 2-3 weeks before the event.'}</li>
                  <li>{ar ? 'الشظايا تسجل فقط في اليوم الذي تسجل فيه. استخدم كل عنصر في اليوم الصحيح.' : 'Shards only count on the day you use them. Use each item on the correct day.'}</li>
                  <li>{ar ? 'لا تنفق كل مواردك في اليوم 1 أو اليوم 2. قسّم مخزونك عبر كامل الحدث.' : 'Do not spend all resources on day 1 or 2. Split your stockpile across the entire event.'}</li>
                </ul>
              </ArcticCard>
              <ArcticCard className="p-5">
                <h3 className="font-heading font-bold text-[#F2F6FB] text-base mb-2">{ar ? '3. يوم الحرب' : '3. Battle Day'}</h3>
                <p className="text-[#B6C5D8] text-sm leading-relaxed">{svsTips.find((t) => t.includes('مرحلة المعركة') || t.includes('حرب القلعة')) || svsTips[5] || (ar ? 'في مرحلة المعركة، المواجهة الفعلية بين الولايتين على قلعة نار الشمس. كل ولاية تحاول السيطرة على القلعة والاحتفاظ بها.' : 'In the battle phase, the actual confrontation between the two states over the Sunfire Castle. Each state tries to control and hold the castle.')}</p>
                <ul className="mt-3 space-y-1.5 text-[13px] leading-relaxed text-[#C8D5E6] list-disc ps-5">
                  <li>{ar ? 'في مرحلة المعركة، تحصل على 3 Teleports مجانية للعبور إلى دولة العدو.' : 'During battle phase, you get 3 free Teleports to cross to the enemy state.'}</li>
                  <li>{ar ? 'الهجوم ينزع درعك ولا يمكنك إعادة تفعيله لمدة 30 دقيقة. حافظ على درعك عندما لا تكون مهاجمًا.' : 'Attacking removes your shield and you cannot reactivate it for 30 minutes. Keep your shield when not attacking.'}</li>
                  <li>{ar ? 'معركة القلعة: تحالف واحد يسيطر على القلعة لمدة 2.5 ساعة متواصلة، أو أطول فترة إجمالية.' : 'Castle Battle: One alliance controls the castle for 2.5 continuous hours, or the longest total time.'}</li>
                  <li>{ar ? 'رتب الهجمات الجماعية بحيث تصل الراليات بفارق ثانية أو ثانيتين.' : 'Organize group attacks so rallies arrive within a second or two of each other.'}</li>
                  <li>{ar ? 'مرحلة التعافي الميداني بعد المعركة تستعيد ما يصل إلى 90% من القوات المفقودة.' : 'Post-battle field recovery restores up to 90% of lost troops.'}</li>
                </ul>
              </ArcticCard>
              <ArcticCard className="p-5">
                <h3 className="font-heading font-bold text-[#F2F6FB] text-base mb-2">{ar ? '4. نصائح التطوير وتوفير الموارد' : '4. Development Tips & Resource Saving'}</h3>
                <p className="text-[#B6C5D8] text-sm leading-relaxed">{svsTips.find((t) => t.includes('المطلوب مننا') || t.includes('مواردنا')) || svsTips[4] || (ar ? 'جهز مواردك وتسريعاتك من بدري، والالتزام بتعليمات قادة الولاية والتحالف، والمشاركة في التجهيز كل واحد حسب قدرته.' : 'Prepare your resources and speedups early, follow state and alliance instructions, and participate in preparation according to your ability.')}</p>
                <ul className="mt-3 space-y-1.5 text-[13px] leading-relaxed text-[#C8D5E6] list-disc ps-5">
                  <li>{ar ? 'احفظ بلورات النار، التسريعات، شظايا الأبطال، ميثريل، وعلامات الخبير لمدة 2-3 أسابيع قبل الحدث.' : 'Save Fire Crystals, speedups, hero shards, Mithril, and Expert badges for 2-3 weeks before the event.'}</li>
                  <li>{ar ? 'اللاعب المجاني يجب أن يركز على بلوغ المراحل اليومية وليس على المنافسة على الترتيب.' : 'F2P players should focus on reaching daily milestones rather than competing for ranking.'}</li>
                  <li>{ar ? 'أرسل جهود التجميع قبل اليوم 7 بحيث تعود بعد إعادة التعجيل وتحسب نقاطًا.' : 'Send gathering efforts before day 7 so they return after speedup and count points.'}</li>
                </ul>
              </ArcticCard>
              <ArcticCard className="p-5">
                <h3 className="font-heading font-bold text-[#F2F6FB] text-base mb-2">{ar ? '5. تكتيكات الحرب والتشكيلات' : '5. War Tactics & Formations'}</h3>
                <p className="text-[#B6C5D8] text-sm leading-relaxed">{svsTips.find((t) => t.includes('التشكيلات') || t.includes('توزيع الأدوار')) || svsTips[6] || (ar ? 'وقت الحرب: نلتزم بالتشكيلات وتوزيع الأدوار، وممنوع الاجتهاد الفردي والهجمات العشوائية.' : 'During war: commit to formations and role distribution, no individual improvisation or random attacks.')}</p>
                <ul className="mt-3 space-y-1.5 text-[13px] leading-relaxed text-[#C8D5E6] list-disc ps-5">
                  <li>{ar ? 'وقت الحرب: التزم بالتشكيلات وتوزيع الأدوار، ممنوع الاجتهاد الفردي والهجمات العشوائية.' : 'During war: commit to formations and role distribution, no individual improvisation or random attacks.'}</li>
                  <li>{ar ? 'SVS مش منافسة لاعب ضد لاعب، دي ولاية كاملة بتلعب كفريق واحد. كل نقطة وكل مشاركة بتفرق!' : 'SVS is not player vs player, it is the whole state playing as a team. Every point and every participation counts!'}</li>
                  <li>{ar ? 'SVS هي حرب ومنافسة بين ولايتنا وولاية تانية، وبتتكون من مرحلتين أساسيتين.' : 'SVS is a war and competition between our state and another state, consisting of two main phases.'}</li>
                </ul>
              </ArcticCard>
              <ArcticCard className="p-5">
                <h3 className="font-heading font-bold text-[#F2F6FB] text-base mb-2">{ar ? '6. معلومات الحشود والدفاع' : '6. Rally & Defense Information'}</h3>
                <p className="text-[#B6C5D8] text-sm leading-relaxed">{ar ? 'معلومات عن الحشود، الدفاع، والاستراتيجية الجماعية في حرب الولايات.' : 'Information about rallies, defense, and collective strategy in State vs State war.'}</p>
                <ul className="mt-3 space-y-1.5 text-[13px] leading-relaxed text-[#C8D5E6] list-disc ps-5">
                  <li>{ar ? 'نلتزم بالتشكيلات وتوزيع الأدوار، وممنوع الاجتهاد الفردي والهجمات العشوائية.' : 'Commit to formations and role distribution, no individual improvisation or random attacks.'}</li>
                  <li>{ar ? 'رتب الهجمات الجماعية بحيث تصل الراليات بفارق ثانية أو ثانيتين.' : 'Organize group attacks so rallies arrive within a second or two of each other.'}</li>
                  <li>{ar ? 'كل نقطة وكل مشاركة بتفرق!' : 'Every point and every participation counts!'}</li>
                </ul>
              </ArcticCard>
            </div>
          </div>
          <div className="mt-6 flex flex-wrap gap-3 text-xs font-bold">
            <Link to="/sections/formations" className="inline-flex items-center gap-1.5 rounded-xl bg-[#55C8D9]/12 border border-[#55C8D9]/30 px-4 py-2.5 text-[#9AE6F2] hover:bg-[#55C8D9]/20 transition-colors">
              <span>{ar ? 'خطط التشكيلات' : 'Formation plans'}</span>
              <Crumb className="w-3.5 h-3.5" />
            </Link>
            <Link to="/events/state-of-power" className="inline-flex items-center gap-1.5 rounded-xl bg-[#D6AE63]/12 border border-[#D6AE63]/30 px-4 py-2.5 text-[#EED9A3] hover:bg-[#D6AE63]/20 transition-colors">
              <span>{ar ? 'تفاصيل حدث مقاطعة القوة' : 'State of Power event details'}</span>
              <Crumb className="w-3.5 h-3.5" />
            </Link>
          </div>
        </Shell>
      );
    }

    case 'events-tips': return (
      <Shell topic={topic}>
        <div className="grid md:grid-cols-2 gap-4">
          {EVENTS.filter((e) => e.tipsAr.length).map((e) => (
            <ArcticCard key={e.slug} interactive className="p-5">
              <Link to={`/events/${e.slug}`} className="font-heading font-bold text-base text-[#F2F6FB] hover:text-[#9AE6F2] transition-colors">
                {e.nameAr}
              </Link>
              <ul className="mt-3 space-y-1.5 list-disc ps-5 text-[13px] leading-relaxed text-[#B6C5D8]">
                {e.tipsAr.slice(0, 3).map((tip, i) => <li key={i}>{tip}</li>)}
              </ul>
            </ArcticCard>
          ))}
        </div>
      </Shell>
    );

    case 'pets':
    case 'pets-guide': return (
      <Shell topic={topic} note={libNote}>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {PETS_LIB.map((p) => (
            <ArcticCard key={p.id} interactive className="p-4 flex flex-col gap-3">
              <div className="flex items-start gap-3">
                <div className="w-16 h-16 rounded-2xl bg-[#070C16]/90 border border-white/[0.08] overflow-hidden shrink-0">
                  <GameImage src={PET_IMAGES[p.id]} alt={p.name} className="h-full w-full object-cover" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-heading font-bold text-[#F2F6FB] leading-snug">{ar ? pickName(p.arName, p.name) : p.name}</h3>
                  {ar && p.arName && <p className="text-[11px] text-[#7A8FA9] truncate" dir="ltr">{p.name}</p>}
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {p.rarity && (
                      <ActionBadge tone={(['Legendary', 'Mythic'] as string[]).includes(p.rarity) ? 'gold' : 'cyan'}>
                        {ar ? ({ Common: 'شائع', Rare: 'نادر', Epic: 'ملحمي', Legendary: 'أسطوري', Mythic: 'أسطوري مطلق' } as Record<string, string>)[p.rarity] ?? p.rarity : p.rarity}
                      </ActionBadge>
                    )}
                    {p.maxLevel != null && <span className={chipCls}>{ar ? `مستوى ${p.maxLevel}` : `Lv ${p.maxLevel}`}</span>}
                  </div>
                </div>
              </div>
              {p.skillName && <p className="text-[13px] text-[#9AE6F2] font-semibold">{p.skillName}</p>}
              {p.skillDesc && <p className="text-[12px] leading-relaxed text-[#B6C5D8] line-clamp-3 flex-1">{p.skillDesc}</p>}
              {p.unlock && (
                <p className="pt-2 border-t border-white/[0.06] text-[11px] text-[#7A8FA9] tabular-nums">
                  {'furnaceLevel' in p.unlock && p.unlock.furnaceLevel != null ? (ar ? `يُفتح عند الفرن مستوى ${p.unlock.furnaceLevel} · ` : `Furnace Lv ${p.unlock.furnaceLevel} · `) : ''}
                  {'daysRequired' in p.unlock ? (ar ? `${p.unlock.daysRequired} يوم` : `${p.unlock.daysRequired}d`) : ''}
                </p>
              )}
            </ArcticCard>
          ))}
        </div>
        <div className="mt-6">
          <Link to="/pets" className="inline-flex items-center gap-1.5 rounded-xl bg-[#55C8D9]/12 border border-[#55C8D9]/30 px-4 py-2.5 text-xs font-bold text-[#9AE6F2] hover:bg-[#55C8D9]/20 transition-colors">
            <span>{ar ? 'دليل الحيوانات الأليفة الكامل في الموقع' : 'Full pets guide on the site'}</span>
            <Crumb className="w-3.5 h-3.5" />
          </Link>
        </div>
      </Shell>
    );

    case 'buildings': {
      const filteredBuildings = BUILDINGS_LIB.filter((b) => matchesFilter(filter, b.name, b.arName));
      return (
        <Shell topic={topic} note={libNote}>
          <FilterInput value={filter} onChange={setFilter} ar={ar} count={filteredBuildings.length} />
          <ArcticCard className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm min-w-[540px]">
                <thead>
                  <tr className="bg-[#070C16]/85 text-[#93A5BD] text-xs font-bold border-b border-white/[0.08]">
                    <th className="p-3.5 text-start">{ar ? 'المبنى' : 'Building'}</th>
                    <th className="p-3.5 text-center">{ar ? 'الفئة' : 'Category'}</th>
                    <th className="p-3.5 text-center">{ar ? 'أقصى مستوى' : 'Max Level'}</th>
                    <th className="p-3.5 text-center">{ar ? 'المستويات' : 'Levels'}</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBuildings.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="p-8 text-center text-sm text-[#93A5BD]">
                        {ar ? 'لا نتائج مطابقة للفلتر.' : 'No results match the filter.'}
                      </td>
                    </tr>
                  ) : filteredBuildings.map((b) => (
                    <tr key={b.id} className="border-b border-white/[0.05] hover:bg-[#55C8D9]/[0.04] transition-colors">
                      <td className="p-3.5 text-[#F2F6FB] font-medium">
                        <div className="flex items-center gap-3">
                          <span className="w-10 h-10 rounded-lg bg-[#070C16] border border-white/[0.06] flex items-center justify-center shrink-0 overflow-hidden p-0.5">
                            <GameImage src={BUILDING_IMAGES[b.id]} alt="" className="w-full h-full object-contain" />
                          </span>
                          <span className="min-w-0">
                            <span className="block">{ar ? (b.arName ?? b.name) : b.name}</span>
                            {ar && b.arName ? <span className="block text-[11px] text-[#7A8FA9]" dir="ltr">{b.name}</span> : null}
                          </span>
                        </div>
                      </td>
                      <td className="p-3.5 text-center"><span className={chipCls}>{categoryLabel(b.category, ar)}</span></td>
                      <td className="p-3.5 text-center tabular-nums text-[#EED9A3] font-semibold">{b.maxLevelLabel ?? '—'}</td>
                      <td className="p-3.5 text-center tabular-nums text-[#C8D5E6]">{b.levelsCount ?? '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </ArcticCard>
          <div className="mt-6">
            <Link to="/development" className="inline-flex items-center gap-1.5 rounded-xl bg-[#D6AE63]/12 border border-[#D6AE63]/30 px-4 py-2.5 text-xs font-bold text-[#EED9A3] hover:bg-[#D6AE63]/20 transition-colors">
              <span>{ar ? 'أولويات ومتطلبات التطوير التفصيلية' : 'Detailed development priorities'}</span>
              <Crumb className="w-3.5 h-3.5" />
            </Link>
          </div>
        </Shell>
      );
    }

    case 'research': {
      const filtered = RESEARCH_LIB.filter((r) => matchesFilter(filter, r.name, r.arName));
      const groups = filtered.reduce<Record<string, typeof RESEARCH_LIB[number][]>>((acc, r) => {
        const k = r.category ?? '—';
        (acc[k] ??= []).push(r);
        return acc;
      }, {});
      return (
        <Shell topic={topic} note={libNote}>
          <FilterInput value={filter} onChange={setFilter} ar={ar} count={filtered.length} />
          {filtered.length === 0 && (
            <ArcticCard variant="subtle" className="p-8 text-center">
              <p className="text-[#93A5BD] text-sm">{ar ? 'لا نتائج مطابقة للفلتر.' : 'No results match the filter.'}</p>
            </ArcticCard>
          )}
          <div className="space-y-3">
            {Object.entries(groups).map(([cat, items]) => (
              <details key={cat} className="group arctic-panel rounded-2xl overflow-hidden" open={cat === 'Battle' || Boolean(filter.trim())}>
                <summary className="cursor-pointer list-none px-5 py-4 flex items-center justify-between gap-3 hover:bg-white/[0.02] transition-colors">
                  <span className="font-heading font-bold text-base text-[#F2F6FB] flex items-center gap-2.5">
                    <span>{ar ? categoryLabel(cat, true) : dirLtr(cat)}</span>
                    <ActionBadge tone="cyan"><span className="tabular-nums">{items.length}</span></ActionBadge>
                  </span>
                  <ChevronDown className="w-4 h-4 text-[#7A8FA9] group-open:rotate-180 transition-transform shrink-0" />
                </summary>
                <ul className="px-5 pb-5 pt-2 border-t border-white/[0.06] grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-[13px] text-[#C8D5E6]">
                  {items.map((r) => (
                    <li key={r.id} className="rounded-xl bg-[#070C16]/75 border border-white/[0.06] px-3.5 py-2.5 text-start">
                      <span className="font-medium text-[#F2F6FB]">{ar ? (r.arName ?? r.name) : r.name}</span>
                      {ar && r.arName && <span className="block text-[11px] text-[#7A8FA9] mt-0.5" dir="ltr">{r.name}</span>}
                      <span className="block text-[11px] text-[#55C8D9] mt-1 tabular-nums">{r.levelsCount ?? '?'} {ar ? 'مستوى' : 'levels'}</span>
                    </li>
                  ))}
                </ul>
              </details>
            ))}
          </div>
        </Shell>
      );
    }

    case 'troops': return (
      <Shell topic={topic} note={libNote}>
        <div className="space-y-6">
          {TROOPS_LIB.map((t) => (
            <section key={t.id}>
              <div className="flex items-center gap-2.5 mb-3">
                <Swords className="w-5 h-5 text-[#55C8D9]" />
                <h2 className="font-heading font-bold text-xl text-[#F2F6FB]">
                  {ar ? (TROOP_CLASSES[t.id]?.labelAr ?? t.name) : t.name}
                </h2>
                <ActionBadge tone="slate"><span className="tabular-nums">{t.tiers.length}</span></ActionBadge>
              </div>
              <ArcticCard className="overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm min-w-[560px]">
                    <thead>
                      <tr className="bg-[#070C16]/85 text-[#93A5BD] text-xs font-bold border-b border-white/[0.08]">
                        <th className="p-3.5">{ar ? 'المستوى' : 'Tier'}</th>
                        <th className="p-3.5">{ar ? 'القوة' : 'Power'}</th>
                        <th className="p-3.5">{ar ? 'فتح عند معسكر' : 'Unlock Camp'}</th>
                        <th className="p-3.5">{ar ? 'زمن التدريب (ث)' : 'Train (s)'}</th>
                        <th className="p-3.5">{ar ? 'التكلفة الأساسية' : 'Base Cost'}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {t.tiers.map((x) => (
                        <tr key={x.tier} className="border-b border-white/[0.05] hover:bg-[#55C8D9]/[0.04] transition-colors">
                          <td className="p-3.5 text-center">
                            <ActionBadge tone={x.tier >= 10 ? 'gold' : 'cyan'}><span className="tabular-nums">T{x.tier}</span></ActionBadge>
                          </td>
                          <td className="p-3.5 text-center tabular-nums text-[#F2F6FB] font-semibold">{x.power ?? '—'}</td>
                          <td className="p-3.5 text-center tabular-nums text-[#C8D5E6]">{x.unlockCampLevel ?? '—'}</td>
                          <td className="p-3.5 text-center tabular-nums text-[#C8D5E6]">{x.trainingTimeSeconds ?? '—'}</td>
                          <td className="p-3.5 text-center text-[12px] text-[#B6C5D8] tabular-nums" dir={ar ? undefined : 'ltr'}>
                            {x.cost.slice(0, 3).map((c) => `${ar ? (COST_AR[c.itemId] ?? c.itemId) : c.itemId} ${c.amount}`).join(' · ') || '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </ArcticCard>
            </section>
          ))}
        </div>
      </Shell>
    );

    case 'experts': return (
      <Shell topic={topic} note={libNote}>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {EXPERTS_LIB.map((x) => (
            <ArcticCard key={x.id} interactive className="p-5 flex flex-col gap-2.5">
              <div>
                <h3 className="font-heading font-bold text-[#F2F6FB]">{ar ? pickName(x.arName, x.name) : x.name}</h3>
                {ar && x.arName && <p className="text-[11px] text-[#7A8FA9]" dir="ltr">{x.name}</p>}
                {x.title && <p className="text-xs text-[#9AE6F2] mt-1">{x.title}</p>}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {x.specialty && <ActionBadge tone="cyan">{x.specialty}</ActionBadge>}
                {x.generation != null && <span className={chipCls} dir="ltr">Gen {x.generation}</span>}
              </div>
              {x.skillNames.length > 0 && <p className="mt-1 text-[12px] text-[#B6C5D8] leading-relaxed">{x.skillNames.join(' · ')}</p>}
            </ArcticCard>
          ))}
        </div>
      </Shell>
    );

    case 'guides': return (
      <Shell topic={topic}>
        <div className="grid md:grid-cols-2 gap-4">
          {EVENTS.filter((e) => e.tipsAr.length).slice(0, 8).map((e) => (
            <ArcticCard key={e.slug} interactive className="p-5">
              <div className="flex items-center justify-between gap-2 mb-2">
                <Link to={`/events/${e.slug}`} className="font-heading font-bold text-base text-[#F2F6FB] hover:text-[#9AE6F2] transition-colors">
                  {e.nameAr}
                </Link>
                <ActionBadge tone="cyan">{ar ? 'فعالية' : 'Event'}</ActionBadge>
              </div>
              <ul className="list-disc ps-5 space-y-1 text-[13px] leading-relaxed text-[#B6C5D8]">
                {e.tipsAr.slice(0, 2).map((tip, i) => <li key={i}>{tip}</li>)}
              </ul>
            </ArcticCard>
          ))}
          {HEROES.filter((h) => h.economicTips).slice(0, 6).map((h) => (
            <ArcticCard key={h.slug} interactive className="p-5">
              <div className="flex items-center justify-between gap-2 mb-2">
                <Link to={`/heroes/${h.slug}`} className="font-heading font-bold text-base text-[#F2F6FB] hover:text-[#9AE6F2] transition-colors">
                  {ar ? h.nameAr : h.name}
                </Link>
                <ActionBadge tone="gold">{ar ? 'اقتصاد' : 'Economy'}</ActionBadge>
              </div>
              <p className="text-[13px] leading-relaxed text-[#B6C5D8]">{h.economicTips?.march} · {h.economicTips?.priority}</p>
            </ArcticCard>
          ))}
          {COMBAT_PLANS.filter((p) => p.tipsAr.length).slice(0, 6).map((p) => (
            <ArcticCard key={p.slug} interactive className="p-5">
              <div className="flex items-center justify-between gap-2 mb-2">
                <Link to="/sections/formations" className="font-heading font-bold text-base text-[#F2F6FB] hover:text-[#9AE6F2] transition-colors">
                  {p.nameAr}
                </Link>
                <ActionBadge tone="emerald">{ar ? 'تشكيلة' : 'Formation'}</ActionBadge>
              </div>
              <ul className="list-disc ps-5 space-y-1 text-[13px] leading-relaxed text-[#B6C5D8]">
                {p.tipsAr.slice(0, 2).map((tip, i) => <li key={i}>{tip}</li>)}
              </ul>
            </ArcticCard>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap gap-3 text-xs font-bold">
          <Link to="/development" className="inline-flex items-center gap-1.5 rounded-xl bg-[#D6AE63]/12 border border-[#D6AE63]/30 px-4 py-2.5 text-[#EED9A3] hover:bg-[#D6AE63]/20 transition-colors">
            <span>{ar ? 'أدلة التطوير' : 'Development guides'}</span>
            <Crumb className="w-3.5 h-3.5" />
          </Link>
          <Link to="/economy" className="inline-flex items-center gap-1.5 rounded-xl bg-[#55C8D9]/12 border border-[#55C8D9]/30 px-4 py-2.5 text-[#9AE6F2] hover:bg-[#55C8D9]/20 transition-colors">
            <span>{ar ? 'أدلة الاقتصاد' : 'Economy guides'}</span>
            <Crumb className="w-3.5 h-3.5" />
          </Link>
          <Link to="/about-ratings" className="inline-flex items-center gap-1.5 rounded-xl bg-white/[0.06] border border-white/10 px-4 py-2.5 text-[#DCE8F5] hover:border-[#55C8D9]/40 transition-colors">
            <span>{ar ? 'حول التقييم' : 'About ratings'}</span>
            <Crumb className="w-3.5 h-3.5" />
          </Link>
          <Link to={`/generations/${GENERATIONS[GENERATIONS.length - 1]?.number}`} className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/12 border border-emerald-400/25 px-4 py-2.5 text-emerald-300 hover:bg-emerald-500/20 transition-colors">
            <span>{ar ? 'أحدث جيل' : 'Latest generation'}</span>
            <Crumb className="w-3.5 h-3.5" />
          </Link>
        </div>
      </Shell>
    );

    default: return (
      <Shell topic={topic}>
        <ArcticCard variant="subtle" className="p-6 mb-5">
          <p className="text-sm text-[#B6C5D8]">{ar ? 'هذا القسم الفرعي غير معروف.' : 'Unknown subsection.'}</p>
        </ArcticCard>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {Object.entries(TITLES).map(([k, v]) => (
            <Link key={k} to={`/sections/${k}`} className={`${cardCls} flex items-center justify-between gap-2`}>
              <span className="text-[#F2F6FB] font-semibold text-sm">{ar ? v.ar : v.en}</span>
              <Crumb className="w-4 h-4 text-[#55C8D9] shrink-0" />
            </Link>
          ))}
        </div>
      </Shell>
    );
  }
}

function dirLtr(s: string) {
  return <span dir="ltr">{s}</span>;
}
