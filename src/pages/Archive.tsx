// MOVAX GUIDE — Archive page.
// Static reference data for buildings, resources, research, troops, gear,
// charms, items, and core game data. No interactive calculators here.
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Archive as ArchiveIcon,
  Building2,
  Calculator,
  ChevronLeft,
  ChevronRight,
  Coins,
  Crown,
  Database,
  FlaskConical,
  Gem,
  GraduationCap,
  Layers,
  Package,
  PawPrint,
  Search,
  Shield,
  Swords,
  Wrench,
  X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import Layout from '../components/layout/Layout';
import ArcticCard from '../components/ui/ArcticCard';
import ActionBadge from '../components/ui/ActionBadge';
import StatTile from '../components/ui/StatTile';
import SectionHeading from '../components/ui/SectionHeading';
import { useLang } from '../i18n';
import {
  BUILDINGS_LIB, RESEARCH_LIB, TROOPS_LIB, PETS_LIB,
  CHIEF_GEAR_SLOTS, CHARM_SLOTS, HERO_GEAR_SLOTS, ITEMS_LIB,
  EXPERTS_LIB,
} from '../data/sections';

const ARCHIVE_CATEGORIES: Array<{
  key: string;
  icon: LucideIcon;
  tone: 'cyan' | 'gold' | 'emerald' | 'sky' | 'amber' | 'violet' | 'rose';
  label: string;
  labelAr: string;
  count: number;
  to: string;
}> = [
  { key: 'buildings', icon: Building2, tone: 'cyan', label: 'Buildings', labelAr: 'المباني', count: 0, to: '/sections/buildings' },
  { key: 'resources', icon: Coins, tone: 'gold', label: 'Resources', labelAr: 'الموارد', count: 0, to: '/economy' },
  { key: 'research', icon: FlaskConical, tone: 'sky', label: 'Research', labelAr: 'الأبحاث', count: 0, to: '/sections/research' },
  { key: 'troops', icon: Swords, tone: 'rose', label: 'Troops', labelAr: 'القوات', count: 0, to: '/sections/troops' },
  { key: 'chief-gear', icon: Crown, tone: 'gold', label: 'Chief Gear', labelAr: 'عتاد الحاكم', count: 0, to: '/development' },
  { key: 'charms', icon: Gem, tone: 'emerald', label: 'Charms', labelAr: 'تمائم الحاكم', count: 0, to: '/development' },
  { key: 'hero-gear', icon: Shield, tone: 'cyan', label: 'Hero Gear', labelAr: 'عتاد الأبطال', count: 0, to: '/development' },
  { key: 'items', icon: Package, tone: 'amber', label: 'Items', labelAr: 'العناصر والمستلزمات', count: 0, to: '/sections/resources' },
  { key: 'experts', icon: GraduationCap, tone: 'violet', label: 'Experts', labelAr: 'الخبراء', count: 0, to: '/experts' },
  { key: 'pets', icon: PawPrint, tone: 'emerald', label: 'Pets', labelAr: 'الحيوانات الأليفة', count: 0, to: '/sections/pets' },
];

const ICON_TONE_CLASSES: Record<string, string> = {
  cyan: 'bg-[#55C8D9]/12 border-[#55C8D9]/25 text-[#55C8D9]',
  gold: 'bg-[#D6AE63]/12 border-[#D6AE63]/30 text-[#EED9A3]',
  emerald: 'bg-emerald-500/12 border-emerald-400/25 text-emerald-300',
  sky: 'bg-sky-500/12 border-sky-400/25 text-sky-300',
  amber: 'bg-amber-500/12 border-amber-400/25 text-amber-300',
  violet: 'bg-violet-500/12 border-violet-400/25 text-violet-300',
  rose: 'bg-rose-500/12 border-rose-400/25 text-rose-300',
};

const COPY = {
  ar: {
    breadcrumbHome: 'الرئيسية',
    breadcrumb: 'الأرشيف',
    kicker: 'الأرشيف المرجعي',
    badge: 'بيانات ثابتة',
    title: 'الأرشيف — معلومات اللعبة الثابتة',
    intro: 'مرجع للمعلومات الثابتة الخاصة باللعبة: المباني، الموارد، الأبحاث، القوات، العتاد، التمائم، العناصر، والبيانات الأساسية. هذا الأرشيف للعرض والمرجع فقط؛ الحاسبات التفاعلية تبقى في أدواتها المناسبة.',
    searchPlaceholder: 'البحث في الأرشيف…',
    noResults: 'لا نتائج مطابقة.',
    clearSearch: 'مسح البحث',
    notePrefix: 'البيانات من مجموعة ',
    noteSuffix: '. الأسماء العربية تُستخدم عند توفرها.',
    statCats: 'الأقسام المرجعية',
    statRecords: 'السجلات الفريدة المفهرسة',
    statRecordsSub: 'دون احتساب العناصر مرتين',
    statItems: 'العناصر والمستلزمات',
    indexKicker: 'فهرس المراجع',
    indexTitle: 'استعراض أقسام الأرشيف',
    refLabel: 'مرجع',
    openRef: 'افتح المرجع',
    itemUnit: 'عنصر',
    quickKicker: 'وصول سريع',
    quickTitle: 'روابط سريعة للأدوات التفاعلية',
  },
  en: {
    breadcrumbHome: 'Home',
    breadcrumb: 'Archive',
    kicker: 'Reference Archive',
    badge: 'Static Data',
    title: 'Archive — Static Game Data',
    intro: 'Reference for static game data: buildings, resources, research, troops, gear, charms, items, and core data. This archive is for viewing and reference only; interactive calculators remain in their respective tools.',
    searchPlaceholder: 'Search archive…',
    noResults: 'No matching results.',
    clearSearch: 'Clear search',
    notePrefix: 'Data from ',
    noteSuffix: '. Arabic names are used where available.',
    statCats: 'Reference Sections',
    statRecords: 'Unique Indexed Records',
    statRecordsSub: 'Without double-counting items',
    statItems: 'Items & Supplies',
    indexKicker: 'Reference Index',
    indexTitle: 'Browse Archive Categories',
    refLabel: 'Reference',
    openRef: 'Open reference',
    itemUnit: 'items',
    quickKicker: 'Quick Access',
    quickTitle: 'Quick links to interactive tools',
  },
} as const;

export default function Archive() {
  const { lang } = useLang();
  const ar = lang === 'ar';
  const c = COPY[lang];
  const Crumb = ar ? ChevronLeft : ChevronRight;
  const [query, setQuery] = useState('');

  // Count items per category for display
  const counts = useMemo(() => ({
    buildings: BUILDINGS_LIB.length,
    resources: ITEMS_LIB.length,
    research: RESEARCH_LIB.length,
    troops: TROOPS_LIB.length,
    'chief-gear': CHIEF_GEAR_SLOTS.length,
    charms: CHARM_SLOTS.length,
    'hero-gear': HERO_GEAR_SLOTS.length,
    items: ITEMS_LIB.length,
    experts: EXPERTS_LIB.length,
    pets: PETS_LIB.length,
  }), []);

  const uniqueRecordsTotal = useMemo(
    () =>
      BUILDINGS_LIB.length +
      RESEARCH_LIB.length +
      TROOPS_LIB.length +
      PETS_LIB.length +
      CHIEF_GEAR_SLOTS.length +
      CHARM_SLOTS.length +
      HERO_GEAR_SLOTS.length +
      ITEMS_LIB.length +
      EXPERTS_LIB.length,
    [],
  );

  const categories = useMemo(() => {
    const all = ARCHIVE_CATEGORIES.map((cat) => ({
      ...cat,
      count: counts[cat.key as keyof typeof counts] ?? 0,
    }));
    const needle = query.trim().toLocaleLowerCase('ar');
    if (!needle) return all;
    return all.filter(
      (cat) =>
        cat.label.toLocaleLowerCase('en').includes(needle) ||
        cat.labelAr.toLocaleLowerCase('ar').includes(needle) ||
        cat.key.includes(needle),
    );
  }, [counts, query]);

  return (
    <Layout>
      <div className="space-y-6 md:space-y-8 arctic-rise">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-[#7A8FA9]">
          <Link to="/" className="hover:text-[#9AE6F2] transition-colors">{c.breadcrumbHome}</Link>
          <Crumb className="w-3.5 h-3.5 text-[#4A5D75]" />
          <span className="text-[#9AE6F2] font-semibold">{c.breadcrumb}</span>
        </nav>

        <ArcticCard variant="cyan" hudCorners className="p-6 md:p-8 lg:p-10">
          <div className="flex flex-col md:flex-row md:items-start gap-5">
            <div className="w-12 h-12 md:w-14 md:h-14 rounded-2xl bg-[#55C8D9]/12 border border-[#55C8D9]/30 flex items-center justify-center shrink-0 text-[#55C8D9]">
              <ArchiveIcon className="w-6 h-6 md:w-7 md:h-7" strokeWidth={1.8} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 mb-2.5">
                <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#55C8D9]">{c.kicker}</span>
                <ActionBadge tone="cyan">
                  <Database className="w-3 h-3" />
                  <span>{c.badge}</span>
                </ActionBadge>
              </div>
              <h1 className="font-heading font-bold text-2xl sm:text-3xl md:text-4xl text-[#F2F6FB] tracking-tight leading-tight">
                {c.title}
              </h1>
              <p className="mt-3 text-sm md:text-[15px] text-[#B6C5D8] leading-relaxed max-w-3xl">
                {c.intro}
              </p>
              <p className="mt-3 text-xs text-[#7A8FA9]">
                {c.notePrefix}
                <span dir="ltr" className="text-[#9AE6F2] font-mono">whiteout-survival-data@0.12.0</span>
                {c.noteSuffix}
              </p>
            </div>
          </div>
        </ArcticCard>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4">
          <StatTile icon={Layers} label={c.statCats} value={ARCHIVE_CATEGORIES.length} accent="cyan" />
          <StatTile
            icon={Database}
            label={c.statRecords}
            value={uniqueRecordsTotal}
            sublabel={c.statRecordsSub}
            accent="gold"
          />
          <StatTile icon={Package} label={c.statItems} value={ITEMS_LIB.length} accent="amber" />
        </div>

        <section>
          <SectionHeading
            kicker={c.indexKicker}
            title={c.indexTitle}
            trailing={
              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-[#7A8FA9] absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={c.searchPlaceholder}
                  aria-label={c.searchPlaceholder}
                  className="w-full rounded-xl bg-[#070C16] border border-white/[0.08] focus:border-[#55C8D9]/60 focus:outline-none text-sm text-[#F2F6FB] placeholder:text-[#5D718C] ps-10 pe-9 py-2.5 transition-colors"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label={c.clearSearch}
                    className="absolute top-1/2 -translate-y-1/2 end-2.5 p-1 text-[#7A8FA9] hover:text-[#F2F6FB] transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            }
          />

          {categories.length === 0 ? (
            <ArcticCard variant="subtle" className="p-8 text-center">
              <p className="text-sm text-[#93A5BD]">{c.noResults}</p>
            </ArcticCard>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {categories.map((cat) => {
                const Icon = cat.icon;
                const iconCls = ICON_TONE_CLASSES[cat.tone] ?? ICON_TONE_CLASSES.cyan;
                return (
                  <Link key={cat.key} to={cat.to} className="group block focus:outline-none">
                    <ArcticCard interactive className="h-full p-5 flex flex-col gap-4">
                      <div className="flex items-start justify-between gap-3">
                        <span className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 ${iconCls}`}>
                          <Icon className="w-5 h-5" strokeWidth={1.8} />
                        </span>
                        <ActionBadge tone="slate">{c.refLabel}</ActionBadge>
                      </div>

                      <div className="flex-1">
                        <h3 className="font-heading font-bold text-lg text-[#F2F6FB] group-hover:text-[#9AE6F2] transition-colors">
                          {ar ? cat.labelAr : cat.label}
                        </h3>
                        <p className="mt-1 text-xs text-[#93A5BD] tabular-nums">
                          {cat.count} {c.itemUnit}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between text-xs font-semibold text-[#55C8D9] group-hover:text-[#9AE6F2] transition-colors">
                        <span>{c.openRef}</span>
                        <Crumb className="w-3.5 h-3.5" />
                      </div>
                    </ArcticCard>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        <ArcticCard variant="gold" className="p-5 md:p-6">
          <SectionHeading kicker={c.quickKicker} title={c.quickTitle} className="mb-4" />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Link
              to="/calculator"
              className="group rounded-xl bg-[#070C16]/80 border border-[#D6AE63]/25 hover:border-[#D6AE63]/55 px-4 py-3.5 flex items-center gap-3 transition-colors"
            >
              <span className="w-9 h-9 rounded-lg bg-[#D6AE63]/12 text-[#EED9A3] flex items-center justify-center shrink-0">
                <Calculator className="w-4 h-4" />
              </span>
              <span className="text-sm font-bold text-[#F5E6BE] flex-1">
                {ar ? 'حاسبة التطوير' : 'Upgrade Calculator'}
              </span>
              <Crumb className="w-4 h-4 text-[#B8934A] group-hover:text-[#EED9A3]" />
            </Link>
            <Link
              to="/development"
              className="group rounded-xl bg-[#070C16]/80 border border-[#55C8D9]/25 hover:border-[#55C8D9]/55 px-4 py-3.5 flex items-center gap-3 transition-colors"
            >
              <span className="w-9 h-9 rounded-lg bg-[#55C8D9]/12 text-[#9AE6F2] flex items-center justify-center shrink-0">
                <Wrench className="w-4 h-4" />
              </span>
              <span className="text-sm font-bold text-[#E8F8FB] flex-1">
                {ar ? 'التطوير' : 'Development'}
              </span>
              <Crumb className="w-4 h-4 text-[#55C8D9] group-hover:text-[#9AE6F2]" />
            </Link>
            <Link
              to="/economy"
              className="group rounded-xl bg-[#070C16]/80 border border-emerald-400/25 hover:border-emerald-400/55 px-4 py-3.5 flex items-center gap-3 transition-colors"
            >
              <span className="w-9 h-9 rounded-lg bg-emerald-500/12 text-emerald-300 flex items-center justify-center shrink-0">
                <Coins className="w-4 h-4" />
              </span>
              <span className="text-sm font-bold text-emerald-50 flex-1">
                {ar ? 'الاقتصاد' : 'Economy'}
              </span>
              <Crumb className="w-4 h-4 text-emerald-400 group-hover:text-emerald-200" />
            </Link>
          </div>
        </ArcticCard>
      </div>
    </Layout>
  );
}
