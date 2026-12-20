import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Calculator,
  CalendarClock,
  CalendarDays,
  Compass,
  Crosshair,
  GitCompare,
  GraduationCap,
  Landmark,
  Layers,
  Shield,
  Sparkles,
  Zap,
} from 'lucide-react';
import Layout from '../components/layout/Layout';
import { NAV_GROUPS } from '../components/layout/Sidebar';
import ArcticCard from '../components/ui/ArcticCard';
import StatTile from '../components/ui/StatTile';
import SectionHeading from '../components/ui/SectionHeading';
import ActionBadge, { type BadgeTone } from '../components/ui/ActionBadge';
import TacticalBar from '../components/ui/TacticalBar';
import GameImage from '../components/ui/GameImage';
import { HERO_INDEX, HERO_INDEX_BY_SLUG, SITE_COUNTS } from '../data/heroIndex';
import { GENERATIONS } from '../data/generations';
import { HERO_PORTRAITS } from '../data/imageMap';
import type { Rarity, TroopClass } from '../types';
import { useLang } from '../i18n';

type AnalyticsTab = 'class' | 'rarity' | 'coverage';
type ExplorerClass = 'all' | TroopClass;

interface LocalWorkspaceStats {
  currentPlanItems: number;
  savedPlansCount: number;
  savedPlanName: string | null;
  calendarEventsCount: number;
  nextCalendarEvent: string | null;
  comparerSavedSides: number;
}

function readLocalWorkspaceStats(): LocalWorkspaceStats {
  const empty: LocalWorkspaceStats = {
    currentPlanItems: 0,
    savedPlansCount: 0,
    savedPlanName: null,
    calendarEventsCount: 0,
    nextCalendarEvent: null,
    comparerSavedSides: 0,
  };
  try {
    const rawCurrent = localStorage.getItem('movax-calc-current-v1');
    if (rawCurrent) {
      const parsed = JSON.parse(rawCurrent) as { plan?: unknown[] };
      if (Array.isArray(parsed.plan)) empty.currentPlanItems = parsed.plan.length;
    }
    const rawSaved = localStorage.getItem('movax-calc-saved-v1');
    if (rawSaved) {
      const parsed = JSON.parse(rawSaved) as Array<{ name?: string }>;
      if (Array.isArray(parsed)) {
        empty.savedPlansCount = parsed.length;
        empty.savedPlanName = parsed[0]?.name ?? null;
      }
    }
    const rawCal = localStorage.getItem('movax-calendar-events');
    if (rawCal) {
      const parsed = JSON.parse(rawCal) as Array<{ name?: string; beginTs?: number }>;
      if (Array.isArray(parsed)) {
        empty.calendarEventsCount = parsed.length;
        const now = Math.floor(Date.now() / 1000);
        const upcoming = parsed
          .filter((e) => typeof e.beginTs === 'number' && e.beginTs >= now)
          .sort((a, b) => (a.beginTs ?? 0) - (b.beginTs ?? 0));
        empty.nextCalendarEvent = upcoming[0]?.name ?? parsed[0]?.name ?? null;
      }
    }
    const rawComp = localStorage.getItem('movax-hero-comparer');
    if (rawComp) {
      const parsed = JSON.parse(rawComp) as { A?: unknown; B?: unknown };
      empty.comparerSavedSides = (parsed.A ? 1 : 0) + (parsed.B ? 1 : 0);
    }
  } catch {
    /* ignore storage errors */
  }
  return empty;
}

const CLASS_META: Record<TroopClass, { ar: string; en: string; bar: string; tone: BadgeTone; Icon: typeof Shield }> = {
  infantry: { ar: 'مشاة', en: 'Infantry', bar: 'bg-gradient-to-l from-sky-300 to-sky-500', tone: 'sky', Icon: Shield },
  lancer: { ar: 'رماح', en: 'Lancer', bar: 'bg-gradient-to-l from-emerald-300 to-emerald-500', tone: 'emerald', Icon: Zap },
  marksman: { ar: 'رماة', en: 'Marksman', bar: 'bg-gradient-to-l from-amber-300 to-amber-500', tone: 'amber', Icon: Crosshair },
};

const RARITY_META: Record<Rarity, { ar: string; en: string; bar: string; tone: BadgeTone }> = {
  mythic: { ar: 'أسطوري مطلق', en: 'Mythic', bar: 'bg-gradient-to-l from-[#EED9A3] to-[#B8934A]', tone: 'gold' },
  epic: { ar: 'ملحمي', en: 'Epic', bar: 'bg-gradient-to-l from-violet-300 to-violet-500', tone: 'violet' },
  rare: { ar: 'نادر', en: 'Rare', bar: 'bg-gradient-to-l from-sky-300 to-sky-500', tone: 'sky' },
};

export default function Home() {
  const { lang, t } = useLang();
  const ar = lang === 'ar';
  const Arrow = ar ? ArrowLeft : ArrowRight;

  const petCount = SITE_COUNTS.pets;
  const expertCount = SITE_COUNTS.experts;
  const eventCount = SITE_COUNTS.events;
  const [analyticsTab, setAnalyticsTab] = useState<AnalyticsTab>('class');
  const [explorerClass, setExplorerClass] = useState<ExplorerClass>('all');
  const [onlyMythic, setOnlyMythic] = useState(false);

  const localStats = useMemo(() => readLocalWorkspaceStats(), []);

  const sortedGenerations = useMemo(
    () => [...GENERATIONS].sort((a, b) => b.number - a.number),
    []
  );
  const latestGen = sortedGenerations[0]!;
  const latestGenerations = sortedGenerations.slice(0, 6);
  const spotlightHero = useMemo(
    () => HERO_INDEX_BY_SLUG.get(latestGen.strongestFirst[0] ?? '') ?? HERO_INDEX.find((h) => h.generation === latestGen.number),
    [latestGen]
  );

  const heroBreakdown = useMemo(() => {
    const byClass: Record<TroopClass, number> = { infantry: 0, lancer: 0, marksman: 0 };
    const byRarity: Record<Rarity, number> = { mythic: 0, epic: 0, rare: 0 };
    let withInvestment = 0;
    let withStandout = 0;
    let withFormations = 0;
    let withNameCheck = 0;

    for (const h of HERO_INDEX) {
      byClass[h.troopClass] += 1;
      byRarity[h.rarity] += 1;
      if (h.hasInvestment) withInvestment += 1;
      if (h.hasStandout) withStandout += 1;
      if (h.hasFormations) withFormations += 1;
      if (h.hasNameVerification) withNameCheck += 1;
    }

    return {
      total: HERO_INDEX.length,
      byClass,
      byRarity,
      gen1Count: HERO_INDEX.filter((h) => h.generation === 1).length,
      laterGensCount: HERO_INDEX.filter((h) => h.generation > 1).length,
      withInvestment,
      withStandout,
      withFormations,
      withNameCheck,
    };
  }, []);

  const filteredHeroes = useMemo(() => {
    return [...HERO_INDEX]
      .sort((a, b) => b.generation - a.generation)
      .filter((h) => (explorerClass === 'all' ? true : h.troopClass === explorerClass))
      .filter((h) => (onlyMythic ? h.rarity === 'mythic' : true))
      .slice(0, 6);
  }, [explorerClass, onlyMythic]);

  const moduleGroups = useMemo(
    () => NAV_GROUPS.filter((g) => g.key !== 'home' && g.key !== 'state4701' && g.key !== 'calculator'),
    []
  );

  const latestUnlockDay = String(latestGen.unlockDay);

  return (
    <Layout>
      {/* 1. Asymmetric Hero Command Header */}
      <section className="arctic-rise grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-5 mb-6 md:mb-7">
        <ArcticCard variant="gold" hudCorners className="lg:col-span-8 p-6 md:p-8 lg:p-9 relative overflow-hidden flex flex-col justify-between">
          <div
            className="absolute -top-24 -end-20 w-80 h-80 rounded-full pointer-events-none"
            style={{ background: 'radial-gradient(circle, rgba(85,200,217,0.16) 0%, rgba(85,200,217,0) 68%)' }}
            aria-hidden
          />
          <div className="relative">
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <ActionBadge tone="cyan">
                <span className="w-1.5 h-1.5 rounded-full bg-[#55C8D9]" aria-hidden />
                {ar ? 'مركز القيادة القطبي' : 'Arctic Command Center'}
              </ActionBadge>
              <ActionBadge tone="gold">
                {ar ? `تغطية حتى الجيل ${latestGen.number}` : `Gen 1–${latestGen.number} Ready`}
              </ActionBadge>
            </div>

            <h1 dir="ltr" className={`font-heading font-extrabold text-3xl sm:text-4xl lg:text-[46px] leading-[1.15] tracking-tight text-white ${ar ? 'text-right' : 'text-left'}`}>
              <span className="gold-premium-text">MOVAX</span> GUIDE
            </h1>
            <p className="mt-2.5 text-base md:text-lg font-semibold text-[#D9E6F4]">
              {ar ? 'منصّتك التكتيكية المتكاملة لعالم Whiteout Survival' : 'Your tactical command platform for Whiteout Survival'}
            </p>
            <p className="mt-2 max-w-xl text-xs md:text-sm leading-6 text-[#93A5BD]">
              {ar
                ? 'استكشف قاعدة بيانات الأبطال والأجيال والخبراء، حلّل ترسانتك، واحسب تكاليف التطوير الدقيقة من بيانات موثّقة بالمصدر — في واجهة واحدة سريعة.'
                : 'Explore verified heroes, generations, experts and events, analyze roster distribution, and plan exact upgrade costs in one fast command workspace.'}
            </p>
          </div>

          <div className="relative mt-6 md:mt-7 flex flex-wrap items-center gap-2.5 md:gap-3">
            <Link
              to="/calculator"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-l from-[#B8934A] via-[#D6AE63] to-[#EED9A3] text-[#080E18] font-bold text-sm px-5 py-2.5 shadow-[0_14px_28px_-12px_rgba(214,174,99,0.55)] hover:brightness-105 active:scale-[0.98] transition-all"
            >
              <Calculator className="w-4 h-4" strokeWidth={2.2} />
              <span>{ar ? 'فتح حاسبة التطوير' : 'Open Calculator'}</span>
              <Arrow className="w-4 h-4" />
            </Link>
            <Link
              to="/heroes"
              className="inline-flex items-center gap-2 rounded-xl bg-[#0D1626] border border-[#55C8D9]/35 text-[#E8F8FB] font-semibold text-sm px-4 py-2.5 hover:bg-[#55C8D9]/12 hover:border-[#55C8D9]/60 transition-colors"
            >
              <Shield className="w-4 h-4 text-[#55C8D9]" />
              <span>{ar ? 'استعراض الأبطال' : 'Browse Heroes'}</span>
            </Link>
            <Link
              to="/hero-comparer"
              className="inline-flex items-center gap-2 rounded-xl bg-white/[0.03] border border-white/10 text-[#C8D5E6] font-semibold text-sm px-4 py-2.5 hover:text-white hover:border-white/25 transition-colors"
            >
              <GitCompare className="w-4 h-4 text-[#93A5BD]" />
              <span>{ar ? 'مقارن التشكيلات' : 'Comparer'}</span>
            </Link>
          </div>
        </ArcticCard>

        {/* Spotlight: Actual Latest Generation */}
        <ArcticCard variant="cyan" className="lg:col-span-4 p-5 md:p-6 relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 mb-4">
            <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#55C8D9]">
              {ar ? 'أحدث جيل في الموسوعة' : 'Latest Tracked Generation'}
            </span>
            <ActionBadge tone="cyan" className="tabular-nums">
              {ar ? `اليوم ${latestUnlockDay}` : `Day ${latestUnlockDay}`}
            </ActionBadge>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative w-20 h-20 rounded-2xl overflow-hidden border border-[#55C8D9]/35 bg-[#091221] shrink-0">
              {spotlightHero && (
                <GameImage
                  src={HERO_PORTRAITS[spotlightHero.slug]}
                  alt={spotlightHero.name}
                  eager
                  className="w-full h-full object-cover object-top"
                />
              )}
            </div>
            <div className="min-w-0">
              <p className="font-heading font-extrabold text-2xl text-white tabular-nums leading-tight">
                {ar ? `الجيل ${latestGen.number}` : `Generation ${latestGen.number}`}
              </p>
              <p className="mt-1 text-sm font-semibold text-[#EED9A3] truncate">
                {ar ? `الأبرز: ${latestGen.topHeroNameAr}` : `Top: ${latestGen.topHeroName}`}
              </p>
              <p className="mt-0.5 text-[11px] text-[#8195B0]">
                {ar ? (
                  <>
                    {latestGen.heroes.length} أبطال مسجّلين · <span dir="ltr">{latestGen.topHeroName}</span>
                  </>
                ) : (
                  `${latestGen.heroes.length} tracked heroes · ${latestGen.topHeroName}`
                )}
              </p>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-white/[0.07] flex items-center justify-between gap-2">
            {spotlightHero ? (
              <Link
                to={`/heroes/${spotlightHero.slug}`}
                className="text-xs font-semibold text-[#9AE6F2] hover:text-white transition-colors"
              >
                {ar ? `ملف ${spotlightHero.nameAr}` : `${spotlightHero.name} Profile`}
              </Link>
            ) : <span />}
            <Link
              to={`/generations/${latestGen.number}`}
              className="inline-flex items-center gap-1 rounded-lg bg-[#55C8D9]/15 border border-[#55C8D9]/30 px-3 py-1.5 text-xs font-bold text-[#9AE6F2] hover:bg-[#55C8D9]/25 transition-colors"
            >
              <span>{ar ? 'فتح الجيل' : 'View Gen'}</span>
              <Arrow className="w-3.5 h-3.5" />
            </Link>
          </div>
        </ArcticCard>
      </section>

      {/* 2. KPI Telemetry Strip (100% real counts) */}
      <section className="arctic-rise arctic-delay-1 grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-6 md:mb-7" aria-label={ar ? 'إحصائيات الموسوعة' : 'Encyclopedia metrics'}>
        <StatTile
          icon={Shield}
          label={ar ? 'إجمالي الأبطال' : 'Total Heroes'}
          value={heroBreakdown.total}
          sublabel={ar ? `${heroBreakdown.byRarity.mythic} أسطوري مطلق` : `${heroBreakdown.byRarity.mythic} Mythic`}
          tooltip={ar ? 'العدد الفعلي للأبطال المسجلين في src/data/heroes.ts' : 'Exact count of heroes in src/data/heroes.ts'}
          accent="cyan"
        />
        <StatTile
          icon={Layers}
          label={ar ? 'الأجيال المغطاة' : 'Generations'}
          value={GENERATIONS.length}
          sublabel={ar ? `اليوم 0 ← ${latestUnlockDay}` : `Day 0 → ${latestUnlockDay}`}
          tooltip={ar ? 'الأجيال من 1 حتى 19 مع أيام فتح السيرفر' : 'Generations 1–19 with server unlock days'}
          accent="gold"
        />
        <StatTile
          icon={GraduationCap}
          label={ar ? 'نظام الخبراء' : 'Experts'}
          value={expertCount ?? '—'}
          sublabel={ar ? 'مهارات ومواهب موثّقة' : 'Skills & affinity data'}
          tooltip={ar ? 'العدد الفعلي من src/data/experts.ts (يُحمَّل كسولًا)' : 'Exact count from src/data/experts.ts (lazy-loaded)'}
          accent="emerald"
        />
        <StatTile
          icon={CalendarDays}
          label={ar ? 'الفعاليات والأدلة' : 'Tracked Events'}
          value={eventCount ?? '—'}
          sublabel={petCount != null ? (ar ? `+ ${petCount} حيوانًا أليفًا` : `+ ${petCount} pets`) : (ar ? 'أدلة SVS والتحالف' : 'SVS & alliance guides')}
          tooltip={ar ? 'العدد الفعلي للفعاليات المسجلة في src/data/events.ts' : 'Exact event guides in src/data/events.ts'}
          accent="amber"
        />
      </section>

      {/* 3. Real Analytics + State 4701 Feature Bento Row */}
      <section className="arctic-rise arctic-delay-2 grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-5 mb-6 md:mb-7">
        {/* Hero Arsenal Analytics */}
        <ArcticCard className="lg:col-span-7 p-5 md:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
            <div>
              <p className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#55C8D9] mb-1">
                <BarChart3 className="w-3.5 h-3.5" />
                {ar ? 'تحليل قاعدة بيانات الأبطال' : 'Hero Database Telemetry'}
              </p>
              <h2 className="font-heading font-bold text-lg text-white">
                {ar ? 'توزيع الترسانة وحالة التوثيق' : 'Roster Distribution & Coverage'}
              </h2>
            </div>

            <div className="inline-flex items-center gap-1 rounded-xl bg-[#070C16] border border-white/[0.06] p-1">
              {(
                [
                  { id: 'class', ar: 'الفئات', en: 'Class' },
                  { id: 'rarity', ar: 'الندرة', en: 'Rarity' },
                  { id: 'coverage', ar: 'التوثيق', en: 'Coverage' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setAnalyticsTab(tab.id)}
                  className={`px-3 py-1 rounded-lg text-[11.5px] font-bold transition-colors ${
                    analyticsTab === tab.id
                      ? 'bg-[#55C8D9]/18 text-[#9AE6F2] border border-[#55C8D9]/35'
                      : 'text-[#8195B0] hover:text-white border border-transparent'
                  }`}
                >
                  {ar ? tab.ar : tab.en}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            {analyticsTab === 'class' &&
              (['infantry', 'lancer', 'marksman'] as TroopClass[]).map((cls) => (
                <TacticalBar
                  key={cls}
                  label={ar ? CLASS_META[cls].ar : CLASS_META[cls].en}
                  value={heroBreakdown.byClass[cls]}
                  max={heroBreakdown.total}
                  colorClass={CLASS_META[cls].bar}
                  meta={ar ? 'بطلًا' : 'heroes'}
                />
              ))}

            {analyticsTab === 'rarity' &&
              (['mythic', 'epic', 'rare'] as Rarity[]).map((rar) => (
                <TacticalBar
                  key={rar}
                  label={ar ? RARITY_META[rar].ar : RARITY_META[rar].en}
                  value={heroBreakdown.byRarity[rar]}
                  max={heroBreakdown.total}
                  colorClass={RARITY_META[rar].bar}
                  meta={ar ? 'بطلًا' : 'heroes'}
                />
              ))}

            {analyticsTab === 'coverage' && (
              <>
                <TacticalBar
                  label={ar ? 'تحليل الاستثمار (Investment)' : 'Investment Analysis'}
                  value={heroBreakdown.withInvestment}
                  max={heroBreakdown.total}
                  colorClass="bg-gradient-to-l from-[#EED9A3] to-[#B8934A]"
                />
                <TacticalBar
                  label={ar ? 'نقاط التميز (Stands Out)' : 'Standout Highlights'}
                  value={heroBreakdown.withStandout}
                  max={heroBreakdown.total}
                  colorClass="bg-gradient-to-l from-[#9AE6F2] to-[#55C8D9]"
                />
                <TacticalBar
                  label={ar ? 'التحقق من الاسم العربي' : 'Arabic Name Verification'}
                  value={heroBreakdown.withNameCheck}
                  max={heroBreakdown.total}
                  colorClass="bg-gradient-to-l from-emerald-300 to-emerald-500"
                />
                <TacticalBar
                  label={ar ? 'تشكيلات موثقة داخل ملف البطل' : 'Embedded Formations'}
                  value={heroBreakdown.withFormations}
                  max={heroBreakdown.total}
                  colorClass="bg-gradient-to-l from-amber-300 to-amber-500"
                />
              </>
            )}
          </div>

          <div className="mt-5 pt-4 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-[#8195B0]">
            <span>
              {ar
                ? `الجيل 1: ${heroBreakdown.gen1Count} بطلًا · الأجيال 2–${latestGen.number}: ${heroBreakdown.laterGensCount} بطلًا`
                : `Gen 1: ${heroBreakdown.gen1Count} heroes · Gen 2–${latestGen.number}: ${heroBreakdown.laterGensCount} heroes`}
            </span>
            <Link to="/heroes" className="font-semibold text-[#55C8D9] hover:text-[#9AE6F2]">
              {ar ? 'فتح جدول الأبطال الكامل ←' : 'Explore full roster →'}
            </Link>
          </div>
        </ArcticCard>

        {/* Featured State 4701 Hub */}
        <Link to="/state-4701" className="lg:col-span-5 group block">
          <ArcticCard variant="gold" interactive className="h-full p-5 md:p-6 flex flex-col justify-between relative overflow-hidden">
            <div
              className="absolute -bottom-16 -start-12 w-56 h-56 rounded-full pointer-events-none"
              style={{ background: 'radial-gradient(circle, rgba(214,174,99,0.16) 0%, rgba(214,174,99,0) 68%)' }}
              aria-hidden
            />
            <div className="relative">
              <div className="flex items-center justify-between gap-2 mb-4">
                <span className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#D6AE63]/14 border border-[#D6AE63]/40 text-[#EED9A3]">
                  <Landmark className="w-6 h-6" strokeWidth={1.8} />
                </span>
                <ActionBadge tone="gold">{ar ? 'مركز المقاطعة' : 'State Hub'}</ActionBadge>
              </div>

              <h2 className="font-heading font-extrabold text-2xl text-white group-hover:text-[#EED9A3] transition-colors">
                {ar ? 'مركز المقاطعة 4701' : 'State 4701 Center'}
              </h2>
              <p className="mt-0.5 text-xs font-medium text-[#8195B0]" dir={ar ? 'ltr' : 'rtl'}>
                {ar ? 'State 4701 Tracking Platform' : 'منصة متابعة المقاطعة 4701'}
              </p>
              <p className="mt-3 text-xs md:text-[13px] leading-6 text-[#B6C5D8]">
                {ar
                  ? 'بوابة مخصصة للوصول إلى منصة متابعة بيانات وإحصائيات المقاطعة 4701 بكامل الشاشة.'
                  : 'Dedicated gateway to open and share the State 4701 tracking platform at full screen.'}
              </p>

              <div className="mt-4 rounded-xl bg-[#080E18]/80 border border-white/[0.06] px-3.5 py-2.5">
                <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#D6AE63]">
                  {ar ? 'إعداد وتطوير' : 'Developed by'}
                </p>
                <p className="mt-0.5 text-sm font-bold text-[#F5E6BE]">خالد ابن الوليد</p>
                <p className="text-[11px] text-[#93A5BD]" dir="ltr">Khaled Ibn Al-Walid</p>
              </div>
            </div>

            <div className="relative mt-5 flex items-center justify-between">
              <span className="text-[11px] text-[#7A8FA9]" dir="ltr">state-4701.wos-community</span>
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-l from-[#B8934A] to-[#D6AE63] px-4 py-2 text-xs font-bold text-[#080E18] group-hover:brightness-105 transition-all">
                <span>{ar ? 'دخول المركز' : 'Enter Center'}</span>
                <Arrow className="w-3.5 h-3.5" />
              </span>
            </div>
          </ArcticCard>
        </Link>
      </section>

      {/* 4. Tactical Operations Row (real localStorage state) */}
      <section className="arctic-rise arctic-delay-3 mb-7 md:mb-8">
        <SectionHeading
          kicker={ar ? 'الأدوات التفاعلية' : 'Tactical Workspace'}
          title={ar ? 'عملياتك وأدوات التحليل' : 'Active Tools & Saved State'}
          subtitle={ar ? 'الحالة تُقرأ مباشرةً من حفظك المحلي على هذا الجهاز' : 'Status read directly from your local browser storage'}
        />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link to="/calculator" className="group block">
            <ArcticCard interactive className="h-full p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#D6AE63]/12 border border-[#D6AE63]/30 text-[#EED9A3]">
                    <Calculator className="w-5 h-5" />
                  </span>
                  <ActionBadge tone={localStats.currentPlanItems > 0 ? 'gold' : 'slate'} className="tabular-nums">
                    {localStats.currentPlanItems > 0
                      ? ar ? `${localStats.currentPlanItems} عناصر نشطة` : `${localStats.currentPlanItems} active`
                      : ar ? 'جاهزة' : 'Ready'}
                  </ActionBadge>
                </div>
                <h3 className="font-heading font-bold text-base text-white group-hover:text-[#EED9A3] transition-colors">
                  {ar ? 'حاسبة التطوير' : 'Upgrade Calculator'}
                </h3>
                <p className="mt-1.5 text-xs leading-5 text-[#8195B0]">
                  {localStats.savedPlansCount > 0
                    ? ar
                      ? `لديك ${localStats.savedPlansCount} خطط محفوظة${localStats.savedPlanName ? ` — أحدثها: ${localStats.savedPlanName}` : ''}.`
                      : `${localStats.savedPlansCount} saved plan(s)${localStats.savedPlanName ? ` — latest: ${localStats.savedPlanName}` : ''}.`
                    : ar
                      ? 'المباني والكريستال والأبحاث والقوات وعتاد الحاكم والأبطال في خطة واحدة.'
                      : 'Plan buildings, Fire Crystals, research, troops and gear in one queue.'}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#EED9A3]">
                {ar ? 'فتح الحاسبة' : 'Launch Calculator'}
                <Arrow className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5 rtl:group-hover:-translate-x-0.5 ltr:group-hover:translate-x-0.5" />
              </span>
            </ArcticCard>
          </Link>

          <Link to="/hero-comparer" className="group block">
            <ArcticCard interactive className="h-full p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#55C8D9]/12 border border-[#55C8D9]/30 text-[#9AE6F2]">
                    <GitCompare className="w-5 h-5" />
                  </span>
                  <ActionBadge tone={localStats.comparerSavedSides > 0 ? 'cyan' : 'slate'} className="tabular-nums">
                    {localStats.comparerSavedSides > 0
                      ? ar ? `${localStats.comparerSavedSides}/2 تشكيلة` : `${localStats.comparerSavedSides}/2 saved`
                      : ar ? 'تشكيلتان' : 'A vs B'}
                  </ActionBadge>
                </div>
                <h3 className="font-heading font-bold text-base text-white group-hover:text-[#9AE6F2] transition-colors">
                  {ar ? 'مقارن الأبطال والتشكيلات' : 'Hero & Formation Comparer'}
                </h3>
                <p className="mt-1.5 text-xs leading-5 text-[#8195B0]">
                  {ar
                    ? 'قارن تشكيلتين حسب نوع المعركة (ميدان، حشد، حامية، دب) مع الحفظ المحلي.'
                    : 'Compare two formations across battle modes with local save support.'}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#55C8D9]">
                {ar ? 'بدء المقارنة' : 'Compare Now'}
                <Arrow className="w-3.5 h-3.5" />
              </span>
            </ArcticCard>
          </Link>

          <Link to="/smart-calendar" className="group block">
            <ArcticCard interactive className="h-full p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-emerald-500/12 border border-emerald-400/25 text-emerald-300">
                    <CalendarClock className="w-5 h-5" />
                  </span>
                  <ActionBadge tone={localStats.calendarEventsCount > 0 ? 'emerald' : 'slate'} className="tabular-nums">
                    {localStats.calendarEventsCount > 0
                      ? ar ? `${localStats.calendarEventsCount} حدث محلي` : `${localStats.calendarEventsCount} local`
                      : ar ? 'مجاني' : 'Free'}
                  </ActionBadge>
                </div>
                <h3 className="font-heading font-bold text-base text-white group-hover:text-emerald-300 transition-colors">
                  {ar ? 'التقويم الذكي' : 'Smart Calendar'}
                </h3>
                <p className="mt-1.5 text-xs leading-5 text-[#8195B0]">
                  {localStats.nextCalendarEvent
                    ? ar
                      ? `أقرب حدث مضاف محليًا: ${localStats.nextCalendarEvent}.`
                      : `Next saved local event: ${localStats.nextCalendarEvent}.`
                    : ar
                      ? 'تابع جدول الفعاليات المجتمعية وأضف مواعيد تحالفك المخصصة محليًا.'
                      : 'Track community events and add your own local alliance schedule.'}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-300">
                {ar ? 'عرض التقويم' : 'Open Calendar'}
                <Arrow className="w-3.5 h-3.5" />
              </span>
            </ArcticCard>
          </Link>
        </div>
      </section>

      {/* 5. Interactive Hero Explorer + Generations Timeline */}
      <section className="arctic-rise arctic-delay-4 grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-5 mb-7 md:mb-8">
        {/* Filterable Heroes Explorer */}
        <div className="lg:col-span-7">
          <SectionHeading
            kicker={ar ? 'مستكشف الأبطال' : 'Hero Explorer'}
            title={ar ? 'أحدث الأبطال حسب الفئة' : 'Latest Heroes by Class'}
            actionTo="/heroes"
            actionLabel={t('viewAll')}
          />

          <div className="flex flex-wrap items-center gap-1.5 mb-4">
            {(
              [
                { id: 'all', ar: 'الكل', en: 'All', Icon: Sparkles },
                { id: 'infantry', ar: 'مشاة', en: 'Infantry', Icon: Shield },
                { id: 'lancer', ar: 'رماح', en: 'Lancer', Icon: Zap },
                { id: 'marksman', ar: 'رماة', en: 'Marksman', Icon: Crosshair },
              ] as const
            ).map(({ id, ar: lAr, en: lEn, Icon }) => {
              const active = explorerClass === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setExplorerClass(id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11.5px] font-semibold transition-all ${
                    active
                      ? 'bg-[#55C8D9]/18 text-[#9AE6F2] border-[#55C8D9]/45'
                      : 'bg-[#0D1626] text-[#93A5BD] border-white/[0.06] hover:text-white hover:border-white/20'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{ar ? lAr : lEn}</span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setOnlyMythic((v) => !v)}
              className={`sm:ms-auto inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11.5px] font-semibold transition-all ${
                onlyMythic
                  ? 'bg-[#D6AE63]/18 text-[#EED9A3] border-[#D6AE63]/45'
                  : 'bg-[#0D1626] text-[#93A5BD] border-white/[0.06] hover:text-white'
              }`}
            >
              <span>{ar ? 'أسطوري فقط' : 'Mythic only'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {filteredHeroes.map((h) => {
              const cls = CLASS_META[h.troopClass];
              const rar = RARITY_META[h.rarity];
              const ClsIcon = cls.Icon;
              return (
                <Link key={h.slug} to={`/heroes/${h.slug}`} className="group block">
                  <ArcticCard interactive className="p-3.5 flex items-center gap-3.5">
                    <div className="relative w-14 h-14 rounded-xl overflow-hidden border border-white/10 bg-[#080E18] shrink-0">
                      <GameImage
                        src={HERO_PORTRAITS[h.slug]}
                        alt={h.name}
                        className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-bold text-[#F2F6FB] group-hover:text-[#EED9A3] transition-colors truncate">
                          {ar ? h.nameAr : h.name}
                        </p>
                        <span className="text-[10.5px] font-bold text-[#55C8D9] tabular-nums shrink-0">
                          {ar ? `ج${h.generation}` : `G${h.generation}`}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#7A8FA9] truncate" dir="ltr">
                        {ar ? h.name : h.nameAr}
                      </p>
                      <div className="mt-1.5 flex items-center gap-1.5">
                        <ActionBadge tone={cls.tone} className="px-2 py-0 text-[10px]">
                          <ClsIcon className="w-2.5 h-2.5" />
                          {ar ? cls.ar : cls.en}
                        </ActionBadge>
                        <ActionBadge tone={rar.tone} className="px-2 py-0 text-[10px]">
                          {ar ? rar.ar : rar.en}
                        </ActionBadge>
                      </div>
                    </div>
                  </ArcticCard>
                </Link>
              );
            })}
          </div>
          {filteredHeroes.length === 0 && (
            <ArcticCard variant="subtle" className="p-6 text-center text-xs text-[#8195B0]">
              {ar ? 'لا يوجد أبطال يطابقون هذه التصفية.' : 'No heroes match the active filters.'}
            </ArcticCard>
          )}
        </div>

        {/* Real Generations Timeline */}
        <div className="lg:col-span-5">
          <SectionHeading
            kicker={ar ? 'خط الزمن' : 'Release Timeline'}
            title={ar ? 'الأجيال الحديثة' : 'Latest Generations'}
            actionTo="/generations"
            actionLabel={t('viewAll')}
          />

          <ArcticCard className="p-4 md:p-5">
            <ol className="relative space-y-2.5 before:content-[''] before:absolute before:inset-y-2 before:start-[19px] before:w-px before:bg-gradient-to-b before:from-[#55C8D9]/60 before:via-[#D6AE63]/40 before:to-transparent">
              {latestGenerations.map((g, idx) => (
                <li key={g.slug} className="relative ps-10">
                  <span
                    className={`absolute start-[13px] top-1/2 -translate-y-1/2 w-[13px] h-[13px] rounded-full border-2 ${
                      idx === 0
                        ? 'bg-[#55C8D9] border-[#080E18] shadow-[0_0_10px_#55C8D9]'
                        : 'bg-[#0D1626] border-[#D6AE63]/60'
                    }`}
                    aria-hidden
                  />
                  <Link
                    to={`/generations/${g.number}`}
                    className="group flex items-center justify-between gap-3 rounded-xl bg-white/[0.025] hover:bg-[#55C8D9]/[0.08] border border-white/[0.05] hover:border-[#55C8D9]/30 px-3.5 py-2.5 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-[13px] font-bold text-[#F2F6FB] group-hover:text-[#9AE6F2] transition-colors">
                        {ar ? `الجيل ${g.number}` : `Generation ${g.number}`}
                      </p>
                      <p className="text-[11px] text-[#8195B0] truncate">
                        {ar ? `الأبرز: ${g.topHeroNameAr}` : `Top: ${g.topHeroName}`}
                      </p>
                    </div>
                    <span className="text-[11px] font-semibold text-[#EED9A3] bg-[#D6AE63]/10 border border-[#D6AE63]/25 rounded-lg px-2 py-0.5 tabular-nums shrink-0">
                      {ar ? `اليوم ${g.unlockDay}` : `Day ${g.unlockDay}`}
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </ArcticCard>
        </div>
      </section>

      {/* 6. Platform Modules Directory */}
      <section className="mb-4">
        <SectionHeading
          kicker={ar ? 'خريطة المنصة' : 'Platform Directory'}
          title={t('sections')}
          subtitle={ar ? 'وصول مباشر لجميع أقسام الموسوعة والأدلة' : 'Direct access to every encyclopedia module and guide'}
          trailing={
            <Link
              to="/archive"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#93A5BD] hover:text-white transition-colors"
            >
              <Compass className="w-3.5 h-3.5 text-[#55C8D9]" />
              {ar ? 'الأرشيف الكامل' : 'Full Archive'}
            </Link>
          }
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
          {moduleGroups.map((g) => {
            const Icon = g.icon;
            return (
              <Link key={g.key} to={g.to} className="group block">
                <ArcticCard interactive className="h-full p-4 flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#0D1626] border border-white/[0.08] text-[#55C8D9] group-hover:border-[#55C8D9]/40 group-hover:text-[#9AE6F2] transition-colors">
                      <Icon className="w-[18px] h-[18px]" strokeWidth={1.85} />
                    </span>
                    {g.subs.length > 0 && (
                      <span className="text-[10.5px] font-semibold text-[#7A8FA9] bg-white/[0.04] border border-white/[0.06] rounded-full px-2 py-0.5 tabular-nums">
                        {g.subs.length} {ar ? 'فرعي' : 'sub'}
                      </span>
                    )}
                  </div>
                  <div>
                    <h3 className="font-heading font-bold text-[15px] text-[#F2F6FB] group-hover:text-[#EED9A3] transition-colors">
                      {t(g.labelKey)}
                    </h3>
                    <p className="mt-1 text-[11.5px] leading-5 text-[#7A8FA9]">
                      {ar ? g.descAr : g.descEn}
                    </p>
                  </div>
                </ArcticCard>
              </Link>
            );
          })}
        </div>
      </section>
    </Layout>
  );
}
