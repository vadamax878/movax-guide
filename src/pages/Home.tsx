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
  infantry: { ar: 'مشاة', en: 'Infantry', bar: 'bg-gradient-to-l from-[#D6AE63] to-[#B8934A]', tone: 'gold', Icon: Shield },
  lancer: { ar: 'رماح', en: 'Lancer', bar: 'bg-gradient-to-l from-[#F0D9A0] to-[#D6AE63]', tone: 'champagne', Icon: Zap },
  marksman: { ar: 'رماة', en: 'Marksman', bar: 'bg-gradient-to-l from-[#D6AE63] to-[#92703B]', tone: 'amber', Icon: Crosshair },
};

const RARITY_META: Record<Rarity, { ar: string; en: string; bar: string; tone: BadgeTone }> = {
  mythic: { ar: 'أسطوري مطلق', en: 'Mythic', bar: 'bg-gradient-to-l from-[#F0D9A0] to-[#B8934A]', tone: 'gold' },
  epic: { ar: 'ملحمي', en: 'Epic', bar: 'bg-gradient-to-l from-[#D6AE63] to-[#92703B]', tone: 'gold' },
  rare: { ar: 'نادر', en: 'Rare', bar: 'bg-gradient-to-l from-[#F0D9A0] to-[#D6AE63]', tone: 'champagne' },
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
      {/* === 1. Hero Command Section === */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 md:gap-6 mb-8 md:mb-10">
        <div className="lg:col-span-8 relative overflow-hidden group">
          <ArcticCard variant="gold" className="relative z-10 h-full p-7 md:p-9 lg:p-11 flex flex-col justify-between border border-[#D6AE63]/20">
            <div className="relative">
              <div className="flex flex-wrap items-center gap-2 mb-6">
                <ActionBadge tone="gold">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#D6AE63] shadow-[0_0_8px_#D6AE63]" aria-hidden />
                  {ar ? 'الدليل التكتيكي الفاخر' : 'Premium Tactical Guide'}
                </ActionBadge>
                <ActionBadge tone="champagne">
                  {ar ? `تغطية حتى الجيل ${latestGen.number}` : `Gen 1–${latestGen.number} Coverage`}
                </ActionBadge>
              </div>

              <h1 dir="ltr" className={`font-heading font-extrabold text-3xl sm:text-4xl lg:text-[52px] leading-[1.1] tracking-tight ${ar ? 'text-right' : 'text-left'}`}>
                <span className="lux-gold-text">MOVAX</span> GUIDE
              </h1>
              <p className="mt-4 text-base md:text-lg font-semibold text-[#F0D9A0]">
                {ar ? 'منصّتك التكتيكية الفاخرة لعالم Whiteout Survival' : 'Your premium tactical command for Whiteout Survival'}
              </p>
              <p className="mt-3 max-w-xl text-sm md:text-base leading-7 text-[#9898A2]">
                {ar
                  ? 'استكشف قاعدة بيانات الأبطال والأجيال والخبراء، وحلّل ترسانتك، واحسب تكاليف التطوير بدقة من بيانات موثقة بالمصدر.'
                  : 'Explore verified heroes, generations, experts and events. Analyze your roster and plan exact upgrade costs in one premium command workspace.'}
              </p>
            </div>

            <div className="relative mt-8 md:mt-10 flex flex-wrap items-center gap-2.5 md:gap-3">
              <Link
                to="/calculator"
                className="inline-flex items-center gap-2.5 rounded-2xl bg-gradient-to-l from-[#B8934A] via-[#D6AE63] to-[#F0D9A0] text-[#080808] font-black text-sm px-6 py-3 shadow-[0_12px_24px_-8px_rgba(214,174,99,0.45)] hover:brightness-105 active:scale-[0.97] transition-all group"
              >
                <Calculator className="w-4.5 h-4.5" strokeWidth={2.2} />
                <span>{ar ? 'افتح حاسبة التطوير' : 'Open Calculator'}</span>
                <Arrow className="w-4 h-4" />
              </Link>
              <Link
                to="/heroes"
                className="inline-flex items-center gap-2.5 rounded-2xl bg-[#101116] border border-[#D6AE63]/30 text-[#F0D9A0] font-bold text-sm px-5 py-3 hover:border-[#D6AE63]/50 hover:text-[#F2F1ED] hover:bg-[#14161E] transition-all group"
              >
                <Shield className="w-4.5 h-4.5 text-[#D6AE63]" />
                <span>{ar ? 'استعراض الأبطال' : 'Browse Heroes'}</span>
              </Link>
              <Link
                to="/hero-comparer"
                className="inline-flex items-center gap-2.5 rounded-2xl bg-white/[0.03] border border-white/10 text-[#C8D5E6] font-bold text-sm px-5 py-3 hover:text-white hover:border-white/20 transition-colors group"
              >
                <GitCompare className="w-4.5 h-4.5 text-[#9898A2]" />
                <span>{ar ? 'مقارن التشكيلات' : 'Comparer'}</span>
              </Link>
            </div>
          </ArcticCard>
        </div>

        {/* Spotlight: Latest Generation */}
        <ArcticCard variant="muted" className="lg:col-span-4 p-6 md:p-7 flex flex-col justify-between">
          <div className="relative z-10">
            <div className="flex items-center justify-between gap-2 mb-6">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#9898A2]">
                {ar ? 'أحدث جيل مدرج' : 'Latest Tracked Generation'}
              </span>
              <ActionBadge tone="gold" className="tabular-nums">
                {ar ? `اليوم ${latestUnlockDay}` : `Day ${latestUnlockDay}`}
              </ActionBadge>
            </div>

            <div className="flex items-center gap-4">
              <div className="relative w-20 h-20 rounded-2xl overflow-hidden border border-white/[0.08] bg-[#0A0B10] shrink-0">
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
                <p className="font-heading font-extrabold text-2xl text-[#F2F1ED] tabular-nums leading-tight">
                  {ar ? `الجيل ${latestGen.number}` : `Generation ${latestGen.number}`}
                </p>
                <p className="mt-1.5 text-sm font-bold text-[#F0D9A0] truncate">
                  {ar ? `الأبرز: ${latestGen.topHeroNameAr}` : `Top: ${latestGen.topHeroName}`}
                </p>
                <p className="mt-0.5 text-[11px] text-[#7A8FA9]">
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

            <div className="mt-6 pt-4 border-t border-white/[0.05] flex items-center justify-between gap-2">
              {spotlightHero ? (
                <Link
                  to={`/heroes/${spotlightHero.slug}`}
                  className="text-xs font-bold text-[#F0D9A0] hover:text-[#D6AE63] transition-colors"
                >
                  {ar ? `ملف ${spotlightHero.nameAr}` : `${spotlightHero.name} Profile`}
                </Link>
              ) : <span />}
              <Link
                to={`/generations/${latestGen.number}`}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#D6AE63]/12 border border-[#D6AE63]/25 px-3.5 py-1.5 text-xs font-bold text-[#F0D9A0] hover:bg-[#D6AE63]/20 transition-colors"
              >
                <span>{ar ? 'فتح الجيل' : 'View Gen'}</span>
                <Arrow className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </ArcticCard>
      </section>

      {/* === 2. KPI Telemetry Strip === */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-8 md:mb-10" aria-label={ar ? 'إحصائيات الموسوعة' : 'Encyclopedia metrics'}>
        <StatTile
          icon={Shield}
          label={ar ? 'إجمالي الأبطال' : 'Total Heroes'}
          value={heroBreakdown.total}
          sublabel={ar ? `${heroBreakdown.byRarity.mythic} أسطوري مطلق` : `${heroBreakdown.byRarity.mythic} Mythic`}
          tooltip={ar ? 'العدد الفعلي للأبطال المسجلين في src/data/heroes.ts' : 'Exact count of heroes in src/data/heroes.ts'}
          accent="gold"
        />
        <StatTile
          icon={Layers}
          label={ar ? 'الأجيال المغطاة' : 'Generations'}
          value={GENERATIONS.length}
          sublabel={ar ? `اليوم 0 ← ${latestUnlockDay}` : `Day 0 → ${latestUnlockDay}`}
          tooltip={ar ? 'الأجيال من 1 حتى 19 مع أيام فتح السيرفر' : 'Generations 1–19 with server unlock days'}
          accent="champagne"
        />
        <StatTile
          icon={GraduationCap}
          label={ar ? 'نظام الخبراء' : 'Experts'}
          value={expertCount ?? '—'}
          sublabel={ar ? 'مهارات ومواهب موثقة' : 'Skills & affinity data'}
          tooltip={ar ? 'العدد الفعلي من src/data/experts.ts (يُحمَّل كسولًا)' : 'Exact count from src/data/experts.ts (lazy-loaded)'}
          accent="champagne"
        />
        <StatTile
          icon={CalendarDays}
          label={ar ? 'الفعاليات والأدلة' : 'Tracked Events'}
          value={eventCount ?? '—'}
          sublabel={petCount != null ? (ar ? `+ ${petCount} حيوانًا أليفًا` : `+ ${petCount} pets`) : (ar ? 'أدلة SVS والتحالف' : 'SVS & alliance guides')}
          tooltip={ar ? 'العدد الفعلي للفعاليات المسجلة في src/data/events.ts' : 'Exact event guides in src/data/events.ts'}
          accent="gold"
        />
      </section>

      {/* === 3. Analytics + State 4701 Bento Row === */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 md:gap-6 mb-8 md:mb-10">
        <ArcticCard variant="muted" className="lg:col-span-7 p-6 md:p-7 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-48 h-48 bg-[#D6AE63]/8 rounded-full blur-[100px] pointer-events-none" />
          <div className="flex flex-wrap items-start justify-between gap-3 mb-6 relative z-10">
            <div>
              <p className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#D6AE63] mb-2">
                <BarChart3 className="w-3.5 h-3.5" />
                {ar ? 'تحليل قاعدة بيانات الأبطال' : 'Hero Database Telemetry'}
              </p>
              <h2 className="font-heading font-bold text-lg text-[#F2F1ED]">
                {ar ? 'توزيع الترسانة وحالة التوثيق' : 'Roster Distribution & Coverage'}
              </h2>
            </div>

            <div className="inline-flex items-center gap-1 rounded-2xl bg-[#0A0B10] border border-white/[0.06] p-1 relative z-10">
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
                  className={`px-3 py-1 rounded-xl text-[11.5px] font-bold transition-all ${
                    analyticsTab === tab.id
                      ? 'bg-[#D6AE63]/15 text-[#F0D9A0] border border-[#D6AE63]/35 shadow-[0_0_12px_-4px_rgba(214,174,99,0.4)]'
                      : 'text-[#7A8FA9] hover:text-[#F2F1ED] border border-transparent'
                  }`}
                >
                  {ar ? tab.ar : tab.en}
                </button>
              ))}
            </div>
          </div>

          <div className="relative z-10 space-y-5">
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
                  colorClass="bg-gradient-to-l from-[#F0D9A0] to-[#B8934A]"
                />
                <TacticalBar
                  label={ar ? 'نقاط التميز (Stands Out)' : 'Standout Highlights'}
                  value={heroBreakdown.withStandout}
                  max={heroBreakdown.total}
                  colorClass="bg-gradient-to-l from-[#D6AE63] to-[#92703B]"
                />
                <TacticalBar
                  label={ar ? 'التحقق من الاسم العربي' : 'Arabic Name Verification'}
                  value={heroBreakdown.withNameCheck}
                  max={heroBreakdown.total}
                  colorClass="bg-gradient-to-l from-[#D6AE63] to-[#92703B]"
                />
                <TacticalBar
                  label={ar ? 'تشكيلات موثقة داخل ملف البطل' : 'Embedded Formations'}
                  value={heroBreakdown.withFormations}
                  max={heroBreakdown.total}
                  colorClass="bg-gradient-to-l from-[#D6AE63] to-[#B8934A]"
                />
              </>
            )}
          </div>

          <div className="mt-6 pt-4 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-[#7A8FA9] relative z-10">
            <span>
              {ar
                ? `الجيل 1: ${heroBreakdown.gen1Count} بطلًا · الأجيال 2–${latestGen.number}: ${heroBreakdown.laterGensCount} بطلًا`
                : `Gen 1: ${heroBreakdown.gen1Count} heroes · Gen 2–${latestGen.number}: ${heroBreakdown.laterGensCount} heroes`}
            </span>
            <Link to="/heroes" className="font-bold text-[#D6AE63] hover:text-[#F0D9A0] hover:underline transition-colors">
              {ar ? 'فتح جدول الأبطال الكامل →' : 'Explore full roster →'}
            </Link>
          </div>
        </ArcticCard>

        <Link to="/state-4701" className="lg:col-span-5 group block relative z-10">
          <ArcticCard variant="muted" interactive className="h-full p-6 md:p-7 flex flex-col justify-between border border-white/[0.05]">
            <div className="relative z-10">
              <div className="flex items-center justify-between gap-2 mb-6">
                <span className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-white/[0.04] border border-white/[0.08] text-[#C8D5E6]">
                  <Landmark className="w-6 h-6" strokeWidth={1.8} />
                </span>
                <ActionBadge tone="gold">{ar ? 'مركز المقاطعة' : 'State Hub'}</ActionBadge>
              </div>

              <h2 className="font-heading font-extrabold text-2xl text-[#F2F1ED] group-hover:text-[#F0D9A0] transition-colors">
                {ar ? 'مركز المقاطعة 4701' : 'State 4701 Center'}
              </h2>
              <p className="mt-0.5 text-xs font-medium text-[#9898A2]" dir={ar ? 'ltr' : 'rtl'}>
                {ar ? 'State 4701 Tracking Platform' : 'منصة متابعة المقاطعة 4701'}
              </p>
              <p className="mt-3 text-xs md:text-[13px] leading-6 text-[#7A8FA9]">
                {ar
                  ? 'بوابة مخصصة للوصول إلى منصة متابعة بيانات وإحصائيات المقاطعة 4701 بكامل الشاشة.'
                  : 'Dedicated gateway to open and share the State 4701 tracking platform at full screen.'}
              </p>

              <div className="mt-4 rounded-2xl bg-[#0A0B10]/60 border border-white/[0.05] px-4 py-3">
                <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#9898A2]">
                  {ar ? 'إعداد وتطوير' : 'Developed by'}
                </p>
                <p className="mt-0.5 text-sm font-bold text-[#F2F1ED]">خالد ابن الوليد</p>
                <p className="text-[11px] text-[#7A8FA9]" dir="ltr">Khaled Ibn Al-Walid</p>
              </div>
            </div>

            <div className="relative mt-6 flex items-center justify-between z-10">
              <span className="text-[11px] text-[#7A8FA9]" dir="ltr">state-4701.wos-community</span>
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#D6AE63]/12 border border-[#D6AE63]/30 px-4 py-2 text-xs font-bold text-[#F0D9A0] group-hover:bg-[#D6AE63]/20 transition-all">
                <span>{ar ? 'دخول المركز' : 'Enter Center'}</span>
                <Arrow className="w-3.5 h-3.5" />
              </span>
            </div>
          </ArcticCard>
        </Link>
      </section>

      {/* === 4. Tactical Operations Row === */}
      <section className="mb-8 md:mb-10">
        <SectionHeading
          kicker={ar ? 'الأدوات التفاعلية' : 'Tactical Workspace'}
          title={ar ? 'عملياتك وأدوات التحليل' : 'Active Tools & Saved State'}
          subtitle={ar ? 'الحالة تُقرأ مباشرةً من حفظك المحلي على هذا الجهاز' : 'Status read directly from your local browser storage'}
        />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link to="/calculator" className="group block">
            <ArcticCard variant="muted" interactive className="h-full p-6 flex flex-col justify-between gap-4 border border-white/[0.04] hover:border-white/[0.08] transition-colors">
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className="inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-white/[0.04] border border-white/[0.08] text-[#C8D5E6]">
                    <Calculator className="w-5 h-5" />
                  </span>
                  <ActionBadge tone={localStats.currentPlanItems > 0 ? 'gold' : 'slate'} className="tabular-nums">
                    {localStats.currentPlanItems > 0
                      ? ar ? `${localStats.currentPlanItems} عناصر نشطة` : `${localStats.currentPlanItems} active`
                      : ar ? 'جاهزة' : 'Ready'}
                  </ActionBadge>
                </div>
                <h3 className="font-heading font-bold text-base text-[#F2F1ED] group-hover:text-[#F0D9A0] transition-colors">
                  {ar ? 'حاسبة التطوير' : 'Upgrade Calculator'}
                </h3>
                <p className="mt-1.5 text-xs leading-6 text-[#7A8FA9]">
                  {localStats.savedPlansCount > 0
                    ? ar
                      ? `لديك ${localStats.savedPlansCount} خطط محفوظة${localStats.savedPlanName ? ` — أحدثها: ${localStats.savedPlanName}` : ''}.`
                      : `${localStats.savedPlansCount} saved plan(s)${localStats.savedPlanName ? ` — latest: ${localStats.savedPlanName}` : ''}.`
                    : ar
                      ? 'المباني والكريستال والأبحاث والقوات وعتاد الحاكم والأبطال في خطة واحدة.'
                      : 'Plan buildings, Fire Crystals, research, troops and gear in one queue.'}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-[#F0D9A0]">
                {ar ? 'افتح الحاسبة' : 'Launch Calculator'}
                <Arrow className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </ArcticCard>
          </Link>

          <Link to="/hero-comparer" className="group block">
            <ArcticCard variant="muted" interactive className="h-full p-6 flex flex-col justify-between gap-4 border border-white/[0.04] hover:border-white/[0.08] transition-colors">
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className="inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-white/[0.04] border border-white/[0.08] text-[#C8D5E6]">
                    <GitCompare className="w-5 h-5" />
                  </span>
                  <ActionBadge tone={localStats.comparerSavedSides > 0 ? 'gold' : 'slate'} className="tabular-nums">
                    {localStats.comparerSavedSides > 0
                      ? ar ? `${localStats.comparerSavedSides}/2 تشكيلة` : `${localStats.comparerSavedSides}/2 saved`
                      : ar ? 'تشكيلتان' : 'A vs B'}
                  </ActionBadge>
                </div>
                <h3 className="font-heading font-bold text-base text-[#F2F1ED] group-hover:text-[#F0D9A0] transition-colors">
                  {ar ? 'مقارن الأبطال والتشكيلات' : 'Hero & Formation Comparer'}
                </h3>
                <p className="mt-1.5 text-xs leading-6 text-[#7A8FA9]">
                  {ar
                    ? 'قارن تشكيلتين حسب نوع المعركة (ميدان، حشد، حامية، دب) مع الحفظ المحلي.'
                    : 'Compare two formations across battle modes with local save support.'}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-[#C8D5E6]">
                {ar ? 'ابدأ المقارنة' : 'Compare Now'}
                <Arrow className="w-3.5 h-3.5" />
              </span>
            </ArcticCard>
          </Link>

          <Link to="/smart-calendar" className="group block">
            <ArcticCard variant="muted" interactive className="h-full p-6 flex flex-col justify-between gap-4 border border-white/[0.04] hover:border-white/[0.08] transition-colors">
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className="inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-white/[0.04] border border-white/[0.08] text-[#C8D5E6]">
                    <CalendarClock className="w-5 h-5" />
                  </span>
                  <ActionBadge tone={localStats.calendarEventsCount > 0 ? 'gold' : 'slate'} className="tabular-nums">
                    {localStats.calendarEventsCount > 0
                      ? ar ? `${localStats.calendarEventsCount} حدث محلي` : `${localStats.calendarEventsCount} local`
                      : ar ? 'مجاني' : 'Free'}
                  </ActionBadge>
                </div>
                <h3 className="font-heading font-bold text-base text-[#F2F1ED] group-hover:text-[#F0D9A0] transition-colors">
                  {ar ? 'التقويم الذكي' : 'Smart Calendar'}
                </h3>
                <p className="mt-1.5 text-xs leading-6 text-[#7A8FA9]">
                  {localStats.nextCalendarEvent
                    ? ar
                      ? `أقرب حدث مضاف محليًا: ${localStats.nextCalendarEvent}.`
                      : `Next saved local event: ${localStats.nextCalendarEvent}.`
                    : ar
                      ? 'تابع جدول الفعاليات المجتمعية وأضف مواعيد تحالفك المخصصة محليًا.'
                      : 'Track community events and add your own local alliance schedule.'}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-[#C8D5E6]">
                {ar ? 'عرض التقويم' : 'Open Calendar'}
                <Arrow className="w-3.5 h-3.5" />
              </span>
            </ArcticCard>
          </Link>
        </div>
      </section>

      {/* === 5. Hero Explorer + Generations Timeline === */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 md:gap-6 mb-8 md:mb-10">
        <div className="lg:col-span-7">
          <SectionHeading
            kicker={ar ? 'مستكشف الأبطال' : 'Hero Explorer'}
            title={ar ? 'أحدث الأبطال حسب الفئة' : 'Latest Heroes by Class'}
            actionTo="/heroes"
            actionLabel={t('viewAll')}
          />

          <div className="flex flex-wrap items-center gap-1.5 mb-5">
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
                  className={`inline-flex items-center gap-1.5 rounded-2xl border px-3 py-1.5 text-[11.5px] font-bold transition-all ${
                    active
                      ? 'bg-[#D6AE63]/15 text-[#F0D9A0] border-[#D6AE63]/45 shadow-[0_0_12px_-4px_rgba(214,174,99,0.3)]'
                      : 'bg-[#0A0B10] text-[#9898A2] border-white/[0.06] hover:text-[#F2F1ED] hover:border-[#D6AE63]/30'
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
              className={`sm:ms-auto inline-flex items-center gap-1.5 rounded-2xl border px-3 py-1.5 text-[11.5px] font-bold transition-all ${
                onlyMythic
                  ? 'bg-[#D6AE63]/15 text-[#F0D9A0] border-[#D6AE63]/45 shadow-[0_0_12px_-4px_rgba(214,174,99,0.3)]'
                  : 'bg-[#0A0B10] text-[#9898A2] border-white/[0.06] hover:text-white'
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
                  <ArcticCard variant="muted" interactive className="p-3.5 flex items-center gap-3.5 border border-white/[0.04] hover:border-white/[0.08] transition-colors">
                    <div className="relative w-14 h-14 rounded-2xl overflow-hidden border border-white/[0.06] bg-[#0A0B10] shrink-0">
                      <GameImage
                        src={HERO_PORTRAITS[h.slug]}
                        alt={h.name}
                        className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-bold text-[#F2F1ED] group-hover:text-[#F0D9A0] transition-colors truncate">
                          {ar ? h.nameAr : h.name}
                        </p>
                        <span className="text-[10.5px] font-bold text-[#C8D5E6] tabular-nums shrink-0">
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
            <ArcticCard variant="subtle" className="p-6 text-center text-xs text-[#7A8FA9] border border-white/[0.06]">
              {ar ? 'لا يوجد أبطال يطابقون هذه التصفية.' : 'No heroes match the active filters.'}
            </ArcticCard>
          )}
        </div>

        <div className="lg:col-span-5">
          <SectionHeading
            kicker={ar ? 'خط الزمن' : 'Release Timeline'}
            title={ar ? 'الأجيال الحديثة' : 'Latest Generations'}
            actionTo="/generations"
            actionLabel={t('viewAll')}
          />

          <ArcticCard variant="muted" className="p-5 md:p-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-40 h-40 bg-[#D6AE63]/4 rounded-full blur-[90px] pointer-events-none" />
            <ol className="relative space-y-3 before:content-[''] before:absolute before:inset-y-3 before:start-[16px] before:w-[1px] before:bg-gradient-to-b before:from-[#D6AE63]/20 before:via-[#92703B]/10 before:to-transparent z-0">
              {latestGenerations.map((g, idx) => (
                <li key={g.slug} className="relative ps-9 z-10">
                  <span
                    className={`absolute start-[12px] top-1/2 -translate-y-1/2 w-[13px] h-[13px] rounded-full border-2 ${
                      idx === 0
                        ? 'bg-[#D6AE63] border-[#080808] shadow-[0_0_12px_#D6AE63]'
                        : 'bg-[#101116] border-[#D6AE63]/40'
                    }`}
                    aria-hidden
                  />
                  <Link
                    to={`/generations/${g.number}`}
                    className="group flex items-center justify-between gap-3 rounded-2xl bg-white/[0.02] hover:bg-white/[0.04] border border-white/[0.04] hover:border-white/[0.08] px-3.5 py-3 transition-all"
                  >
                    <div className="min-w-0">
                      <p className="text-[13px] font-bold text-[#F2F1ED] group-hover:text-[#F0D9A0] transition-colors">
                        {ar ? `الجيل ${g.number}` : `Generation ${g.number}`}
                      </p>
                      <p className="text-[11px] text-[#7A8FA9] truncate">
                        {ar ? `الأبرز: ${g.topHeroNameAr}` : `Top: ${g.topHeroName}`}
                      </p>
                    </div>
                    <span className="text-[11px] font-bold text-[#C8D5E6] bg-white/[0.03] border border-white/[0.10] rounded-xl px-2.5 py-0.5 tabular-nums shrink-0">
                      {ar ? `اليوم ${g.unlockDay}` : `Day ${g.unlockDay}`}
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </ArcticCard>
        </div>
      </section>

      {/* === 6. Platform Modules Directory === */}
      <section className="mb-6">
        <SectionHeading
          kicker={ar ? 'خريطة المنصة' : 'Platform Directory'}
          title={t('sections')}
          subtitle={ar ? 'وصول مباشر لجميع أقسام الموسوعة والأدلة' : 'Direct access to every encyclopedia module and guide'}
          trailing={
            <Link
              to="/sections/guides"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#9898A2] hover:text-[#F2F1ED] transition-colors"
            >
              <Compass className="w-3.5 h-3.5 text-[#D6AE63]" />
              {ar ? 'الأدلة والنصائح' : 'Guides & Tips'}
            </Link>
          }
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {moduleGroups.map((g) => {
            const Icon = g.icon;
            return (
              <Link key={g.key} to={g.to} className="group block relative z-10">
                <ArcticCard interactive className="h-full p-4 flex flex-col gap-3 border border-white/[0.05]">
                  <div className="flex items-center justify-between gap-2 relative z-10">
                    <span className="inline-flex items-center justify-center w-10 h-10 rounded-2xl bg-[#0A0B10] border border-white/[0.08] text-[#C8D5E6]">
                      <Icon className="w-[17px] h-[17px]" strokeWidth={1.85} />
                    </span>
                    {g.subs.length > 0 && (
                      <span className="text-[10px] font-bold text-[#7A8FA9] bg-white/[0.03] border border-white/[0.05] rounded-full px-2 py-0.5 tabular-nums">
                        {g.subs.length} {ar ? 'فرعي' : 'sub'}
                      </span>
                    )}
                  </div>
                  <div className="relative z-10">
                    <h3 className="font-heading font-bold text-[14px] text-[#F2F1ED] group-hover:text-[#F0D9A0] transition-colors">
                      {t(g.labelKey)}
                    </h3>
                    <p className="mt-1 text-[11px] leading-5 text-[#7A8FA9]">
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