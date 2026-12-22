import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  Gift,
  Info,
  Layers,
  Lightbulb,
  ShieldCheck,
  Sparkles,
  Target,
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
  const strategyText = ar
    ? (typeof event.strategy === 'string' ? event.strategy : event.strategy?.f2pAr ?? '')
    : (typeof event.strategy === 'string' ? event.strategy : event.strategy?.f2p ?? '');
  const rewardsList = ar
    ? (event.rewardsAr ?? [])
    : (event.rewards?.length ? event.rewards : (event.rewardsAr ?? []));
  const titlePrimary = ar ? event.nameAr : event.name;
  const titleSecondary = ar ? event.name : event.nameAr;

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
            <div className="w-20 h-20 md:w-24 md:h-24 rounded-2xl bg-[#070C16]/90 border border-[#D6AE63]/30 p-2 shrink-0 flex items-center justify-center overflow-hidden">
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

          {lib?.schedule && (
            <div className="mt-6 pt-4 border-t border-white/[0.08] flex flex-col sm:flex-row sm:items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#93A5BD] shrink-0">
                <Clock className="w-3.5 h-3.5 text-[#55C8D9]" />
                <span>{ar ? 'الجدول (من المصدر):' : 'Schedule (source):'}</span>
              </span>
              <span
                dir="ltr"
                className="text-[11px] text-[#9AE6F2] bg-[#070C16]/80 border border-white/[0.07] rounded-lg px-3 py-1.5 break-all"
              >
                {lib.schedule}
              </span>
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
              <span className={`inline-flex items-center gap-1 rounded bg-[#55C8D9]/10 border border-[#55C8D9]/25 text-[#9AE6F2] px-2 py-0.5`}>
                {event.verificationStatus ? (ar ? 'موثق من المجتمع' : 'Community Verified') : (ar ? 'غير مؤكد' : 'Unverified')}
              </span>
              <span>
                {ar
                  ? 'هذه المعلومات مأخوذة من مصادر مجتمع اللعبة وليست مؤكدة رسميًا. قد تختلف الجداول والمكافآت والآليات حسب عمر المقاطعة أو تحديثات اللعبة.'
                  : 'This information comes from community sources and is not officially confirmed. Schedules, rewards, and mechanics may vary by state age or game updates.'}
              </span>
            </div>
          </div>
        </ArcticCard>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-5">
          {strategyText && (
            <ArcticCard variant="cyan" className="p-5 md:p-6">
              <div className="flex items-center gap-2.5 mb-3">
                <span className="w-9 h-9 rounded-xl bg-[#55C8D9]/12 border border-[#55C8D9]/25 text-[#55C8D9] flex items-center justify-center shrink-0">
                  <Target className="w-4 h-4" />
                </span>
                <h2 className="font-heading font-bold text-lg text-[#F2F6FB]">
                  {ar ? 'الاستراتيجية' : 'Strategy'}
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
        </div>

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

        {event.sources && event.sources.length > 0 && (
          <section>
            <SectionHeading
              kicker={ar ? 'المصادر' : 'Sources'}
              title={ar ? 'المراجع المستخدمة' : 'Referenced Sources'}
              trailing={
                <ActionBadge tone="slate">
                  <Info className="w-3 h-3" />
                  <span>{ar ? 'مصادر مجتمع اللعبة' : 'Community sources'}</span>
                </ActionBadge>
              }
            />
            <ArcticCard className="p-5 md:p-6">
              <p className="text-xs text-[#7A8FA9] mb-3">
                {ar
                  ? 'الروابط التالية تُقدم كمراجع فقط، ولا يُفترض أنها تمت مراجعتها بشكل مستقل من قبل هذا الموقع.'
                  : 'The following links are provided as references only and are not independently verified by this site.'}
              </p>
              <ul className="space-y-2 text-[13px] md:text-sm leading-relaxed">
                {event.sources.map((s, i) => (
                  <li key={i} className="flex items-start gap-2 rounded-xl bg-[#070C16]/65 border border-white/[0.06] px-3.5 py-2.5">
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#55C8D9] hover:text-[#9AE6F2] underline break-all"
                      dir="ltr"
                    >
                      {s.name}
                    </a>
                    <span className="text-[11px] text-[#7A8FA9]">
                      {ar ? '— رابط خارجي' : '— external link'}
                    </span>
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
