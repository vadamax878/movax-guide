// MOVAX GUIDE — Smart Calendar page.
// Fully free calendar system. No Frosty or paid API required.
// Uses local events (community-known + user-editable) persisted in localStorage.
// Tries free Whiteout Stats endpoints (state, SVS) but degrades gracefully.

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import { useLang } from '../i18n';
import {
  useStateData,
  useSvS,
  useSvSScores,
  useSvSHistory,
} from '../hooks/useWhiteoutStats';

type Lang = 'ar' | 'en';

export interface CalendarEvent {
  id: string;
  name: string;
  category: string;
  beginTs: number;
  endTs: number;
  source: 'api' | 'community' | 'local';
  isEstimated: boolean;
}

interface UserEvent {
  id: string;
  name: string;
  category: string;
  beginTs: number;
  endTs: number;
  isEstimated: boolean;
  createdAt: number;
}

const STORAGE_KEY = 'movax-calendar-events';
const DEFAULT_STATE_ID = 4701;
const EGYPT_OFFSET = 2;
const ONE_DAY = 86400;

const nowTs = () => Math.floor(Date.now() / 1000);

export function buildCommunityEvents(): Omit<CalendarEvent, 'id'>[] {
  const now = nowTs();
  return [
    {
      name: 'Hero Rally',
      category: 'Rally',
      beginTs: now + 2 * ONE_DAY,
      endTs: now + 2 * ONE_DAY + 6 * 3600,
      source: 'community',
      isEstimated: true,
    },
    {
      name: 'Monster Hunt',
      category: 'Monster',
      beginTs: now + 5 * ONE_DAY,
      endTs: now + 5 * ONE_DAY + 12 * 3600,
      source: 'community',
      isEstimated: true,
    },
    {
      name: 'Labyrinth',
      category: 'Labyrinth',
      beginTs: now + 9 * ONE_DAY,
      endTs: now + 9 * ONE_DAY + 24 * 3600,
      source: 'community',
      isEstimated: true,
    },
    {
      name: 'Cave Event',
      category: 'Cave',
      beginTs: now + 13 * ONE_DAY,
      endTs: now + 13 * ONE_DAY + 8 * 3600,
      source: 'community',
      isEstimated: true,
    },
    {
      name: 'Migration Window',
      category: 'Migration',
      beginTs: now + 18 * ONE_DAY,
      endTs: now + 18 * ONE_DAY + 48 * 3600,
      source: 'community',
      isEstimated: true,
    },
    {
      name: 'SVS Preparation',
      category: 'SVS',
      beginTs: now + 22 * ONE_DAY,
      endTs: now + 23 * ONE_DAY,
      source: 'community',
      isEstimated: true,
    },
  ];
}

export function loadUserEvents(): UserEvent[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed as UserEvent[];
    return [];
  } catch {
    return [];
  }
}

export function saveUserEvents(events: UserEvent[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
  } catch {
    /* ignore storage errors */
  }
}

const COPY = {
  ar: {
    title: 'التقويم الذكي', titleEn: 'Smart Calendar',
    kicker: 'الفعاليات والمقاطعة', subtitle: 'تقويم الفعاليات وحرب الولايات — نظام مجاني بالكامل، لا يحتاج مفتاحاً أو اشتراكاً.',
    stateSelector: 'المقاطعة', statePlaceholder: 'رقم المقاطعة (مثال: 4701)',
    refreshBtn: 'تحديث', refreshing: 'جارٍ التحديث…',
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
    calendarFreeNote: 'التقويم مجاني بالكامل — لا يحتاج مفتاحاً أو اشتراكاً.',
    calendarEstimatedNote: 'بعض المواعيد تقديرية بناءً على جداول مجتمع اللعبة، وليست مواعيد رسمية من API.',
    addEventBtn: 'إضافة حدث',
    editEvent: 'تعديل',
    deleteEvent: 'حذف',
    saveEvent: 'حفظ',
    cancelEvent: 'إلغاء',
    eventName: 'اسم الحدث',
    eventCategory: 'الفئة',
    eventStart: 'وقت البداية',
    eventEnd: 'وقت النهاية',
    eventEstimated: 'الموعد تقديري (غير مؤكد)',
    eventSourceCommunity: 'مجتمع اللعبة',
    eventSourceLocal: 'مخصص محلياً',
    eventSourceApi: 'واجهة برمجة (مجاني)',
    sourceConfirmed: 'مؤكد',
    sourceEstimated: 'تقديري',
    eventAdded: 'تم إضافة الحدث.',
    eventUpdated: 'تم تحديث الحدث.',
    eventDeleted: 'تم حذف الحدث.',
    localStorageNote: 'الأحداث المضافة محلياً تُحفظ في متصفحك فقط.',
  },
  en: {
    title: 'Smart Calendar', titleEn: 'التقويم الذكي',
    kicker: 'Events & State', subtitle: 'Calendar of events and SVS — completely free, no key or subscription required.',
    stateSelector: 'State', statePlaceholder: 'State ID (e.g. 4701)',
    refreshBtn: 'Refresh', refreshing: 'Refreshing…',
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
    calendarFreeNote: 'The calendar is completely free — no key or subscription required.',
    calendarEstimatedNote: 'Some dates are estimated based on community schedules, not official API data.',
    addEventBtn: 'Add Event',
    editEvent: 'Edit',
    deleteEvent: 'Delete',
    saveEvent: 'Save',
    cancelEvent: 'Cancel',
    eventName: 'Event name',
    eventCategory: 'Category',
    eventStart: 'Start time',
    eventEnd: 'End time',
    eventEstimated: 'Date is estimated (not confirmed)',
    eventSourceCommunity: 'Community',
    eventSourceLocal: 'Local',
    eventSourceApi: 'API (free)',
    sourceConfirmed: 'Confirmed',
    sourceEstimated: 'Estimated',
    eventAdded: 'Event added.',
    eventUpdated: 'Event updated.',
    eventDeleted: 'Event deleted.',
    localStorageNote: 'Locally added events are saved in your browser only.',
  },
};

function getTipsForEvent(name: string, lang: Lang) {
  const lower = name.toLowerCase();
  const tips: Array<{ type: 'certain' | 'community' | 'movax'; text: string }> = [];

  if (lower.includes('rally') || lower.includes('hero rally')) {
    tips.push({ type: 'community', text: lang === 'ar' ? 'احفظ التسريعات لاستخدامها في جمع النقاط أثناء rally الأبطال.' : 'Save speedups for hero rally point collection.' });
    tips.push({ type: 'movax', text: lang === 'ar' ? 'رابط: استخدم حاسبة التطوير لتحديد مدة تحسين المباني قبل الحدث.' : 'Link: Use Upgrade Calculator to plan building improvements before the event.' });
  }
  if (lower.includes('bear') || lower.includes('dragon') || lower.includes('monster')) {
    tips.push({ type: 'community', text: lang === 'ar' ? 'جهز القوات والتسريعات لصيد الوحوش.' : 'Prepare troops and speedups for monster hunting.' });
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

export function formatTimeRemaining(beginTs: number, endTs: number, lang: Lang): string {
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

export function formatEventTime(ts: number, lang: Lang): string {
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

export function formatNumber(n: number | null | undefined): string {
  if (n == null) return '—';
  return n.toLocaleString();
}

export default function SmartCalendar() {
  const { lang, t } = useLang();
  const c = COPY[lang];
  const [searchParams] = useSearchParams();
  const stateIdFromUrl = searchParams.get('state');
  const stateId = stateIdFromUrl ? Number(stateIdFromUrl) : DEFAULT_STATE_ID;
  const [view, setView] = useState<'monthly' | 'weekly' | 'upcoming' | 'ended'>('upcoming');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const [userEvents, setUserEvents] = useState<UserEvent[]>(() => loadUserEvents());

  // Persist user events to localStorage whenever they change.
  useEffect(() => {
    saveUserEvents(userEvents);
  }, [userEvents]);

  const { data: stateData, loading: stateLoading, error: stateError } = useStateData(
    stateId,
    { cacheTtlMs: 300_000 }
  );
  const { data: svsData, loading: svsLoading, error: svsError } = useSvS(stateId, { cacheTtlMs: 300_000 });
  const { data: svsScoresData } = useSvSScores(stateId, { cacheTtlMs: 300_000 });
  const { data: svsHistoryData } = useSvSHistory(stateId, { cacheTtlMs: 300_000 });

  const apiFailed = Boolean(stateError || svsError);
  const apiSource = apiFailed ? 'محلي (المصدر الخارجي غير متاح)' : 'واجهة برمجة (مجاني)';
  const apiSourceEn = apiFailed ? 'Local (external source unavailable)' : 'API (free)';

  const svsMatchup = svsData as { season: number; stage: string; state: { kid: number; name?: string | null }; opponent: { kid: number; name?: string | null } } | null;
  const svsScores = svsScoresData as { season: number; stage: string; state: number; opponent: number; score: number; opponent_score: number; days: Array<{ day: number; name: string; status: string; begin_ts: number; end_ts: number; state_score: number; opponent_score: number }> } | null;
  const svsHistory = svsHistoryData as { svs?: Array<{ season: number; date: string; ts: number; opponent: number; prep: string; castle: string | null; result: string; pending: boolean; prep_score: number | null; opponent_prep_score: number | null; prep_days: Array<{ day: number; name: string; status: string; begin_ts: number; end_ts: number }> }> } | null;

  // --- Event management ---

  const addEvent = useCallback((ev: Omit<UserEvent, 'id' | 'createdAt'>) => {
    const newEvent: UserEvent = {
      ...ev,
      id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: Date.now(),
    };
    setUserEvents((prev) => {
      const next = [...prev, newEvent];
      saveUserEvents(next);
      return next;
    });
    setStatusMsg(c.eventAdded);
    setShowAddForm(false);
  }, [c.eventAdded]);

  const updateEvent = useCallback((id: string, changes: Partial<Pick<UserEvent, 'name' | 'category' | 'beginTs' | 'endTs' | 'isEstimated'>>) => {
    setUserEvents((prev) => {
      const next = prev.map((e) => (e.id === id ? { ...e, ...changes } : e));
      saveUserEvents(next);
      return next;
    });
    setStatusMsg(c.eventUpdated);
    setEditId(null);
  }, [c.eventUpdated]);

  const deleteEvent = useCallback((id: string) => {
    setUserEvents((prev) => {
      const next = prev.filter((e) => e.id !== id);
      saveUserEvents(next);
      return next;
    });
    setStatusMsg(c.eventDeleted);
    if (editId === id) setEditId(null);
  }, [c.eventDeleted, editId]);

  // Combine community defaults + user events + API SVS days into one calendar list.
  const communityEvents: CalendarEvent[] = useMemo(() => {
    return buildCommunityEvents().map((ev) => ({
      ...ev,
      id: `community-${ev.name.replace(/[^a-zA-Z0-9]/g, '_')}-${ev.beginTs}`,
    }));
  }, []);

  const userCalendarEvents: CalendarEvent[] = useMemo(() => {
    return userEvents.map((ev) => ({
      id: ev.id,
      name: ev.name,
      category: ev.category,
      beginTs: ev.beginTs,
      endTs: ev.endTs,
      source: 'local' as const,
      isEstimated: ev.isEstimated,
    }));
  }, [userEvents]);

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
          source: 'api',
          isEstimated: false,
        });
      }
    }
    return events;
  }, [svsScores, c.svsState]);

  const allEvents = useMemo(() => {
    return [...communityEvents, ...userCalendarEvents, ...svsEvents].sort((a, b) => a.beginTs - b.beginTs);
  }, [communityEvents, userCalendarEvents, svsEvents]);

  const now = Date.now() / 1000;
  const upcomingEvents = allEvents.filter((e) => e.beginTs > now);
  const ongoingEvents = allEvents.filter((e) => e.beginTs <= now && e.endTs > now);
  const endedEvents = allEvents.filter((e) => e.endTs <= now);

  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [currentWeek, setCurrentWeek] = useState(new Date());

  const weekdayNames = lang === 'ar'
    ? ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة']
    : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  function eventsOnDay(events: CalendarEvent[], dayTs: number): CalendarEvent[] {
    const start = new Date(dayTs * 1000);
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(end.getDate() + 1);
    return events.filter((e) => {
      const b = new Date(e.beginTs * 1000);
      const en = new Date(e.endTs * 1000);
      return b < end && en > start;
    });
  }

  function getMonthDays(year: number, month: number): Date[] {
    const first = new Date(year, month, 1);
    const last = new Date(year, month + 1, 0);
    const start = new Date(first);
    start.setDate(start.getDate() - first.getDay());
    const days: Date[] = [];
    let d = new Date(start);
    while (d <= last || d.getDay() !== 0) {
      days.push(new Date(d));
      d.setDate(d.getDate() + 1);
      if (d > last && d.getDay() === 0) break;
    }
    return days;
  }

  function getWeekDays(date: Date): Date[] {
    const day = new Date(date);
    const offset = day.getDay();
    day.setDate(day.getDate() - offset);
    const days: Date[] = [];
    for (let i = 0; i < 7; i++) {
      days.push(new Date(day));
      day.setDate(day.getDate() + 1);
    }
    return days;
  }

  function formatDay(date: Date, lang: Lang): string {
    return date.toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-US', { day: 'numeric' });
  }

  function formatMonthYear(date: Date, lang: Lang): string {
    return date.toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-US', { month: 'long', year: 'numeric' });
  }

  // --- Add / edit form state ---
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState('');
  const [formBegin, setFormBegin] = useState('');
  const [formEnd, setFormEnd] = useState('');
  const [formEstimated, setFormEstimated] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const beginTs = Math.floor(new Date(formBegin).getTime() / 1000);
    const endTs = Math.floor(new Date(formEnd).getTime() / 1000);
    if (!formName || !formCategory || !formBegin || !formEnd || endTs <= beginTs) return;

    if (editId) {
      updateEvent(editId, { name: formName, category: formCategory, beginTs, endTs, isEstimated: formEstimated });
    } else {
      addEvent({ name: formName, category: formCategory, beginTs, endTs, isEstimated: formEstimated });
    }
    setFormName('');
    setFormCategory('');
    setFormBegin('');
    setFormEnd('');
    setFormEstimated(true);
  };

  const handleEdit = (ev: UserEvent) => {
    setEditId(ev.id);
    setShowAddForm(true);
    setFormName(ev.name);
    setFormCategory(ev.category);
    setFormBegin(new Date(ev.beginTs * 1000).toISOString().slice(0, 16));
    setFormEnd(new Date(ev.endTs * 1000).toISOString().slice(0, 16));
    setFormEstimated(ev.isEstimated);
  };

  const viewItems: Array<{ key: 'monthly' | 'weekly' | 'upcoming' | 'ended'; label: string }> = [
    { key: 'monthly', label: c.monthlyView },
    { key: 'weekly', label: c.weeklyView },
    { key: 'upcoming', label: c.upcomingView },
    { key: 'ended', label: c.ended },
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
            <p className="text-[#929EAD] text-xs mt-1">{c.calendarFreeNote}</p>
            <p className="text-[#929EAD] text-xs mt-1">{c.calendarEstimatedNote}</p>
            <p className="text-[#929EAD] text-xs mt-1">{c.localStorageNote}</p>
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
              disabled={stateLoading || svsLoading}
              className="px-4 py-2.5 bg-[#D6AE63] text-black font-bold rounded-xl hover:bg-[#EAD9A8] transition-colors disabled:opacity-50"
            >
              {stateLoading || svsLoading ? c.refreshing : c.refreshBtn}
            </button>
          </div>
        </div>

        {stateData && (
          <div className="mb-4 p-3 rounded-xl bg-[#151F2D]/50 border border-white/5 text-sm">
            <span className="font-bold text-white">#{stateData.kid}</span>
            <span className="text-[#929EAD] ml-2">{stateData.name}</span>
            <span className="text-[#929EAD] ml-2">· {formatNumber(stateData.player_count ?? 0)} players</span>
            {stateData.age_days != null && (
              <span className="text-[#929EAD] ml-2">· {stateData.age_days} day{stateData.age_days !== 1 ? 's' : ''} old</span>
            )}
          </div>
        )}

        {/* Data source indicator */}
        <div className={`mb-4 p-3 rounded-xl text-sm border ${apiFailed
          ? 'bg-[#4A4A2A]/30 border-[#D6AE63]/50 text-[#D6AE63]'
          : 'bg-[#1A3B1A]/30 border-[#4ADE80]/50 text-[#4ADE80]'}`}>
          <span className="font-bold">{lang === 'ar' ? 'مصدر البيانات:' : 'Data source:'}</span>
          <span className="ml-2">{lang === 'ar' ? apiSource : apiSourceEn}</span>
          {apiFailed && (
            <span className="ml-2 text-[10px] opacity-80">{lang === 'ar' ? 'يتم استخدام أحداث محلية مجتمعية.' : 'Using local community events.'}</span>
          )}
        </div>

        {(stateError || svsError) && (
          <div className="mb-4 p-3 rounded-xl bg-[#5B2A2A]/30 border border-[#8B3A3A]/50 text-[#F4A3A3] text-sm">
            <div className="font-bold">{lang === 'ar' ? 'فشل جلب البيانات الخارجية:' : 'External data fetch failed:'}</div>
            <div className="text-[11px] mt-1">{stateError || svsError || c.error}</div>
            <span className="text-[10px] text-[#F4A3A3]/70 block mt-1">{c.networkError}</span>
          </div>
        )}

        {/* Add / Edit event form */}
        <div className="mb-6">
          <button
            type="button"
            onClick={() => {
              setShowAddForm(!showAddForm);
              if (!showAddForm) { setEditId(null); setFormName(''); setFormCategory(''); setFormBegin(''); setFormEnd(''); setFormEstimated(true); }
            }}
            className="px-4 py-2.5 bg-[#D6AE63]/20 text-[#D6AE63] border border-[#D6AE63]/30 rounded-xl text-sm hover:bg-[#D6AE63]/40 transition-colors"
          >
            {showAddForm ? 'إغلاق النموذج' : `+ ${c.addEventBtn}`}
          </button>

          {showAddForm && (
            <div className="mt-4 p-4 bg-[#151F2D]/40 border border-white/10 rounded-xl space-y-3">
              <form onSubmit={handleSubmit} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-[#929EAD] mb-1">{c.eventName}</label>
                    <input
                      type="text"
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                      placeholder="مثل: Hero Rally"
                      className="w-full ps-3 pe-3 py-2 bg-[#101722] border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-[#D6AE63]/70"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#929EAD] mb-1">{c.eventCategory}</label>
                    <input
                      type="text"
                      value={formCategory}
                      onChange={(e) => setFormCategory(e.target.value)}
                      placeholder="مثل: Rally / Monster / SVS"
                      className="w-full ps-3 pe-3 py-2 bg-[#101722] border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-[#D6AE63]/70"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-[#929EAD] mb-1">{c.eventStart}</label>
                    <input
                      type="datetime-local"
                      value={formBegin}
                      onChange={(e) => setFormBegin(e.target.value)}
                      className="w-full ps-3 pe-3 py-2 bg-[#101722] border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-[#D6AE63]/70"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#929EAD] mb-1">{c.eventEnd}</label>
                    <input
                      type="datetime-local"
                      value={formEnd}
                      onChange={(e) => setFormEnd(e.target.value)}
                      className="w-full ps-3 pe-3 py-2 bg-[#101722] border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-[#D6AE63]/70"
                    />
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formEstimated}
                    onChange={(e) => setFormEstimated(e.target.checked)}
                    className="rounded bg-[#101722] border-white/10 text-[#D6AE63] focus:ring-[#D6AE63]"
                  />
                  <label className="text-xs text-[#B9C4D1] cursor-pointer">{c.eventEstimated}</label>
                </div>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="px-4 py-2 bg-[#D6AE63] text-black font-bold rounded-lg hover:bg-[#EAD9A8] transition-colors"
                  >
                    {editId ? 'تعديل' : c.saveEvent}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddForm(false);
                      setEditId(null);
                      setFormName(''); setFormCategory(''); setFormBegin(''); setFormEnd(''); setFormEstimated(true);
                    }}
                    className="px-4 py-2 bg-white/10 text-[#B9C4D1] rounded-lg hover:bg-white/20 transition-colors"
                  >
                    {c.cancelEvent}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>

        {statusMsg && (
          <div className="mb-4 p-3 rounded-xl bg-[#1A3B1A]/30 border border-[#4A7C4A]/50 text-[#A3F4A3] text-sm">
            {statusMsg}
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
                      <div className="flex items-center gap-1">
                        <span className={`text-[10px] px-2 py-0.5 rounded ${ev.isEstimated ? 'bg-[#4A4A2A]/30 text-[#D6AE63]' : 'bg-[#1A3B1A]/30 text-[#4ADE80]'}`}>
                          {ev.isEstimated ? c.sourceEstimated : c.sourceConfirmed}
                        </span>
                        <span className={`text-[10px] px-2 py-0.5 rounded bg-white/10 text-[#7FB0BE]`}>
                          {ev.source === 'community' ? c.eventSourceCommunity : ev.source === 'local' ? c.eventSourceLocal : c.eventSourceApi}
                        </span>
                        {ev.source === 'local' && (
                          <div className="flex gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                const ue = userEvents.find((e) => e.id === ev.id);
                                if (ue) handleEdit(ue);
                              }}
                              className="text-[10px] text-[#7FB0BE] hover:text-white"
                            >
                              {c.editEvent}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                const ue = userEvents.find((e) => e.id === ev.id);
                                if (ue) deleteEvent(ue.id);
                              }}
                              className="text-[10px] text-[#F4A3A3] hover:text-white"
                            >
                              {c.deleteEvent}
                            </button>
                          </div>
                        )}
                      </div>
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

        {view === 'monthly' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-white text-lg">{c.monthlyView}</h3>
                <p className="text-[#929EAD] text-sm">{formatMonthYear(currentMonth, lang)}</p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1))}
                  className="text-[#7FB0BE] hover:text-white"
                  aria-label="previous month"
                >
                  ‹
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1))}
                  className="text-[#7FB0BE] hover:text-white"
                  aria-label="next month"
                >
                  ›
                </button>
              </div>
            </div>
            <div className="bg-[#101722] border border-white/5 rounded-xl overflow-hidden">
              <div className="grid grid-cols-7 text-[10px] font-bold text-[#929EAD] uppercase border-b border-white/5">
                {weekdayNames.map((w, i) => (
                  <div key={i} className="py-2 text-center">{w}</div>
                ))}
              </div>
              <div className="grid grid-cols-7">
                {getMonthDays(currentMonth.getFullYear(), currentMonth.getMonth()).map((day) => {
                  const dayTs = Math.floor(day.getTime() / 1000);
                  const dayEvents = eventsOnDay(allEvents, dayTs);
                  const isToday = day.toDateString() === new Date().toDateString();
                  const isPast = day < new Date(new Date().setHours(0, 0, 0, 0));
                  const isCurrentMonth = day.getMonth() === currentMonth.getMonth();
                  return (
                    <div
                      key={day.getTime()}
                      className={`aspect-square border-b border-r border-white/5 p-1 text-[10px] ${isCurrentMonth ? '' : 'text-[#4A5568]'}${isToday ? 'bg-[#D6AE63]/20' : ''}${isPast && isCurrentMonth ? 'text-[#4A5568]' : ''}`}
                    >
                      <div className={`flex items-center justify-between mb-1 ${isToday ? 'font-bold text-black' : 'text-white/60'}`}>
                        <span>{formatDay(day, lang)}</span>
                        {isToday && <span className="text-[9px]">●</span>}
                      </div>
                      <div className="space-y-0.5">
                        {dayEvents.slice(0, 3).map((ev) => (
                          <div
                            key={ev.id}
                            className={`text-[9px] px-1 py-0.5 rounded ${ev.isEstimated ? 'bg-[#4A4A2A]/30 text-[#D6AE63]' : 'bg-[#1A3B1A]/30 text-[#4ADE80]'}`}
                          >
                            {ev.name.length > 10 ? ev.name.slice(0, 10) + '…' : ev.name}
                          </div>
                        ))}
                        {dayEvents.length > 3 && (
                          <div className="text-[9px] text-[#929EAD]">+{dayEvents.length - 3}</div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            {allEvents.length === 0 && <p className="text-[#929EAD] text-sm py-4">{c.noEvents}</p>}
          </div>
        )}

        {view === 'weekly' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-white text-lg">{c.weeklyView}</h3>
                <p className="text-[#929EAD] text-sm">
                  {formatDay(getWeekDays(currentWeek)[0], lang)} – {formatDay(getWeekDays(currentWeek)[6], lang)}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setCurrentWeek(new Date(currentWeek.getTime() - 7 * 86400 * 1000))}
                  className="text-[#7FB0BE] hover:text-white"
                  aria-label="previous week"
                >
                  ‹
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentWeek(new Date(currentWeek.getTime() + 7 * 86400 * 1000))}
                  className="text-[#7FB0BE] hover:text-white"
                  aria-label="next week"
                >
                  ›
                </button>
              </div>
            </div>
            <div className="bg-[#101722] border border-white/5 rounded-xl overflow-hidden">
              <div className="grid grid-cols-7">
                {getWeekDays(currentWeek).map((day) => {
                  const dayTs = Math.floor(day.getTime() / 1000);
                  const dayEvents = eventsOnDay([...ongoingEvents, ...upcomingEvents], dayTs);
                  const isToday = day.toDateString() === new Date().toDateString();
                  return (
                    <div key={day.getTime()} className="border-r border-white/5 p-2">
                      <div className={`text-[10px] font-bold text-center mb-2 ${isToday ? 'text-[#D6AE63]' : 'text-white/60'}`}>
                        {formatDay(day, lang)}
                        {isToday && <span className="text-[9px] ml-1">●</span>}
                      </div>
                      <div className="space-y-1">
                        {dayEvents.length === 0 ? (
                          <p className="text-[10px] text-[#4A5568] text-center">{c.noEvents}</p>
                        ) : (
                          dayEvents.map((ev) => (
                            <div
                              key={ev.id}
                              className={`bg-[#151F2D]/40 border border-white/5 rounded-lg p-2 text-[10px] ${ev.beginTs <= now && ev.endTs > now ? 'border-[#4ADE80]/50' : ''}`}
                            >
                              <div className="font-bold text-white mb-0.5">{ev.name}</div>
                              <div className={`text-[9px] ${ev.beginTs <= now && ev.endTs > now ? 'text-[#4ADE80]' : 'text-[#D6AE63]'}`}>
                                {ev.beginTs <= now && ev.endTs > now ? c.ongoing : c.upcoming}
                              </div>
                              <div className="text-[#929EAD] text-[9px] mt-0.5">
                                {formatEventTime(ev.beginTs, lang)} – {formatEventTime(ev.endTs, lang)}
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {view === 'ended' && (
          <div className="space-y-3">
            <h3 className="font-bold text-white text-lg">{c.ended}</h3>
            {endedEvents.length === 0 ? (
              <p className="text-[#929EAD] text-sm py-4">{c.noEvents}</p>
            ) : (
              <div className="space-y-2">
                {endedEvents.map((ev) => (
                  <div key={ev.id} className="bg-[#151F2D]/50 border border-white/5 rounded-xl p-3">
                    <div className="flex items-center justify-between mb-2">
                      <div className="font-bold text-white text-sm">{ev.name}</div>
                      <span className="text-[10px] text-[#929EAD] bg-white/10 px-2 py-0.5 rounded">{c.ended}</span>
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

          {svsMatchup && (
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
          )}

          {svsScores && (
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

          {svsHistory?.svs && svsHistory.svs.length > 0 && (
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

          {!svsMatchup && !svsScores && !svsHistory?.svs?.length && (
            <p className="text-[#929EAD] text-sm">{c.noSvS}</p>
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
