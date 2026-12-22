import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Calculator,
  CalendarClock,
  Compass,
  Crosshair,
  GitCompare,
  Landmark,
  Shield,
  Sparkles,
  Zap,
  Monitor,
} from 'lucide-react';
import Layout from '../components/layout/Layout';
import { NAV_GROUPS } from '../components/layout/Sidebar';
import SectionHeading from '../components/ui/SectionHeading';
import ActionBadge, { type BadgeTone } from '../components/ui/ActionBadge';
import GameImage from '../components/ui/GameImage';
import { HERO_INDEX, HERO_INDEX_BY_SLUG, SITE_COUNTS } from '../data/heroIndex';
import { GENERATIONS } from '../data/generations';
import { HERO_PORTRAITS } from '../data/imageMap';
import type { Rarity, TroopClass } from '../types';
import { useLang } from '../i18n';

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

  const expertCount = SITE_COUNTS.experts;
  const eventCount = SITE_COUNTS.events;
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
      {/* ========================================================================
          CINEMATIC ARCTIC HERO — Full viewport command center
          ======================================================================== */}
      <section className="relative h-[88vh] min-h-[720px] w-full overflow-hidden reveal-section visible">
        <div className="hero-canvas" aria-hidden />
        <div className="orbit-light cyan" aria-hidden />
        <div className="orbit-light gold" aria-hidden />
        <div className="orbit-light accent" aria-hidden />
        <div className="tactical-grid" aria-hidden />
        <div className="scan-line" aria-hidden />

        <div className="relative z-20 h-full w-full px-4 md:px-6 lg:px-8 py-8 md:py-12 lg:py-16 flex flex-col lg:flex-row">
          {/* LEFT: Command content — 60% width */}
          <div className={`lg:w-3/5 ${ar ? 'order-2' : 'order-1'} flex flex-col justify-center h-full`}>
            <div className="inline-flex items-center gap-2 mb-6 md:mb-8">
              <ActionBadge tone="cyan" className="h-9 px-4 text-xs md:text-sm">
                <span className="w-2 h-2 rounded-full bg-[#55C8D9] animate-pulse" aria-hidden />
                {ar ? 'الدليل التكتيكي' : 'Tactical Guide'}
              </ActionBadge>
              <ActionBadge tone="gold" className="h-9 px-4 text-xs md:text-sm">
                {ar ? `تغطية حتى الجيل ${latestGen.number}` : `Gen 1–${latestGen.number} Ready`}
              </ActionBadge>
            </div>

            <h1 dir="ltr" className={`display-title text-5xl sm:text-6xl lg:text-8xl xl:text-[96px] leading-[1] tracking-tighter text-white mb-6 md:mb-8 ${ar ? 'text-right' : 'text-left'}`}>
              <span className="gold-premium-text">MOVAX</span> <span className="text-[#9AE6F2]">GUIDE</span>
            </h1>

            <div className={`absolute -start-12 md:-start-20 top-20 h-[1px] w-48 bg-gradient-to-r from-transparent via-[#55C8D9] to-transparent ${ar ? 'left-auto right-0' : ''}`} aria-hidden />

            <p className={`display-subtitle text-lg sm:text-xl text-[#C8D5E6] leading-relaxed mb-10 md:mb-12 max-w-[620px] ${ar ? 'text-right' : 'text-left'}`}>
              {ar ? 'مركز القيادة التكتيكي الكامل لعالم Whiteout Survival — أبطال، أجيال، خبراء، فعاليات، وحاسبات تطوير دقيقة من بيانات موثّقة بالمصدر.' : 'Your tactical command platform for Whiteout Survival — heroes, generations, experts, events, and precise upgrade calculators from source-documented data.'}
            </p>

            {/* Command Panel — 4 CTA actions */}
            <div className="command-panel mb-10 md:mb-12">
              <Link
                to="/calculator"
                className="group relative metal-border rounded-2xl bg-gradient-to-b from-[#0D1626]/90 to-[#070C16]/90 p-5 md:p-6 overflow-hidden transition-all duration-300 hover:brightness-105 active:scale-[0.98]"
              >
                <div className="relative z-10 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#D6AE63]/20 to-[#080E18]/80 border border-[#D6AE63]/30 flex items-center justify-center">
                    <Calculator className="w-5 h-5 text-[#EED9A3]" />
                  </div>
                  <div>
                    <span className="block text-[11px] font-bold uppercase tracking-wider text-[#D6AE63]/70">
                      {ar ? 'الحاسبة' : 'Calculator'}
                    </span>
                    <span className="block font-bold text-white text-sm md:text-base">
                      {ar ? 'تطوير المباني' : 'Upgrade Calculator'}
                    </span>
                  </div>
                  <Arrow className="w-4 h-4 text-[#D6AE63]/40 group-hover:text-[#EED9A3] transition-colors ml-auto absolute right-5 top-1/2 -translate-y-1/2" />
                </div>
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#D6AE63]/10 to-transparent pointer-events-none" aria-hidden />
              </Link>

              <Link
                to="/heroes"
                className="group relative metal-border rounded-2xl bg-gradient-to-b from-[#0D1626]/90 to-[#070C16]/90 p-5 md:p-6 overflow-hidden transition-all duration-300 hover:brightness-105 active:scale-[0.98]"
              >
                <div className="relative z-10 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#55C8D9]/15 border border-[#55C8D9]/30 flex items-center justify-center">
                    <Shield className="w-5 h-5 text-[#9AE6F2]" />
                  </div>
                  <div>
                    <span className="block text-[11px] font-bold uppercase tracking-wider text-[#55C8D9]/50">
                      {ar ? 'الأبطال' : 'Heroes'}
                    </span>
                    <span className="block font-bold text-white text-sm md:text-base">
                      {ar ? 'استعراض الأبطال' : 'Browse Heroes'}
                    </span>
                  </div>
                  <Arrow className="w-4 h-4 text-[#55C8D9]/40 group-hover:text-[#9AE6F2] transition-colors ml-auto absolute right-5 top-1/2 -translate-y-1/2" />
                </div>
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#55C8D9]/10 to-transparent pointer-events-none" aria-hidden />
              </Link>

              <Link
                to="/hero-comparer"
                className="group relative metal-border rounded-2xl bg-gradient-to-b from-[#0D1626]/90 to-[#070C16]/90 p-5 md:p-6 overflow-hidden transition-all duration-300 hover:brightness-105 active:scale-[0.98]"
              >
                <div className="relative z-10 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center">
                    <GitCompare className="w-5 h-5 text-[#93A5BD]" />
                  </div>
                  <div>
                    <span className="block text-[11px] font-bold uppercase tracking-wider text-[#93A5BD]/60">
                      {ar ? 'المقارنة' : 'Comparer'}
                    </span>
                    <span className="block font-bold text-white text-sm md:text-base">
                      {ar ? 'مقارن التشكيلات' : 'Formation Comparer'}
                    </span>
                  </div>
                  <Arrow className="w-4 h-4 text-[#93A5BD]/40 group-hover:text-white transition-colors ml-auto absolute right-5 top-1/2 -translate-y-1/2" />
                </div>
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent pointer-events-none" aria-hidden />
              </Link>

              <Link
                to="/state-4701"
                className="group relative metal-border rounded-2xl bg-gradient-to-b from-[#0D1626]/90 to-[#070C16]/90 p-5 md:p-6 overflow-hidden transition-all duration-300 hover:brightness-105 active:scale-[0.98]"
              >
                <div className="relative z-10 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#D6AE63]/15 border border-[#D6AE63]/30 flex items-center justify-center">
                    <Landmark className="w-5 h-5 text-[#EED9A3]" />
                  </div>
                  <div>
                    <span className="block text-[11px] font-bold uppercase tracking-wider text-[#D6AE63]/50">
                      {ar ? 'المقاطعة' : 'State Hub'}
                    </span>
                    <span className="block font-bold text-white text-sm md:text-base">
                      {ar ? 'مركز المقاطعة 4701' : 'State 4701 Center'}
                    </span>
                  </div>
                  <Arrow className="w-4 h-4 text-[#D6AE63]/40 group-hover:text-[#EED9A3] transition-colors ml-auto absolute right-5 top-1/2 -translate-y-1/2" />
                </div>
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#D6AE63]/10 to-transparent pointer-events-none" aria-hidden />
              </Link>
            </div>

            {/* System status bar */}
            <div className="flex items-center justify-between gap-4 text-[10px] font-bold uppercase tracking-[0.16em] text-[#7A8FA9] border-t border-white/[0.08] pt-4 mt-auto lg:mt-0">
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#34D399] animate-pulse" aria-hidden />
                {ar ? 'نظام نشط' : 'System Active'}
              </span>
              <span className="flex items-center gap-1.5 dir-ltr">
                <Monitor className="w-3 h-3 text-[#93A5BD]" />
                <span dir="ltr">v0.1.0 · {ar ? 'مصدر واحد — يحتاج مراجعة' : 'Single source — needs review'}</span>
              </span>
            </div>
          </div>

          {/* RIGHT: Spotlight — dominant visual weight, 40% width */}
          <div className={`lg:w-2/5 ${ar ? 'order-1' : 'order-2'} flex flex-col`}>
            <div className="feature-dominant relative z-10 h-full max-h-[600px] md:max-h-[640px] flex flex-col group">
              <div className="absolute inset-0 pointer-events-none">
                <div className="hud-bracket tl" aria-hidden />
                <div className="hud-bracket tr" aria-hidden />
                <div className="hud-bracket bl" aria-hidden />
                <div className="hud-bracket br" aria-hidden />
              </div>

              <div className="relative z-10 p-6 md:p-8 flex-1 flex flex-col">
                <div className="flex items-center justify-between gap-2 mb-6">
                  <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#55C8D9]">
                    {ar ? 'أحدث جيل مدرج' : 'Latest Tracked Generation'}
                  </span>
                  <ActionBadge tone="cyan" className="tabular-nums">
                    {ar ? `اليوم ${latestUnlockDay}` : `Day ${latestUnlockDay}`}
                  </ActionBadge>
                </div>

                <div className="flex items-center gap-4 mb-6">
                  <div className="relative w-24 h-24 rounded-2xl overflow-hidden border border-[#55C8D9]/35 bg-[#080E18] shrink-0 group-hover:scale-105 transition-transform duration-500">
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
                    <p className="font-heading font-extrabold text-3xl md:text-4xl text-white tabular-nums leading-tight">
                      {ar ? `الجيل ${latestGen.number}` : `Generation ${latestGen.number}`}
                    </p>
                    <p className="mt-1.5 text-sm font-semibold text-[#EED9A3] truncate">
                      {ar ? `الأبرز: ${latestGen.topHeroNameAr}` : `Top: ${latestGen.topHeroName}`}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#8195B0]">
                      {ar
                        ? <>
                          {latestGen.heroes.length} أبطال مسجّلين · <span dir="ltr">{latestGen.topHeroName}</span>
                        </>
                        : `${latestGen.heroes.length} tracked heroes · ${latestGen.topHeroName}`
                      }
                    </p>
                  </div>
                </div>

                <div className="mt-auto pt-6 border-t border-white/[0.07] flex flex-col gap-2">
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
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#55C8D9]/30 bg-[#55C8D9]/10 px-3.5 py-2 text-xs font-bold text-[#9AE6F2] hover:bg-[#55C8D9]/20 hover:border-[#55C8D9]/50 transition-colors active:scale-[0.97]"
                  >
                    <span>{ar ? 'فتح الجيل' : 'View Generation'}</span>
                    <Arrow className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================
          INTELLIGENCE HUB — Asymmetrical, real metrics
          ======================================================================== */}
      <section className="reveal-section relative -mt-20 md:-mt-32 z-10">
        <div className="relative z-10">
          <div className="asym-grid">
            {/* Left: Large feature — hero portrait spotlight */}
            <div className="relative command-deck rounded-3xl p-6 md:p-8 overflow-hidden group">
              <div className="absolute -top-16 -right-16 w-64 h-64 rounded-full bg-[#55C8D9]/10 blur-[80px] pointer-events-none group-hover:bg-[#55C8D9]/15 transition-colors duration-500" aria-hidden />
              <div className="relative z-10">
                <div className="flex items-center justify-between gap-3 mb-5">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#55C8D9]">
                    <BarChart3 className="w-3.5 h-3.5" />
                    {ar ? 'ملف البطل المميز' : 'Featured Hero Profile'}
                  </span>
                  <span className="text-[11px] font-bold text-[#EED9A3] bg-[#D6AE63]/10 border border-[#D6AE63]/20 rounded-full px-2 py-0.5 tabular-nums">
                    {ar ? `اليوم ${latestUnlockDay}` : `Day ${latestUnlockDay}`}
                  </span>
                </div>

                <div className="flex items-center gap-5">
                  <div className="relative w-32 h-32 rounded-2xl overflow-hidden border border-[#55C8D9]/35 bg-[#080E18] shrink-0 group-hover:scale-105 transition-transform duration-500">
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
                    <p className="font-heading font-bold text-2xl md:text-3xl text-white leading-tight">
                      {ar ? spotlightHero?.nameAr ?? '—' : spotlightHero?.name ?? '—'}
                    </p>
                    <p className="mt-1 text-xs font-semibold text-[#9AE6F2] tabular-nums uppercase tracking-wider">
                      {ar ? `الجيل ${spotlightHero?.generation ?? 0}` : `Gen ${spotlightHero?.generation ?? 0}`}
                    </p>
                    <p className="mt-2 text-xs text-[#7A8FA9]" dir="ltr">
                      {spotlightHero?.name ?? ''}
                    </p>
                  </div>
                </div>

                <div className="mt-8 pt-6 border-t border-white/[0.05] grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-[#070C16]/60 border border-white/[0.04]">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#55C8D9]/70 mb-1">
                      {ar ? 'الفئة' : 'Class'}
                    </p>
                    <p className="text-sm font-bold text-white">{ar ? CLASS_META[spotlightHero?.troopClass ?? 'infantry'].ar : CLASS_META[spotlightHero?.troopClass ?? 'infantry'].en}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-[#070C16]/60 border border-white/[0.04]">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#D6AE63]/70 mb-1">
                      {ar ? 'الندرة' : 'Rarity'}
                    </p>
                    <p className="text-sm font-bold text-white">{ar ? RARITY_META[spotlightHero?.rarity ?? 'mythic'].ar : RARITY_META[spotlightHero?.rarity ?? 'mythic'].en}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Metrics stack — compact vertical */}
            <div className="flex flex-col gap-1.5">
              <div className="flex-1 command-deck rounded-3xl p-6 md:p-8">
                <div className="flex items-center justify-between gap-3 mb-5">
                  <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#D6AE63]">
                    {ar ? 'مؤشرات الموسوعة' : 'Intelligence Metrics'}
                  </span>
                  <ActionBadge tone="gold" className="tabular-nums">
                    {ar ? 'مباشر' : 'Live'}
                  </ActionBadge>
                </div>
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-semibold text-[#B6C5D8]">{ar ? 'إجمالي الأبطال' : 'Total Heroes'}</span>
                    <span className="tabular-nums text-2xl font-bold text-white">{heroBreakdown.total}</span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-semibold text-[#B6C5D8]">{ar ? 'الأجيال المغطاة' : 'Generations'}</span>
                    <span className="tabular-nums text-2xl font-bold text-white">{GENERATIONS.length}</span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-semibold text-[#B6C5D8]">{ar ? 'نظام الخبراء' : 'Experts'}</span>
                    <span className="tabular-nums text-2xl font-bold text-white">{expertCount ?? '—'}</span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-semibold text-[#B6C5D8]">{ar ? 'الفعاليات المسجلة' : 'Tracked Events'}</span>
                    <span className="tabular-nums text-2xl font-bold text-white">{eventCount ?? '—'}</span>
                  </div>
                </div>
              </div>

              <div className="flex-1 gold-accent-border rounded-3xl p-6 md:p-8">
                <div className="flex items-center justify-between gap-3 mb-5">
                  <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#D6AE63]">
                    {ar ? 'حالة مساحة العمل' : 'Workspace State'}
                  </span>
                  <ActionBadge tone={localStats.currentPlanItems > 0 ? 'gold' : 'slate'} className="tabular-nums">
                    {localStats.currentPlanItems > 0
                      ? ar ? `${localStats.currentPlanItems} نشط` : `${localStats.currentPlanItems} active`
                      : ar ? 'فارغ' : 'Empty'}
                  </ActionBadge>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <span className="text-[#8195B0]">{ar ? 'الخطة الحالية' : 'Current Plan'}</span>
                    <span className="tabular-nums font-bold text-white">{localStats.currentPlanItems} {ar ? 'عنصر' : 'items'}</span>
                  </div>
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <span className="text-[#8195B0]">{ar ? 'الخطط المحفوظة' : 'Saved Plans'}</span>
                    <span className="tabular-nums font-bold text-white">{localStats.savedPlansCount}</span>
                  </div>
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <span className="text-[#8195B0]">{ar ? 'أحداث التقويم' : 'Calendar Events'}</span>
                    <span className="tabular-nums font-bold text-white">{localStats.calendarEventsCount}</span>
                  </div>
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <span className="text-[#8195B0]">{ar ? 'جهات المقارنة' : 'Comparer Sides'}</span>
                    <span className="tabular-nums font-bold text-white">{localStats.comparerSavedSides} / 2</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================
          COMMAND DECK — Tactical Operations, layered cards
          ======================================================================== */}
      <section className="reveal-section relative -mt-16 md:-mt-24 z-10">
        <div className="relative z-10">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-8 md:mb-10">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#55C8D9] mb-1">
                {ar ? 'الأدوات التفاعلية' : 'Tactical Workspace'}
              </p>
              <h2 className="font-heading font-bold text-2xl md:text-3xl text-white leading-tight">
                {ar ? 'عملياتك وأدوات التحليل' : 'Active Tools & Saved State'}
              </h2>
            </div>
            <div className="text-[11px] text-[#7A8FA9] dir-ltr">
              {ar ? 'تُقرأ الحالة مباشرةً من حفظ متصفحك المحلي' : 'Status read from your local browser storage'}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-6">
            <Link to="/calculator" className="group block">
              <div className="command-deck rounded-3xl p-6 md:p-8 flex flex-col h-full group-hover:border-[#D6AE63]/40 transition-all duration-300">
                <div className="flex items-center justify-between gap-3 mb-4">
                  <div className="w-11 h-11 rounded-2xl bg-[#D6AE63]/12 border border-[#D6AE63]/25 flex items-center justify-center group-hover:bg-[#D6AE63]/20 transition-colors">
                    <Calculator className="w-5 h-5 text-[#EED9A3]" />
                  </div>
                  <ActionBadge tone={localStats.currentPlanItems > 0 ? 'gold' : 'slate'} className="tabular-nums">
                    {localStats.currentPlanItems > 0
                      ? ar ? `${localStats.currentPlanItems} نشط` : `${localStats.currentPlanItems} active`
                      : ar ? 'جاهز' : 'Ready'}
                  </ActionBadge>
                </div>
                <h3 className="font-heading font-bold text-lg text-white group-hover:text-[#EED9A3] transition-colors mb-2">
                  {ar ? 'حاسبة التطوير' : 'Upgrade Calculator'}
                </h3>
                <p className="text-xs text-[#8195B0] leading-6 mb-6 flex-1">
                  {localStats.savedPlansCount > 0
                    ? ar
                      ? `لديك ${localStats.savedPlansCount} خطط محفوظة${localStats.savedPlanName ? ` — آخرها: ${localStats.savedPlanName}` : ''}.`
                      : `${localStats.savedPlansCount} saved plan(s)${localStats.savedPlanName ? ` — latest: ${localStats.savedPlanName}` : ''}.`
                    : ar
                      ? 'خطط للمباني والكريستال والأبحاث والقوات وعتاد الحاكم والأبطال في طابور واحد.'
                      : 'Plan buildings, Fire Crystals, research, troops and gear in one queue.'}
                </p>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#EED9A3] group-hover:text-[#F5E6BE] transition-colors">
                  {ar ? 'افتح الحاسبة' : 'Launch Calculator'}
                  <Arrow className="w-3.5 h-3.5 transition-transform duration-300 group-hover:ltr:translate-x-1 group-hover:rtl:-translate-x-1" />
                </span>
              </div>
            </Link>

            <Link to="/hero-comparer" className="group block">
              <div className="command-deck rounded-3xl p-6 md:p-8 flex flex-col h-full group-hover:border-[#55C8D9]/40 transition-all duration-300">
                <div className="flex items-center justify-between gap-3 mb-4">
                  <div className="w-11 h-11 rounded-2xl bg-[#55C8D9]/12 border border-[#55C8D9]/25 flex items-center justify-center group-hover:bg-[#55C8D9]/20 transition-colors">
                    <GitCompare className="w-5 h-5 text-[#9AE6F2]" />
                  </div>
                  <ActionBadge tone={localStats.comparerSavedSides > 0 ? 'cyan' : 'slate'} className="tabular-nums">
                    {localStats.comparerSavedSides > 0
                      ? ar ? `${localStats.comparerSavedSides}/2 محفوظ` : `${localStats.comparerSavedSides}/2 saved`
                      : ar ? 'تشكيلتان' : 'A vs B'}
                  </ActionBadge>
                </div>
                <h3 className="font-heading font-bold text-lg text-white group-hover:text-[#9AE6F2] transition-colors mb-2">
                  {ar ? 'مقارن الأبطال والتشكيلات' : 'Hero & Formation Comparer'}
                </h3>
                <p className="text-xs text-[#8195B0] leading-6 mb-6 flex-1">
                  {ar
                    ? 'قارن تشكيلتين حسب نوع المعركة (ميدان، حشد، حامية، دب) مع الحفظ المحلي.'
                    : 'Compare two formations across battle modes with local save support.'}
                </p>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#55C8D9] group-hover:text-[#9AE6F2] transition-colors">
                  {ar ? 'ابدأ المقارنة' : 'Compare Now'}
                  <Arrow className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>

            <Link to="/smart-calendar" className="group block">
              <div className="command-deck rounded-3xl p-6 md:p-8 flex flex-col h-full group-hover:border-emerald-400/25 transition-all duration-300">
                <div className="flex items-center justify-between gap-3 mb-4">
                  <div className="w-11 h-11 rounded-2xl bg-emerald-500/12 border border-emerald-400/25 flex items-center justify-center group-hover:bg-emerald-500/20 transition-colors">
                    <CalendarClock className="w-5 h-5 text-emerald-300" />
                  </div>
                  <ActionBadge tone={localStats.calendarEventsCount > 0 ? 'emerald' : 'slate'} className="tabular-nums">
                    {localStats.calendarEventsCount > 0
                      ? ar ? `${localStats.calendarEventsCount} محلي` : `${localStats.calendarEventsCount} local`
                      : ar ? 'مجاني' : 'Free'}
                  </ActionBadge>
                </div>
                <h3 className="font-heading font-bold text-lg text-white group-hover:text-emerald-300 transition-colors mb-2">
                  {ar ? 'التقويم الذكي' : 'Smart Calendar'}
                </h3>
                <p className="text-xs text-[#8195B0] leading-6 mb-6 flex-1">
                  {localStats.nextCalendarEvent
                    ? ar
                      ? `أقرب حدث محلي: ${localStats.nextCalendarEvent}.`
                      : `Next saved local event: ${localStats.nextCalendarEvent}.`
                    : ar
                      ? 'تابع جدول الفعاليات المجتمعية وأضف مواعيد تحالفك محليًا.'
                      : 'Track community events and add your own local alliance schedule.'}
                </p>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-300 group-hover:text-emerald-200 transition-colors">
                  {ar ? 'افتح التقويم' : 'Open Calendar'}
                  <Arrow className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* ========================================================================
          HERO ARSENAL — Explorer + Timeline, asymmetrical split
          ======================================================================== */}
      <section className="reveal-section relative -mt-16 md:-mt-20 z-10">
        <div className="relative z-10">
          <div className="asym-grid">
            {/* Left: Hero Explorer */}
            <div className="relative command-deck rounded-3xl p-6 md:p-8 overflow-hidden">
              <div className="absolute -top-8 -right-8 w-40 h-40 rounded-full bg-[#55C8D9]/8 blur-[60px] pointer-events-none" aria-hidden />
              <div className="relative z-10">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#55C8D9] mb-1">
                      {ar ? 'مستكشف الأبطال' : 'Hero Explorer'}
                    </p>
                    <h3 className="font-heading font-bold text-xl md:text-2xl text-white">
                      {ar ? 'الأبطال حسب الفئة' : 'Heroes by Class'}
                    </h3>
                  </div>
                  <Link
                    to="/heroes"
                    className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#55C8D9] hover:text-[#9AE6F2] transition-colors"
                  >
                    {ar ? 'الكل' : 'View All'}
                    <Arrow className="w-3 h-3" />
                  </Link>
                </div>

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
                        className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-[11px] font-bold transition-all ${
                          active
                            ? 'bg-[#55C8D9]/15 text-[#9AE6F2] border-[#55C8D9]/35'
                            : 'bg-[#070C16]/40 text-[#93A5BD] border-white/[0.05] hover:text-white hover:border-white/20'
                        }`}
                      >
                        <Icon className="w-3 h-3" />
                        <span>{ar ? lAr : lEn}</span>
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => setOnlyMythic((v) => !v)}
                    className={`ml-auto inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-[11px] font-bold transition-all ${
                      onlyMythic
                        ? 'bg-[#D6AE63]/15 text-[#EED9A3] border-[#D6AE63]/35'
                        : 'bg-[#070C16]/40 text-[#93A5BD] border-white/[0.05] hover:text-white'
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
                        <div className="tactical-module rounded-xl p-3 flex items-center gap-3 group-hover:border-[#55C8D9]/40 transition-colors">
                          <div className="relative w-12 h-12 rounded-xl overflow-hidden border border-white/10 bg-[#070C16] shrink-0 group-hover:border-[#55C8D9]/50 transition-colors">
                            <GameImage
                              src={HERO_PORTRAITS[h.slug]}
                              alt={h.name}
                              className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-110"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-sm font-bold text-[#F2F6FB] group-hover:text-[#EED9A3] transition-colors truncate">
                                {ar ? h.nameAr : h.name}
                              </p>
                              <span className="text-[10px] font-bold text-[#55C8D9] tabular-nums shrink-0">
                                {ar ? `ج${h.generation}` : `G${h.generation}`}
                              </span>
                            </div>
                            <p className="text-[10.5px] text-[#7A8FA9] truncate" dir="ltr">
                              {ar ? h.name : h.nameAr}
                            </p>
                            <div className="mt-1.5 flex items-center gap-1.5">
                              <ActionBadge tone={cls.tone} className="px-2 py-0 text-[9px]">
                                <ClsIcon className="w-2 h-2" />
                                {ar ? cls.ar : cls.en}
                              </ActionBadge>
                              <ActionBadge tone={rar.tone} className="px-2 py-0 text-[9px]">
                                {ar ? rar.ar : rar.en}
                              </ActionBadge>
                            </div>
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
                {filteredHeroes.length === 0 && (
                  <div className="tactical-module rounded-xl p-8 text-center text-[11px] text-[#8195B0]">
                    {ar ? 'لا يوجد أبطال يطابقون التصفية.' : 'No heroes match the filters.'}
                  </div>
                )}
              </div>
            </div>

            {/* Right: Generation Timeline */}
            <div className="flex flex-col gap-1.5">
              <div className="flex-1 command-deck rounded-3xl p-6 md:p-8">
                <div className="flex items-center justify-between gap-3 mb-5">
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#D6AE63]">
                    {ar ? 'خط الزمن' : 'Release Timeline'}
                  </p>
                  <Link
                    to="/generations"
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#D6AE63] hover:text-[#EED9A3] transition-colors"
                  >
                    {ar ? 'كل الأجيال' : 'All Generations'}
                    <Arrow className="w-3 h-3" />
                  </Link>
                </div>
                <ol className="relative space-y-3 before:content-[''] before:absolute before:inset-y-0 before:start-[16px] before:w-[1px] before:bg-gradient-to-b before:from-[#55C8D9]/40 before:via-[#D6AE63]/20 before:to-transparent">
                  {latestGenerations.map((g, idx) => (
                    <li key={g.slug} className="relative ps-10">
                      <span
                        className={`absolute start-[12px] top-1/2 -translate-y-1/2 w-3 h-3 rounded-full border-2 ${
                          idx === 0
                            ? 'bg-[#55C8D9] border-[#080E18] shadow-[0_0_8px_#55C8D9]'
                            : 'bg-[#0D1626] border-[#D6AE63]/50'
                        }`}
                        aria-hidden
                      />
                      <Link
                        to={`/generations/${g.number}`}
                        className="group flex items-center justify-between gap-3 rounded-xl bg-white/[0.02] border border-white/[0.04] hover:border-[#55C8D9]/25 px-3 py-2.5 transition-colors active:scale-[0.98]"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#F2F6FB] group-hover:text-[#9AE6F2] transition-colors">
                            {ar ? `الجيل ${g.number}` : `Generation ${g.number}`}
                          </p>
                          <p className="text-[10.5px] text-[#7A8FA9] truncate">
                            {ar ? `الأبرز: ${g.topHeroNameAr}` : `Top: ${g.topHeroName}`}
                          </p>
                        </div>
                        <span className="text-[10.5px] font-bold text-[#EED9A3] bg-[#D6AE63]/10 border border-[#D6AE63]/20 rounded px-2 py-0.5 tabular-nums shrink-0">
                          {ar ? `اليوم ${g.unlockDay}` : `Day ${g.unlockDay}`}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================
          PLATFORM NEXUS — Modules directory, compact grid
          ======================================================================== */}
      <section className="reveal-section relative -mt-16 z-10">
        <div className="relative z-10">
          <SectionHeading
            kicker={ar ? 'خريطة المنصة' : 'Platform Directory'}
            title={t('sections')}
            subtitle={ar ? 'وصول مباشر لجميع أقسام الموسوعة والأدلة' : 'Direct access to every encyclopedia module and guide'}
            trailing={
              <Link
                to="/sections/guides"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#93A5BD] hover:text-white transition-colors"
              >
                <Compass className="w-3 h-3 text-[#55C8D9]" />
                {ar ? 'الأدلة والنصائح' : 'Guides & Tips'}
              </Link>
            }
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5 md:gap-4">
            {moduleGroups.map((g) => {
              const Icon = g.icon;
              return (
                <Link key={g.key} to={g.to} className="group block">
                  <div className="command-deck rounded-2xl p-4 flex flex-col gap-3 group-hover:border-[#55C8D9]/30 transition-all duration-300">
                    <div className="flex items-center justify-between gap-2">
                      <div className="w-9 h-9 rounded-xl bg-[#070C16]/60 border border-white/[0.06] flex items-center justify-center text-[#55C8D9] group-hover:text-[#9AE6F2] transition-colors">
                        <Icon className="w-[17px] h-[17px]" strokeWidth={1.85} />
                      </div>
                      {g.subs.length > 0 && (
                        <span className="text-[10px] font-bold text-[#7A8FA9] bg-white/[0.03] border border-white/[0.05] rounded-full px-2 py-0.5 tabular-nums">
                          {g.subs.length} {ar ? 'فرعي' : 'sub'}
                        </span>
                      )}
                    </div>
                    <div>
                      <h3 className="font-heading font-bold text-sm md:text-base text-[#F2F6FB] group-hover:text-[#EED9A3] transition-colors leading-tight">
                        {t(g.labelKey)}
                      </h3>
                      <p className="mt-1 text-[11px] leading-5 text-[#7A8FA9]">
                        {ar ? g.descAr : g.descEn}
                      </p>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </Layout>
  );
}
