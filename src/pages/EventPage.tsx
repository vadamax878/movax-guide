import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Compass,
  Gift,
  Info,
  Layers,
  Lightbulb,
  Play,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  Users,
  CheckCircle2,
} from 'lucide-react';
import Layout from '../components/layout/Layout';
import GameImage from '../components/ui/GameImage';
import ArcticCard from '../components/ui/ArcticCard';
import ActionBadge from '../components/ui/ActionBadge';
import SectionHeading from '../components/ui/SectionHeading';
import { EVENTS } from '../data/events';
import { SOLO_EVENTS } from '../data/soloEvents';
import { EVENT_IMAGES } from '../data/imageMap';
import { EVENT_LIB } from '../data/sections';
import { useLang } from '../i18n';

const CAT_META: Record<string, { ar: string; en: string; back: string; tone: 'cyan' | 'gold' | 'emerald' | 'amber' }> = {
  alliance: { ar: 'فعالية تحالف', en: 'Alliance Event', back: '/sections/events-tips', tone: 'gold' },
  solo: { ar: 'فعالية فردية', en: 'Solo Event', back: '/sections/events-solo', tone: 'cyan' },
  holiday: { ar: 'عطلة / موسم', en: 'Seasonal / Holiday', back: '/sections/events-seasonal', tone: 'emerald' },
  rookie: { ar: 'مبتدئين', en: 'Rookie Event', back: '/sections/events-tips', tone: 'amber' },
};

const VERIFICATION_META: Record<string, { ar: string; en: string; tone: 'emerald' | 'cyan' | 'amber' | 'slate' }> = {
  confirmed: { ar: 'مؤكد', en: 'Confirmed', tone: 'emerald' },
  'community-verified': { ar: 'موثق من المجتمع', en: 'Community Verified', tone: 'cyan' },
  'version-dependent': { ar: 'يعتمد على الإصدار', en: 'Version-Dependent', tone: 'amber' },
  'state-age-dependent': { ar: 'يعتمد على عمر المقاطعة', en: 'State-Age Dependent', tone: 'amber' },
  unverified: { ar: 'غير مؤكد', en: 'Unverified', tone: 'slate' },
};

const TIER_LABELS: Record<string, { ar: string; en: string; tone: 'cyan' | 'gold' | 'emerald' | 'amber' | 'slate' }> = {
  newPlayer: { ar: 'لاعبين جدد', en: 'New Players', tone: 'emerald' },
  midGame: { ar: 'مرحلة متوسطة', en: 'Mid-Game', tone: 'cyan' },
  advanced: { ar: 'لاعبين متقدمين', en: 'Advanced Players', tone: 'amber' },
  allianceLeader: { ar: 'قادة التحالف', en: 'Alliance Leaders', tone: 'gold' },
};

export default function EventPage() {
  const { slug = '' } = useParams();
  const { lang } = useLang();
  const ar = lang === 'ar';
  const Crumb = ar ? ChevronLeft : ChevronRight;
  const PrevIcon = ar ? ArrowRight : ArrowLeft;
  const NextIcon = ar ? ArrowLeft : ArrowRight;

  const soloEvent = SOLO_EVENTS.find((e) => e.slug === slug);
  const regularEvent = EVENTS.find((e) => e.slug === slug);
  const event = soloEvent ?? regularEvent;

  if (!event) {
    return (
      <Layout>
        <div className="min-h-[60vh] flex items-center justify-center px-4">
          <ArcticCard variant="gold" hudCorners className="p-8 md:p-12 text-center max-w-lg w-full">
            <div className="flex justify-center mb-4">
              <ActionBadge tone="amber">
                <Compass className="w-3.5 h-3.5" />
                <span dir="ltr">EVENT 404</span>
              </ActionBadge>
            </div>
            <h1 className="font-heading font-extrabold text-5xl gold-text mb-3 tabular-nums">404</h1>
            <h2 className="font-heading font-bold text-xl text-[#F2F6FB] mb-2">
              {ar ? 'الفعالية غير موجودة' : 'Event not found'}
            </h2>
            <p className="text-[#93A5BD] text-sm leading-relaxed mb-7">
              {ar
                ? 'لم يتم العثور على فعالية مطابقة لهذا الرابط في قاعدة بيانات الفعاليات.'
                : 'No event matching this slug was found in the events database.'}
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link
                to="/sections/events-tips"
                className="inline-flex items-center gap-2 rounded-xl bg-[#D6AE63]/14 border border-[#D6AE63]/35 hover:bg-[#D6AE63]/22 text-[#EED9A3] text-xs font-bold px-5 py-2.5 transition-colors"
              >
                <Lightbulb className="w-4 h-4" />
                <span>{ar ? 'شرح الفعاليات' : 'Event Guides'}</span>
              </Link>
              <Link
                to="/smart-calendar"
                className="inline-flex items-center gap-2 rounded-xl bg-[#55C8D9]/12 border border-[#55C8D9]/35 hover:bg-[#55C8D9]/20 text-[#9AE6F2] text-xs font-bold px-5 py-2.5 transition-colors"
              >
                <Calendar className="w-4 h-4" />
                <span>{ar ? 'التقويم الذكي' : 'Smart Calendar'}</span>
              </Link>
              <Link
                to="/"
                className="inline-flex items-center gap-2 rounded-xl bg-white/[0.06] border border-white/10 hover:border-white/25 text-[#DCE8F5] text-xs font-bold px-5 py-2.5 transition-colors"
              >
                <span>{ar ? 'الرئيسية' : 'Home'}</span>
              </Link>
            </div>
          </ArcticCard>
        </div>
      </Layout>
    );
  }

  const lib = EVENT_LIB[event.slug];
  const catMeta = lib?.category ? CAT_META[lib.category] : undefined;
  const backTo = event.slug === 'state-of-power' ? '/sections/events-svs' : (catMeta?.back ?? '/sections/events-tips');
  const backLabel = event.slug === 'state-of-power'
    ? (ar ? 'فعاليات SVS' : 'SVS Events')
    : catMeta
      ? (ar ? catMeta.ar : catMeta.en)
      : (ar ? 'الفعاليات' : 'Events');

  const eventSource = soloEvent ? SOLO_EVENTS : EVENTS;
  const eventIdx = eventSource.findIndex((e) => e.slug === slug);
  const prevEvent = eventIdx > 0 ? eventSource[eventIdx - 1] : undefined;
  const nextEvent = eventIdx < eventSource.length - 1 ? eventSource[eventIdx + 1] : undefined;

  const descriptionText = ar ? event.descriptionAr : (event.description || lib?.descriptionEn || event.descriptionAr);
  const verification = VERIFICATION_META[event.verificationStatus ?? 'unverified'];
  const strategy = typeof event.strategy === 'string' ? undefined : event.strategy;
  const strategyText = ar
    ? (typeof event.strategy === 'string' ? event.strategy : event.strategy?.f2pAr ?? '')
    : (typeof event.strategy === 'string' ? event.strategy : event.strategy?.f2p ?? '');
  const rewardsList = ar
    ? (event.rewardsAr ?? [])
    : (event.rewards?.length ? event.rewards : (event.rewardsAr ?? []));
  const titlePrimary = ar ? event.nameAr : event.name;
  const titleSecondary = ar ? event.name : event.nameAr;

  const stratSummary = event.strategySummary;
  const prepText = ar ? strategy?.preparationAr : strategy?.preparation;
  const duringText = ar ? strategy?.duringEventAr : strategy?.duringEvent;
  const afterText = ar ? strategy?.afterEventAr : strategy?.afterEvent;
  const communityText = ar ? strategy?.communityStrategyAr : strategy?.communityStrategy;
  const prog = strategy?.progressionStrategies;
  const mistakes = ar ? strategy?.commonMistakesAr : strategy?.commonMistakes;
  const f2pText = ar ? strategy?.f2pAr : strategy?.f2p;
  const midText = ar ? strategy?.midAr : strategy?.mid;
  const compText = ar ? strategy?.competitiveAr : strategy?.competitive;

  return (
    <Layout>
      <div className="space-y-6 arctic-rise">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-[#7A8FA9]">
            <Link to="/" className="hover:text-[#9AE6F2] transition-colors">{ar ? 'الرئيسية' : 'Home'}</Link>
            <Crumb className="w-3.5 h-3.5 text-[#4A5D75]" />
            <Link to={backTo} className="hover:text-[#9AE6F2] transition-colors">{backLabel}</Link>
            <Crumb className="w-3.5 h-3.5 text-[#4A5D75]" />
            <span className="text-[#EED9A3] font-semibold">{titlePrimary}</span>
          </nav>

          <div className="flex items-center gap-2">
            {prevEvent && (
              <Link
                to={`/events/${prevEvent.slug}`}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B1322]/90 border border-white/[0.08] hover:border-[#55C8D9]/40 px-3 py-1.5 text-xs text-[#C8D5E6] hover:text-white transition-colors"
              >
                <PrevIcon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline truncate max-w-[140px]">{ar ? prevEvent.nameAr : prevEvent.name}</span>
              </Link>
            )}
            {nextEvent && (
              <Link
                to={`/events/${nextEvent.slug}`}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B1322]/90 border border-white/[0.08] hover:border-[#55C8D9]/40 px-3 py-1.5 text-xs text-[#C8D5E6] hover:text-white transition-colors"
              >
                <span className="hidden sm:inline truncate max-w-[140px]">{ar ? nextEvent.nameAr : nextEvent.name}</span>
                <NextIcon className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>
        </div>

        <ArcticCard variant="gold" hudCorners className="p-6 md:p-8 lg:p-10">
          <div className="flex flex-col sm:flex-row sm:items-start gap-5">
            <div className="w-24 h-24 md:w-32 md:h-32 rounded-2xl bg-[#070C16]/90 border border-[#D6AE63]/30 p-2 shrink-0 flex items-center justify-center overflow-hidden">
              <GameImage
                src={EVENT_IMAGES[event.slug]}
                alt={event.name}
                className="w-full h-full object-contain"
              />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 mb-2.5">
                {catMeta && <ActionBadge tone={catMeta.tone}>{ar ? catMeta.ar : catMeta.en}</ActionBadge>}
                <ActionBadge tone="slate">
                  <Calendar className="w-3 h-3" />
                  <span>{ar ? 'فعالية' : 'Event'}</span>
                </ActionBadge>
              </div>
              <h1 className="font-heading font-bold text-2xl sm:text-3xl md:text-4xl text-[#F2F6FB] tracking-tight leading-tight">
                {titlePrimary}
              </h1>
              {titleSecondary && titleSecondary !== titlePrimary && (
                <p className="mt-1 text-sm text-[#93A5BD]">
                  <span dir={ar ? 'ltr' : undefined} className="inline-block">{titleSecondary}</span>
                </p>
              )}
              {descriptionText && (
                <p className="mt-4 text-sm md:text-[15px] text-[#DCE8F5] leading-relaxed max-w-3xl">
                  {descriptionText}
                </p>
              )}
            </div>
          </div>

          {stratSummary && (
            <div className="mt-6 pt-4 border-t border-white/[0.08]">
              <div className="flex items-center gap-2.5 mb-3">
                <span className="w-9 h-9 rounded-xl bg-[#55C8D9]/12 border border-[#55C8D9]/25 text-[#55C8D9] flex items-center justify-center shrink-0">
                  <Target className="w-4 h-4" />
                </span>
                <h2 className="font-heading font-bold text-lg text-[#F2F6FB]">
                  {ar ? 'ملخص الاستراتيجية' : 'Strategy Summary'}
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-xl bg-[#070C16]/60 border border-white/[0.06] p-3">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#55C8D9] mb-1">
                    {ar ? 'نوع الفعالية' : 'Event Type'}
                  </p>
                  <p className="text-sm text-[#C8D5E6] leading-relaxed">{ar ? stratSummary.eventType.ar : stratSummary.eventType.en}</p>
                </div>
                <div className="rounded-xl bg-[#070C16]/60 border border-white/[0.06] p-3">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#55C8D9] mb-1">
                    {ar ? 'الهدف الرئيسي' : 'Main Objective'}
                  </p>
                  <p className="text-sm text-[#C8D5E6] leading-relaxed">{ar ? stratSummary.mainObjective.ar : stratSummary.mainObjective.en}</p>
                </div>
                <div className="rounded-xl bg-[#070C16]/60 border border-white/[0.06] p-3 sm:col-span-2">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#55C8D9] mb-1">
                    {ar ? 'أولوية التحضير' : 'Preparation Priority'}
                  </p>
                  <p className="text-sm text-[#C8D5E6] leading-relaxed">{ar ? stratSummary.preparationPriority.ar : stratSummary.preparationPriority.en}</p>
                </div>
                <div className="rounded-xl bg-[#070C16]/60 border border-white/[0.06] p-3 sm:col-span-2">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#55C8D9] mb-1">
                    {ar ? 'استراتيجية المشاركة' : 'Participation Strategy'}
                  </p>
                  <p className="text-sm text-[#C8D5E6] leading-relaxed">{ar ? stratSummary.participationStrategy.ar : stratSummary.participationStrategy.en}</p>
                </div>
                <div className="rounded-xl bg-[#070C16]/60 border border-white/[0.06] p-3 sm:col-span-2">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#55C8D9] mb-1">
                    {ar ? 'تركيز المكافآت' : 'Main Reward Focus'}
                  </p>
                  <p className="text-sm text-[#C8D5E6] leading-relaxed">{ar ? stratSummary.mainRewardFocus.ar : stratSummary.mainRewardFocus.en}</p>
                </div>
                {stratSummary.importantWarning && (
                  <div className="rounded-xl bg-[#7A2E2E]/20 border border-[#7A2E2E]/35 p-3 sm:col-span-2">
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 text-[#F28C8C] shrink-0 mt-0.5" />
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#F28C8C] mb-1">
                          {ar ? 'تنبيه مهم' : 'Important Warning'}
                        </p>
                        <p className="text-sm text-[#C8D5E6] leading-relaxed">{ar ? stratSummary.importantWarning.ar : stratSummary.importantWarning.en}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="mt-6 pt-4 border-t border-white/[0.08]">
            <div className="flex items-center gap-2 mb-2">
              <ShieldCheck className="w-3 h-3 text-[#55C8D9] shrink-0" />
              <span className="text-[11px] font-bold text-[#F2F6FB]">
                {ar ? 'حالة التحقق من الفعالية' : 'Event Verification Status'}
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs text-[#93A5BD]">
              <ActionBadge tone={verification.tone}>
                <ShieldCheck className="w-3 h-3" />
                <span>{ar ? verification.ar : verification.en}</span>
              </ActionBadge>
              <span>
                {ar
                  ? 'هذه المعلومات مأخوذة من مصادر مجتمع اللعبة وليست مؤكدة رسميًا. قد تختلف الجداول والمكافآت والآليات حسب عمر المقاطعة أو تحديثات اللعبة.'
                  : 'This information comes from community sources and is not officially confirmed. Schedules, rewards, and mechanics may vary by state age or game updates.'}
              </span>
            </div>
          </div>
        </ArcticCard>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-5">
          {prepText && (
            <ArcticCard variant="cyan" className="p-5 md:p-6">
              <div className="flex items-center gap-2.5 mb-3">
                <span className="w-9 h-9 rounded-xl bg-[#55C8D9]/12 border border-[#55C8D9]/25 text-[#55C8D9] flex items-center justify-center shrink-0">
                  <ClipboardList className="w-4 h-4" />
                </span>
                <h2 className="font-heading font-bold text-lg text-[#F2F6FB]">
                  {ar ? 'قبل الفعالية' : 'Before the Event'}
                </h2>
              </div>
              <p className="text-sm text-[#C8D5E6] leading-relaxed">{prepText}</p>
            </ArcticCard>
          )}

          {duringText && (
            <ArcticCard variant="cyan" className="p-5 md:p-6">
              <div className="flex items-center gap-2.5 mb-3">
                <span className="w-9 h-9 rounded-xl bg-[#55C8D9]/12 border border-[#55C8D9]/25 text-[#55C8D9] flex items-center justify-center shrink-0">
                  <Play className="w-4 h-4" />
                </span>
                <h2 className="font-heading font-bold text-lg text-[#F2F6FB]">
                  {ar ? 'أثناء الفعالية' : 'During the Event'}
                </h2>
              </div>
              <p className="text-sm text-[#C8D5E6] leading-relaxed">{duringText}</p>
            </ArcticCard>
          )}

          {afterText && (
            <ArcticCard variant="subtle" className="p-5 md:p-6">
              <div className="flex items-center gap-2.5 mb-3">
                <span className="w-9 h-9 rounded-xl bg-emerald-500/12 border border-emerald-400/25 text-emerald-300 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-4 h-4" />
                </span>
                <h2 className="font-heading font-bold text-lg text-[#F2F6FB]">
                  {ar ? 'بعد الفعالية' : 'After the Event'}
                </h2>
              </div>
              <p className="text-sm text-[#C8D5E6] leading-relaxed">{afterText}</p>
            </ArcticCard>
          )}

          {communityText && (
            <ArcticCard variant="subtle" className="p-5 md:p-6">
              <div className="flex items-center gap-2.5 mb-3">
                <span className="w-9 h-9 rounded-xl bg-violet-500/12 border border-violet-400/25 text-violet-300 flex items-center justify-center shrink-0">
                  <Users className="w-4 h-4" />
                </span>
                <h2 className="font-heading font-bold text-lg text-[#F2F6FB]">
                  {ar ? 'استراتيجيات المجتمع' : 'Community Strategy'}
                </h2>
              </div>
              <p className="text-sm text-[#C8D5E6] leading-relaxed">{communityText}</p>
            </ArcticCard>
          )}
        </div>

        {mistakes && mistakes.length > 0 && (
          <section>
            <SectionHeading
              kicker={ar ? 'تجنب هذه الأخطاء' : 'Avoid These Mistakes'}
              title={ar ? 'الأخطاء الشائعة' : 'Common Mistakes'}
              trailing={
                <ActionBadge tone="slate">
                  <AlertTriangle className="w-3 h-3" />
                  <span>{ar ? 'نصائح مجتمعية' : 'Community tips'}</span>
                </ActionBadge>
              }
            />
            <ArcticCard className="p-5 md:p-6">
              <ul className="space-y-2.5 text-[13px] md:text-sm text-[#C8D5E6] leading-relaxed">
                {mistakes.map((mistake, i) => (
                  <li key={i} className="flex items-start gap-2.5 rounded-xl bg-[#070C16]/65 border border-white/[0.06] px-3.5 py-2.5">
                    <AlertTriangle className="mt-1 w-4 h-4 text-[#F28C8C]/70 shrink-0" aria-hidden />
                    <span>{mistake}</span>
                  </li>
                ))}
              </ul>
            </ArcticCard>
          </section>
        )}

        {(f2pText || midText || compText || prog) && (
          <section>
            <SectionHeading
              kicker={ar ? 'حسب مرحلة الحساب' : 'By Account Stage'}
              title={ar ? 'نصائح حسب تقدم اللاعب' : 'Player Progression Advice'}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {f2pText && (
                <ArcticCard variant="default" className="p-4 md:p-5">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="w-8 h-8 rounded-xl bg-emerald-500/12 border border-emerald-400/25 text-emerald-300 flex items-center justify-center shrink-0">
                      <TrendingUp className="w-3.5 h-3.5" />
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-emerald-300">
                      {ar ? TIER_LABELS.newPlayer.ar : TIER_LABELS.newPlayer.en}
                    </span>
                  </div>
                  <p className="text-sm text-[#C8D5E6] leading-relaxed">{f2pText}</p>
                </ArcticCard>
              )}
              {midText && (
                <ArcticCard variant="default" className="p-4 md:p-5">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="w-8 h-8 rounded-xl bg-[#55C8D9]/12 border border-[#55C8D9]/25 text-[#55C8D9] flex items-center justify-center shrink-0">
                      <TrendingUp className="w-3.5 h-3.5" />
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#55C8D9]">
                      {ar ? TIER_LABELS.midGame.ar : TIER_LABELS.midGame.en}
                    </span>
                  </div>
                  <p className="text-sm text-[#C8D5E6] leading-relaxed">{midText}</p>
                </ArcticCard>
              )}
              {compText && (
                <ArcticCard variant="default" className="p-4 md:p-5">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="w-8 h-8 rounded-xl bg-amber-500/12 border border-amber-400/25 text-amber-300 flex items-center justify-center shrink-0">
                      <TrendingUp className="w-3.5 h-3.5" />
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-amber-300">
                      {ar ? TIER_LABELS.advanced.ar : TIER_LABELS.advanced.en}
                    </span>
                  </div>
                  <p className="text-sm text-[#C8D5E6] leading-relaxed">{compText}</p>
                </ArcticCard>
              )}
              {prog?.allianceLeader && (
                <ArcticCard variant="default" className="p-4 md:p-5">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="w-8 h-8 rounded-xl bg-[#D6AE63]/14 border border-[#D6AE63]/35 text-[#EED9A3] flex items-center justify-center shrink-0">
                      <Users className="w-3.5 h-3.5" />
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#EED9A3]">
                      {ar ? TIER_LABELS.allianceLeader.ar : TIER_LABELS.allianceLeader.en}
                    </span>
                  </div>
                  <p className="text-sm text-[#C8D5E6] leading-relaxed">{ar ? prog.allianceLeader.ar : prog.allianceLeader.en}</p>
                </ArcticCard>
              )}
            </div>
          </section>
        )}

        {strategyText && (
          <ArcticCard variant="cyan" className="p-5 md:p-6">
            <div className="flex items-center gap-2.5 mb-3">
              <span className="w-9 h-9 rounded-xl bg-[#55C8D9]/12 border border-[#55C8D9]/25 text-[#55C8D9] flex items-center justify-center shrink-0">
                <Target className="w-4 h-4" />
              </span>
              <h2 className="font-heading font-bold text-lg text-[#F2F6FB]">
                {ar ? 'الاستراتيجية العامة' : 'General Strategy'}
              </h2>
            </div>
            <p className="text-sm text-[#C8D5E6] leading-relaxed">{strategyText}</p>
          </ArcticCard>
        )}

        {rewardsList.length > 0 && (
          <ArcticCard variant="subtle" className="p-5 md:p-6">
            <div className="flex items-center gap-2.5 mb-3">
              <span className="w-9 h-9 rounded-xl bg-[#D6AE63]/12 border border-[#D6AE63]/25 text-[#EED9A3] flex items-center justify-center shrink-0">
                <Gift className="w-4 h-4" />
              </span>
              <h2 className="font-heading font-bold text-lg text-[#F2F6FB]">
                {ar ? 'المكافآت' : 'Rewards'}
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {rewardsList.map((rw, i) => {
                const isUnverified = rw.verificationStatus === 'unverified';
                return (
                  <ActionBadge
                    key={i}
                    tone={isUnverified ? 'slate' : 'gold'}
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>{ar ? rw.itemAr : rw.item}</span>
                    {isUnverified && (
                      <span className="ml-1 text-[9px] font-bold text-[#93A5BD]">
                        {ar ? 'غير مؤكد' : 'Unverified'}
                      </span>
                    )}
                  </ActionBadge>
                );
              })}
            </div>
          </ArcticCard>
        )}

        {event.tipsAr.length > 0 && (
          <section>
            <SectionHeading
              kicker={ar ? 'إرشادات اللعب' : 'Gameplay Notes'}
              title={ar ? 'نصائح عملية للفعالية' : 'Practical Event Tips'}
              trailing={
                <ActionBadge tone="amber">
                  <Info className="w-3 h-3" />
                  <span>{ar ? 'نصائح مجتمعية' : 'Community tips'}</span>
                </ActionBadge>
              }
            />
            <ArcticCard className="p-5 md:p-6">
              <ul className="space-y-2.5 text-[13px] md:text-sm text-[#C8D5E6] leading-relaxed">
                {event.tipsAr.map((tip, i) => (
                  <li key={i} className="flex items-start gap-2.5 rounded-xl bg-[#070C16]/65 border border-white/[0.06] px-3.5 py-2.5">
                    <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" aria-hidden />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </ArcticCard>
          </section>
        )}

        {(event.relatedGenerations ?? []).length > 0 && (
          <ArcticCard variant="subtle" className="p-5 md:p-6">
            <div className="flex items-center gap-2.5 mb-3">
              <span className="w-9 h-9 rounded-xl bg-emerald-500/12 border border-emerald-400/25 text-emerald-300 flex items-center justify-center shrink-0">
                <Layers className="w-4 h-4" />
              </span>
              <h2 className="font-heading font-bold text-base md:text-lg text-[#F2F6FB]">
                {ar ? 'الأجيال المرتبطة' : 'Related Generations'}
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {(event.relatedGenerations ?? []).map((g) => (
                <Link
                  key={g}
                  to={`/generations/gen-${g}`}
                  className="inline-flex items-center gap-1 rounded-full bg-[#070C16] border border-white/10 hover:border-[#55C8D9]/45 px-3 py-1 text-xs font-semibold text-[#C8D5E6] hover:text-[#9AE6F2] transition-colors tabular-nums"
                  dir="ltr"
                >
                  Gen {g}
                </Link>
              ))}
            </div>
          </ArcticCard>
        )}

        <ArcticCard variant="subtle" className="p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="inline-flex items-center gap-2 text-[#7A8FA9]">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              {ar
                ? 'البيانات المعروضة من قاعدة بيانات الفعاليات الحالية في المشروع دون اختلاق معلومات.'
                : 'Data shown from the project\'s existing events dataset without fabricated content.'}
            </span>
          </span>
          <div className="flex flex-wrap gap-3 font-semibold">
            <Link to={backTo} className="text-[#55C8D9] hover:text-[#9AE6F2] transition-colors">
              {ar ? `العودة إلى ${backLabel}` : `Back to ${backLabel}`}
            </Link>
            <Link to="/smart-calendar" className="text-[#EED9A3] hover:text-white transition-colors">
              {ar ? 'التقويم الذكي' : 'Smart Calendar'}
            </Link>
          </div>
        </ArcticCard>
      </div>
    </Layout>
  );
}
