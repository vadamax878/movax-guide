// MOVAX GUIDE — Smart Calendar page.
// Shows real state events and SvS data from Whiteout Stats API.
// Events require Frosty key; shows clear message if not available.
// No fake event dates or data.

import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import { useLang } from '../i18n';
import {
  useStateData,
  useStateEvents,
  useSvS,
  useSvSScores,
  useSvSHistory,
} from '../hooks/useWhiteoutStats';

type Lang = 'ar' | 'en';

interface CalendarEvent {
  id: string;
  name: string;
  category: string;
  beginTs: number;
  endTs: number;
  source: 'events' | 'svs';
}

const EGYPT_OFFSET = 2;
const DEFAULT_STATE_ID = 4701;

const COPY = {
  ar: {
    title: 'التقويم الذكي', titleEn: 'Smart Calendar',
    kicker: 'الفعاليات والمقاطعة', subtitle: 'تقويم الفعاليات وحرب الولايات بناءً على بيانات حقيقية من Whiteout Stats API.',
    stateSelector: 'المقاطعة', statePlaceholder: 'رقم المقاطعة (مثال: 4701)',
    refreshBtn: 'تحديث', refreshing: 'جارٍ التحديث…',
    noFrosty: 'بيانات الفعاليات تحتاج صلاحية Frosty', noFrostyDetail: 'مسار الفعاليات (/states/{kid}/events) يتطلب مفتاح Frosty. بدون Frosty، يتم عرض سجل SVS فقط.',
    noEvents: 'لا توجد فعاليات مجدولة.', noSvS: 'لا توجد بيانات SVS متاحة.',
    monthlyView: 'عرض شهري', weeklyView: 'عرض أسبوعي', upcomingView: 'القادم',
    today: 'اليوم', upcoming: 'القادم', ongoing: 'جاري', ended: 'انتهت',
    timeRemaining: 'الوقت المتبقي', startsIn: 'تبدأ بعد', endedAgo: 'انتهت منذ',
    eventDetails: 'تفاصيل الحدث', category: 'الفئة', startTime: 'وقت البداية', endTime: 'وقت النهاية',
    preparationTips: 'نصائح الاستعداد', prepare: 'ما ينبغي توفيره', avoid: 'ما لا ينبغي صرفه قبل الحدث',
    calculatorLink: 'اربط بحاسبة التطوير', calculatorNote: 'خطط لترقياتك قبل الفعالية.',
    infoCertain: 'معلومة مؤكدة', infoCommunity: 'نصيحة مجتمعية', infoMovax: 'اقتراح MOVAX',
    svsTitle: 'حرب الولايات (SVS)', svsMatchup: 'المباراة الحالية', svsSeason: 'الموسم', svsStage: 'المرحلة',
    svsState: 'دولتنا', svsOpponent: 'الخصم', svsScore: 'النقاط', svsHistory: 'سجل SVS',
    svsNoMatchup: 'لا توجد مباراة SVS حالية.', svsNoHistory: 'لا يوجد سجل SVS متاح.',
    loading: 'جارٍ التحميل…', error: 'خطأ في جلب البيانات.', networkError: 'تعذر الاتصال بالخادم.',
    timezone: 'التوقيت', timezoneEgypt: 'توقيت مصر (UTC+2)',
  },
  en: {
    title: 'Smart Calendar', titleEn: 'التقويم الذكي',
    kicker: 'Events & State', subtitle: 'Calendar of events and SvS based on real data from Whiteout Stats API.',
    stateSelector: 'State', statePlaceholder: 'State ID (e.g. 4701)',
    refreshBtn: 'Refresh', refreshing: 'Refreshing…',
    noFrosty: 'Event data requires Frosty', noFrostyDetail: 'The events endpoint (/states/{kid}/events) requires a Frosty key. Without Frosty, only SVS history is shown.',
    noEvents: 'No events scheduled.', noSvS: 'No SVS data available.',
    monthlyView: 'Monthly View', weeklyView: 'Weekly View', upcomingView: 'Upcoming',
    today: 'Today', upcoming: 'Upcoming', ongoing: 'Ongoing', ended: 'Ended',
    timeRemaining: 'Time Remaining', startsIn: 'Starts in', endedAgo: 'Ended',
    eventDetails: 'Event Details', category: 'Category', startTime: 'Start Time', endTime: 'End Time',
    preparationTips: 'Preparation Tips', prepare: 'What to Prepare', avoid: 'What Not to Spend Before Event',
    calculatorLink: 'Link to Upgrade Calculator', calculatorNote: 'Plan your upgrades before the event.',
    infoCertain: 'Confirmed Info', infoCommunity: 'Community Tip', infoMovax: 'MOVAX Suggestion',
    svsTitle: 'State vs State (SVS)', svsMatchup: 'Current Matchup', svsSeason: 'Season', svsStage: 'Stage',
    svsState: 'Our State', svsOpponent: 'Opponent', svsScore: 'Score', svsHistory: 'SVS History',
    svsNoMatchup: 'No current SVS matchup.', svsNoHistory: 'No SVS history available.',
    loading: 'Loading…', error: 'Error loading data.', networkError: 'Cannot connect to server.',
    timezone: 'Timezone', timezoneEgypt: 'Egypt Time (UTC+2)',
  },
} as const;

function getTipsForEvent(name: string, lang: Lang) {
  const lower = name.toLowerCase();
  const tips: Array<{ type: 'certain' | 'community' | 'movax'; text: string }> = [];

  if (lower.includes('rally') || lower.includes('hero rally')) {
    tips.push({ type: 'community', text: lang === 'ar' ? 'احفظ التسريعات لاستخدامها في جمع النقاط أثناء rally الأبطال.' : 'Save speedups for hero rally point collection.' });
    tips.push({ type: 'movax', text: lang === 'ar' ? 'رابط: استخدم حاسبة التطوير لتحديد مدة تحسين المباني قبل الحدث.' : 'Link: Use Upgrade Calculator to plan building improvements before the event.' });
  }
  if (lower.includes('bear') || lower.includes('dragon') || lower.includes('monster')) {
    tips.push({ type: 'community', text: lang === 'ar' ? '준비 troops와 속도업을 준비하세요.' : 'Prepare troops and speedups for monster hunting.' });
  }
  if (lower.includes('svs') || lower.includes('كسر') || lower.includes('war')) {
    tips.push({ type: 'community', text: lang === 'ar' ? 'تجنب إنفاق الموارد قبل SVS؛ احفظها ليوم المعركة.' : 'Avoid spending resources before SVS; save them for battle day.' });
  }
  if (lower.includes('labyrinth') || lower.includes('متاهة')) {
    tips.push({ type: 'community', text: lang === 'ar' ? 'اجمع مفاتيح المتاهة قبل الحدث.' : 'Collect labyrinth keys before the event.' });
  }
  if (lower.includes('cave') || lower.includes('كهف')) {
    tips.push({ type: 'community', text: lang === 'ar' ? 'احفظ طاقة الكهف واستخدمها في أوقات الذروة.' : 'Save cave energy and use during peak times.' });
  }
  if (lower.includes('migration') || lower.includes('هجرة')) {
    tips.push({ type: 'certain', text: lang === 'ar' ? 'الهجرة تتطلب شروطًا محددة من القوة والمستوى.' : 'Migration requires specific power and level conditions.' });
  }

  if (tips.length === 0) {
    tips.push({ type: 'community', text: lang === 'ar' ? 'لا توجد نصائح محددة لهذا النوع من الفعاليات.' : 'No specific tips for this event type.' });
  }

  return tips;
}

function formatTimeRemaining(beginTs: number, endTs: number, lang: Lang): string {
  const now = Date.now() / 1000;
  const c = COPY[lang];

  if (beginTs > now) {
    const diff = beginTs - now;
    const days = Math.floor(diff / 86400);
    const hours = Math.floor((diff % 86400) / 3600);
    const minutes = Math.floor((diff % 3600) / 60);
    if (days > 0) return `${c.startsIn} ${days}${lang === 'ar' ? ' يوم' : ' days'} ${hours}${lang === 'ar' ? ' ساعة' : ' hours'}`;
    if (hours > 0) return `${c.startsIn} ${hours}${lang === 'ar' ? ' ساعة' : ' hours'} ${minutes}${lang === 'ar' ? ' دقيقة' : ' minutes'}`;
    return `${c.startsIn} ${minutes}${lang === 'ar' ? ' دقيقة' : ' minutes'}`;
  } else if (now < endTs) {
    const diff = endTs - now;
    const days = Math.floor(diff / 86400);
    const hours = Math.floor((diff % 86400) / 3600);
    const minutes = Math.floor((diff % 3600) / 60);
    if (days > 0) return `${c.timeRemaining} ${days}${lang === 'ar' ? ' يوم' : ' days'} ${hours}${lang === 'ar' ? ' ساعة' : ' hours'}`;
    if (hours > 0) return `${c.timeRemaining} ${hours}${lang === 'ar' ? ' ساعة' : ' hours'} ${minutes}${lang === 'ar' ? ' دقيقة' : ' minutes'}`;
    return `${c.timeRemaining} ${minutes}${lang === 'ar' ? ' دقيقة' : ' minutes'}`;
  } else {
    return c.endedAgo;
  }
}

function formatEventTime(ts: number, lang: Lang): string {
  if (!ts) return '—';
  try {
    const egyptTs = ts * 1000 + EGYPT_OFFSET * 3600 * 1000;
    const d = new Date(egyptTs);
    if (lang === 'ar') {
      return d.toLocaleString('ar-EG', { year: 'numeric', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false });
    }
    return d.toLocaleString('en-US', { year: 'numeric', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false });
  } catch {
    return '—';
  }
}

function formatNumber(n: number | null | undefined): string {
  if (n == null) return '—';
  return n.toLocaleString();
}

export default function SmartCalendar() {
  const { lang, t } = useLang();
  const c = COPY[lang];
  const [searchParams] = useSearchParams();
  const stateIdFromUrl = searchParams.get('state');
  const stateId = stateIdFromUrl ? Number(stateIdFromUrl) : DEFAULT_STATE_ID;
  const [view, setView] = useState<'monthly' | 'weekly' | 'upcoming'>('upcoming');

  const { data: stateData, loading: stateLoading, error: stateError } = useStateData(
    stateId,
    { cacheTtlMs: 300_000 }
  );
  const { data: eventsData, loading: eventsLoading, error: eventsError } = useStateEvents(
    stateId,
    { cacheTtlMs: 300_000 }
  );
  const { data: svsData, loading: svsLoading, error: svsError } = useSvS(stateId, { cacheTtlMs: 300_000 });
  const { data: svsScoresData } = useSvSScores(stateId, { cacheTtlMs: 300_000 });
  const { data: svsHistoryData } = useSvSHistory(stateId, { cacheTtlMs: 300_000 });

  const eventsNeedsFrosty = eventsError != null && (eventsError.includes('frosty') || eventsError.includes('403'));
  const svsNeedsFrosty = svsError != null && (svsError.includes('frosty') || svsError.includes('403'));

  const rawEvents = eventsData as { categories?: Array<{ name: string; events: Array<{ name: string; category: string; when: string; begin_ts: number; end_ts: number }> }> } | null;

  const calendarEvents: CalendarEvent[] = useMemo(() => {
    const events: CalendarEvent[] = [];
    if (rawEvents?.categories) {
      for (const cat of rawEvents.categories) {
        for (const ev of cat.events) {
          events.push({
            id: `${ev.begin_ts}-${ev.name.replace(/[^a-zA-Z0-9]/g, '_')}`,
            name: ev.name,
            category: ev.category,
            beginTs: ev.begin_ts,
            endTs: ev.end_ts,
            source: 'events',
          });
        }
      }
    }
    return events.sort((a, b) => a.beginTs - b.beginTs);
  }, [rawEvents]);

  const svsMatchup = svsData as { season: number; stage: string; state: { kid: number; name?: string | null }; opponent: { kid: number; name?: string | null } } | null;
  const svsScores = svsScoresData as { season: number; stage: string; state: number; opponent: number; score: number; opponent_score: number; days: Array<{ day: number; name: string; status: string; state_score: number; opponent_score: number; begin_ts: number; end_ts: number }> } | null;
  const svsHistory = svsHistoryData as { svs?: Array<{ season: number; date: string; ts: number; opponent: number; prep: string; castle: string | null; result: string; pending: boolean; prep_score: number | null; opponent_prep_score: number | null; prep_days: Array<{ day: number; name: string; status: string; begin_ts: number; end_ts: number }> }> } | null;

  const svsEvents: CalendarEvent[] = useMemo(() => {
    const events: CalendarEvent[] = [];
    if (svsScores?.days) {
      for (const day of svsScores.days) {
        events.push({
          id: `svs-${svsScores.season}-day-${day.day}`,
          name: `SVS ${c.svsState} Day ${day.name}`,
          category: 'SVS',
          beginTs: day.begin_ts,
          endTs: day.end_ts,
          source: 'svs',
        });
      }
    }
    return events.sort((a, b) => a.beginTs - b.beginTs);
  }, [svsScores, c.svsState]);

  const allEvents = [...calendarEvents, ...svsEvents].sort((a, b) => a.beginTs - b.beginTs);
  const now = Date.now() / 1000;
  const upcomingEvents = allEvents.filter((e) => e.beginTs > now);
  const ongoingEvents = allEvents.filter((e) => e.beginTs <= now && e.endTs > now);

  const viewItems: Array<{ key: 'monthly' | 'weekly' | 'upcoming'; label: string }> = [
    { key: 'monthly', label: c.monthlyView },
    { key: 'weekly', label: c.weeklyView },
    { key: 'upcoming', label: c.upcomingView },
  ];

  return (
    <Layout>
      <nav className="container mx-auto px-4 md:px-8 mb-4 flex items-center gap-1 text-white/40 text-xs sm:text-sm">
        <Link to="/" className="hover:text-white transition-colors">{t('home')}</Link>
        <span aria-hidden>/</span>
        <span className="text-amber-500 font-medium">{c.title}</span>
      </nav>

      <section className="glass-3d p-6 md:p-10 rounded-[24px] mb-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
          <div>
            <span className="text-[#7FB0BE] text-xs font-bold uppercase tracking-wider mb-1 block">{c.kicker}</span>
            <h1 className="font-heading font-bold text-2xl md:text-3xl text-white">{c.title}</h1>
            <p className="text-[#929EAD] text-sm mt-1">{c.subtitle}</p>
            <p className="text-[11px] text-[#929EAD] mt-2">{c.timezone}: {c.timezoneEgypt}</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
            <input
              type="number"
              defaultValue={stateIdFromUrl ?? ''}
              placeholder={c.statePlaceholder}
              className="w-full ps-3 pe-3 py-2.5 bg-[#101722] border border-white/10 rounded-xl text-sm text-white placeholder:text-[#68788c] focus:outline-none focus:border-[#D6AE63]/70"
            />
            <button
              type="button"
              disabled={stateLoading || eventsLoading || svsLoading}
              className="px-4 py-2.5 bg-[#D6AE63] text-black font-bold rounded-xl hover:bg-[#EAD9A8] transition-colors disabled:opacity-50"
            >
              {stateLoading || eventsLoading || svsLoading ? c.refreshing : c.refreshBtn}
            </button>
          </div>
        </div>

        {eventsNeedsFrosty && (
          <div className="mb-4 p-3 rounded-xl bg-[#4A4A2A]/30 border border-[#8B8B3A]/50 text-[#EAD9A8] text-sm">
            <div className="font-bold">{c.noFrosty}</div>
            <p className="text-[11px] text-[#EAD9A8]/80 mt-1">{c.noFrostyDetail}</p>
          </div>
        )}

        {stateData && (
          <div className="mb-4 p-3 rounded-xl bg-[#151F2D]/50 border border-white/5 text-sm">
            <span className="font-bold text-white">#{stateData.kid}</span>
            <span className="text-[#929EAD] ml-2">{stateData.name}</span>
            <span className="text-[#929EAD] ml-2">· {formatNumber(stateData.player_count ?? 0)} players</span>
          </div>
        )}

        {(stateError || eventsError || svsError) && !eventsNeedsFrosty && (
          <div className="mb-4 p-3 rounded-xl bg-[#5B2A2A]/30 border border-[#8B3A3A]/50 text-[#F4A3A3] text-sm">
            {stateError || eventsError || svsError || c.error}
          </div>
        )}

        <div className="flex gap-1 mb-4">
          {viewItems.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setView(item.key)}
              className={`px-3 py-1.5 rounded-lg text-sm text-[#B9C4D1] hover:text-white transition-colors ${view === item.key ? 'bg-[#D6AE63] text-black font-bold' : ''}`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {view === 'upcoming' && (
          <div className="space-y-3">
            <h3 className="font-bold text-white text-lg">{c.upcoming}</h3>
            {upcomingEvents.length === 0 ? (
              <p className="text-[#929EAD] text-sm py-4">{c.noEvents}</p>
            ) : (
              <div className="space-y-2">
                {upcomingEvents.map((ev) => (
                  <div key={ev.id} className="bg-[#151F2D]/50 border border-white/5 rounded-xl p-3">
                    <div className="flex items-center justify-between mb-2">
                      <div className="font-bold text-white">{ev.name}</div>
                      <span className="text-[10px] text-[#D6AE63] bg-white/10 px-2 py-0.5 rounded">{ev.source}</span>
                    </div>
                    <div className="text-sm text-[#929EAD] space-y-1">
                      <div className="flex justify-between">
                        <span>{c.category}</span>
                        <span>{ev.category}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>{c.startTime}</span>
                        <span>{formatEventTime(ev.beginTs, lang)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>{c.endTime}</span>
                        <span>{formatEventTime(ev.endTs, lang)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>{c.startsIn}</span>
                        <span className="text-[#7FB0BE]">{formatTimeRemaining(ev.beginTs, ev.endTs, lang)}</span>
                      </div>
                    </div>
                    <div className="mt-3 pt-2 border-t border-white/5">
                      <div className="text-[10px] text-[#7FB0BE] uppercase tracking-wider mb-1">{c.preparationTips}</div>
                      {getTipsForEvent(ev.name, lang).map((tip, i) => (
                        <div key={i} className="flex items-start gap-2 text-xs text-[#B9C4D1]">
                          <span className="shrink-0 text-[10px]">
                            {tip.type === 'certain' ? '✓' : tip.type === 'community' ? '?' : '▸'}
                          </span>
                          <span>{tip.text}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {view === 'weekly' && (
          <div className="space-y-3">
            <h3 className="font-bold text-white text-lg">{c.weeklyView}</h3>
            {upcomingEvents.length === 0 && ongoingEvents.length === 0 ? (
              <p className="text-[#929EAD] text-sm py-4">{c.noEvents}</p>
            ) : (
              <div className="space-y-2">
                {[...ongoingEvents, ...upcomingEvents].map((ev) => (
                  <div key={ev.id} className="bg-[#151F2D]/50 border border-white/5 rounded-xl p-3">
                    <div className="flex items-center justify-between mb-2">
                      <div className="font-bold text-white">{ev.name}</div>
                      <span className={`text-[10px] ${ev.beginTs <= now && ev.endTs > now ? 'text-[#4ADE80]' : 'text-[#D6AE63]'} bg-white/10 px-2 py-0.5 rounded`}>
                        {ev.beginTs <= now && ev.endTs > now ? c.ongoing : c.upcoming}
                      </span>
                    </div>
                    <div className="text-sm text-[#929EAD] space-y-1">
                      <div className="flex justify-between">
                        <span>{c.startTime}</span>
                        <span>{formatEventTime(ev.beginTs, lang)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>{c.endTime}</span>
                        <span>{formatEventTime(ev.endTs, lang)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="mt-8 pt-6 border-t border-white/10">
          <h3 className="font-bold text-white text-lg mb-3">{c.svsTitle}</h3>

          {svsMatchup && !svsNeedsFrosty ? (
            <div className="bg-[#151F2D]/50 border border-white/5 rounded-xl p-4 mb-4">
              <div className="font-bold text-white text-sm mb-2">{c.svsMatchup}</div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div>
                  <div className="text-[10px] text-[#7FB0BE] uppercase tracking-wider">{c.svsState}</div>
                  <div className="font-bold text-white">#{svsMatchup.state.kid}</div>
                </div>
                <div className="text-center">
                  <div className="text-[10px] text-[#7FB0BE] uppercase tracking-wider">{c.svsSeason}</div>
                  <div className="font-bold text-white">#{svsMatchup.season}</div>
                </div>
                <div>
                  <div className="text-[10px] text-[#7FB0BE] uppercase tracking-wider">{c.svsOpponent}</div>
                  <div className="font-bold text-white">#{svsMatchup.opponent.kid}</div>
                </div>
              </div>
              <div className="mt-3 pt-2 border-t border-white/5">
                <div className="text-[10px] text-[#7FB0BE] uppercase tracking-wider">{c.svsStage}</div>
                <div className="text-sm text-[#B9C4D1]">{svsMatchup.stage}</div>
              </div>
            </div>
          ) : (
            <div className="text-center py-4 text-[#929EAD] text-sm">
              {svsNeedsFrosty ? c.noFrosty : c.svsNoMatchup}
            </div>
          )}

          {svsScores && !svsNeedsFrosty && (
            <div className="bg-[#151F2D]/50 border border-white/5 rounded-xl p-4 mb-4">
              <div className="font-bold text-white text-sm mb-2">{c.svsScore}</div>
              <div className="grid grid-cols-2 gap-4 mb-3">
                <div className="bg-[#151F2D]/30 rounded-xl p-3">
                  <div className="text-[10px] text-[#7FB0BE]">{c.svsState}</div>
                  <div className="font-bold text-white text-xl">{formatNumber(svsScores.score)}</div>
                </div>
                <div className="bg-[#151F2D]/30 rounded-xl p-3">
                  <div className="text-[10px] text-[#7FB0BE]">{c.svsOpponent}</div>
                  <div className="font-bold text-white text-xl">{formatNumber(svsScores.opponent_score)}</div>
                </div>
              </div>
              <div className="space-y-1">
                {svsScores.days.map((day) => (
                  <div key={day.day} className="flex items-center justify-between text-sm text-[#B9C4D1]">
                    <span>Day {day.name}</span>
                    <span className="text-right">
                      {formatNumber(day.state_score)} - {formatNumber(day.opponent_score)}
                    </span>
                    <span className="text-xs">{day.status}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {svsHistory?.svs && svsHistory.svs.length > 0 && !svsNeedsFrosty && (
            <div className="bg-[#151F2D]/50 border border-white/5 rounded-xl p-4">
              <div className="font-bold text-white text-sm mb-2">{c.svsHistory}</div>
              <div className="space-y-1">
                {svsHistory.svs.slice(0, 5).map((s) => (
                  <div key={s.ts} className="flex items-center justify-between text-sm text-[#B9C4D1]">
                    <span>{s.date}</span>
                    <span className="text-right">{s.prep} · {s.castle ?? '—'}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {!svsMatchup && !svsScores && !svsNeedsFrosty && (
            <p className="text-[#929EAD] text-sm">{c.svsNoMatchup}</p>
          )}
        </div>

        <div className="mt-6 bg-[#151F2D]/50 border border-white/5 rounded-2xl p-4">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🧮</span>
            <div>
              <div className="font-bold text-white">{c.calculatorLink}</div>
              <div className="text-[11px] text-[#929EAD]">{c.calculatorNote}</div>
            </div>
            <div className="ml-auto">
              <a href="/calculator" className="px-4 py-2 bg-[#D6AE63] text-black font-bold rounded-xl hover:bg-[#EAD9A8] transition-colors">
                {c.calculatorLink}
              </a>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}
