// MOVAX GUIDE — Smart Calendar page.
// Fully free calendar system. No Frosty or paid API required.
// Uses local events (community-known + user-editable) persisted in localStorage.
// Tries free Whiteout Stats endpoints (state, SVS) and degrades gracefully.

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Calculator,
  Calendar as CalendarIcon,
  CalendarClock,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Info,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Shield,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import Layout from '../components/layout/Layout';
import ArcticCard from '../components/ui/ArcticCard';
import StatTile from '../components/ui/StatTile';
import ActionBadge from '../components/ui/ActionBadge';
import SectionHeading from '../components/ui/SectionHeading';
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
    kicker: 'الفعاليات والمقاطعة', subtitle: 'تقويم الفعاليات وحرب الولايات — نظام مجاني بالكامل مع حفظ محلي لأحداث تحالفك.',
    statePlaceholder: 'رقم المقاطعة (مثال: 4701)',
    refreshBtn: 'تحديث', refreshing: 'جارٍ التحديث…',
    noEvents: 'لا توجد فعاليات مطابقة.', noSvS: 'لا توجد بيانات SVS متاحة حاليًا لهذا المصدر.',
    monthlyView: 'شهري', weeklyView: 'أسبوعي', upcomingView: 'القادم',
    upcoming: 'القادم', ongoing: 'جاري الآن', ended: 'المنتهي',
    timeRemaining: 'الوقت المتبقي', startsIn: 'تبدأ بعد', endedAgo: 'انتهت منذ',
    category: 'الفئة', startTime: 'البداية', endTime: 'النهاية',
    preparationTips: 'نصائح الاستعداد',
    calculatorLink: 'فتح حاسبة التطوير', calculatorNote: 'خطّط لترقياتك قبل بداية الفعاليات الكبرى.',
    svsTitle: 'حرب الولايات (SVS)', svsMatchup: 'المباراة الحالية', svsSeason: 'الموسم', svsStage: 'المرحلة',
    svsState: 'دولتنا', svsOpponent: 'الخصم', svsScore: 'النقاط', svsHistory: 'سجل SVS',
    calendarFreeNote: 'مجاني بالكامل — بدون اشتراك أو مفتاح API.',
    calendarEstimatedNote: 'المواعيد المجتمعية تقديرية وليست إعلانًا رسميًا.',
    addEventBtn: 'إضافة حدث',
    closeFormBtn: 'إغلاق النموذج',
    editEvent: 'تعديل',
    deleteEvent: 'حذف',
    saveEvent: 'حفظ الحدث',
    updateEventBtn: 'حفظ التعديل',
    cancelEvent: 'إلغاء',
    eventName: 'اسم الحدث',
    eventCategory: 'الفئة',
    eventStart: 'وقت البداية',
    eventEnd: 'وقت النهاية',
    eventEstimated: 'الموعد تقديري (غير مؤكد)',
    eventSourceCommunity: 'مجتمعي',
    eventSourceLocal: 'محلي',
    eventSourceApi: 'API مجاني',
    sourceConfirmed: 'مؤكد',
    sourceEstimated: 'تقديري',
    eventAdded: 'تم إضافة الحدث محليًا.',
    eventUpdated: 'تم تحديث الحدث.',
    eventDeleted: 'تم حذف الحدث.',
    localStorageNote: 'الأحداث المضافة تُحفظ بأمان داخل متصفحك فقط.',
    searchPh: 'ابحث في الأحداث…',
    allCats: 'الكل',
    localModeTitle: 'وضع العمل المحلي نشط',
    localModeDesc: 'المصدر الخارجي غير متصل حاليًا؛ تُعرض الأحداث المجتمعية وأحداثك المحفوظة محليًا بشكل طبيعي.',
  },
  en: {
    title: 'Smart Calendar', titleEn: 'التقويم الذكي',
    kicker: 'Events & State', subtitle: 'Events and SVS calendar — completely free with local storage for your alliance schedule.',
    statePlaceholder: 'State ID (e.g. 4701)',
    refreshBtn: 'Refresh', refreshing: 'Refreshing…',
    noEvents: 'No matching events found.', noSvS: 'No SVS data available from the external source right now.',
    monthlyView: 'Monthly', weeklyView: 'Weekly', upcomingView: 'Upcoming',
    upcoming: 'Upcoming', ongoing: 'Ongoing', ended: 'Ended',
    timeRemaining: 'Time Remaining', startsIn: 'Starts in', endedAgo: 'Ended',
    category: 'Category', startTime: 'Start', endTime: 'End',
    preparationTips: 'Preparation Tips',
    calculatorLink: 'Open Upgrade Calculator', calculatorNote: 'Plan upgrades before major events begin.',
    svsTitle: 'State vs State (SVS)', svsMatchup: 'Current Matchup', svsSeason: 'Season', svsStage: 'Stage',
    svsState: 'Our State', svsOpponent: 'Opponent', svsScore: 'Score', svsHistory: 'SVS History',
    calendarFreeNote: 'Completely free — no subscription or API key needed.',
    calendarEstimatedNote: 'Community dates are estimated, not official API schedules.',
    addEventBtn: 'Add Event',
    closeFormBtn: 'Close form',
    editEvent: 'Edit',
    deleteEvent: 'Delete',
    saveEvent: 'Save event',
    updateEventBtn: 'Save changes',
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
    eventAdded: 'Event added locally.',
    eventUpdated: 'Event updated.',
    eventDeleted: 'Event deleted.',
    localStorageNote: 'Custom events are safely saved in your browser only.',
    searchPh: 'Search events…',
    allCats: 'All',
    localModeTitle: 'Local schedule mode active',
    localModeDesc: 'External live stats source is currently unavailable; community schedules and your local events continue working normally.',
  },
};

function getTipsForEvent(name: string, lang: Lang) {
  const lower = name.toLowerCase();
  const tips: Array<{ type: 'certain' | 'community' | 'movax'; text: string }> = [];

  if (lower.includes('rally') || lower.includes('hero rally')) {
    tips.push({ type: 'community', text: lang === 'ar' ? 'احفظ التسريعات لاستخدامها في جمع النقاط أثناء rally الأبطال.' : 'Save speedups for hero rally point collection.' });
    tips.push({ type: 'movax', text: lang === 'ar' ? 'استخدم حاسبة التطوير لتحديد مدة تحسين المباني قبل الحدث.' : 'Use Upgrade Calculator to plan building improvements before the event.' });
  }
  if (lower.includes('bear') || lower.includes('dragon') || lower.includes('monster')) {
    tips.push({ type: 'community', text: lang === 'ar' ? 'جهّز القوات والتسريعات لصيد الوحوش.' : 'Prepare troops and speedups for monster hunting.' });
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
    if (days > 0) return `${c.startsIn} ${days}${lang === 'ar' ? ' يوم' : 'd'} ${hours}${lang === 'ar' ? ' ساعة' : 'h'}`;
    if (hours > 0) return `${c.startsIn} ${hours}${lang === 'ar' ? ' ساعة' : 'h'} ${minutes}${lang === 'ar' ? ' دقيقة' : 'm'}`;
    return `${c.startsIn} ${minutes}${lang === 'ar' ? ' دقيقة' : 'm'}`;
  } else if (now < endTs) {
    const diff = endTs - now;
    const days = Math.floor(diff / 86400);
    const hours = Math.floor((diff % 86400) / 3600);
    const minutes = Math.floor((diff % 3600) / 60);
    if (days > 0) return `${c.timeRemaining} ${days}${lang === 'ar' ? ' يوم' : 'd'} ${hours}${lang === 'ar' ? ' ساعة' : 'h'}`;
    if (hours > 0) return `${c.timeRemaining} ${hours}${lang === 'ar' ? ' ساعة' : 'h'} ${minutes}${lang === 'ar' ? ' دقيقة' : 'm'}`;
    return `${c.timeRemaining} ${minutes}${lang === 'ar' ? ' دقيقة' : 'm'}`;
  }
  return c.endedAgo;
}

export function formatEventTime(ts: number, lang: Lang): string {
  if (!ts) return '—';
  try {
    const egyptTs = ts * 1000 + EGYPT_OFFSET * 3600 * 1000;
    const d = new Date(egyptTs);
    return d.toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-US', {
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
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
  const ar = lang === 'ar';
  const c = COPY[lang];
  const Crumb = ar ? ChevronLeft : ChevronRight;
  const PrevIcon = ar ? ChevronRight : ChevronLeft;
  const NextIcon = ar ? ChevronLeft : ChevronRight;

  const [searchParams, setSearchParams] = useSearchParams();
  const stateIdFromUrl = searchParams.get('state');
  const parsedUrlState = stateIdFromUrl ? Number(stateIdFromUrl) : NaN;
  const stateId = Number.isFinite(parsedUrlState) && parsedUrlState > 0 ? parsedUrlState : DEFAULT_STATE_ID;

  const [stateInput, setStateInput] = useState(String(stateId));
  const [view, setView] = useState<'monthly' | 'weekly' | 'upcoming' | 'ended'>('upcoming');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const [userEvents, setUserEvents] = useState<UserEvent[]>(() => loadUserEvents());

  useEffect(() => {
    saveUserEvents(userEvents);
  }, [userEvents]);

  useEffect(() => {
    setStateInput(String(stateId));
  }, [stateId]);

  const { data: stateData, loading: stateLoading, error: stateError, refetch: refetchState } = useStateData(stateId, { cacheTtlMs: 300_000 });
  const { data: svsData, loading: svsLoading, error: svsError, refetch: refetchSvs } = useSvS(stateId, { cacheTtlMs: 300_000 });
  const { data: svsScoresData, refetch: refetchScores } = useSvSScores(stateId, { cacheTtlMs: 300_000 });
  const { data: svsHistoryData, refetch: refetchHistory } = useSvSHistory(stateId, { cacheTtlMs: 300_000 });

  const apiFailed = Boolean(stateError || svsError);

  const handleStateRefresh = () => {
    const next = Number(stateInput.trim());
    if (Number.isFinite(next) && next > 0 && next !== stateId) {
      setSearchParams({ state: String(next) });
    } else {
      void refetchState({ skipCache: true });
      void refetchSvs({ skipCache: true });
      void refetchScores({ skipCache: true });
      void refetchHistory({ skipCache: true });
    }
  };

  const svsMatchup = svsData as { season: number; stage: string; state: { kid: number; name?: string | null }; opponent: { kid: number; name?: string | null } } | null;
  const svsScores = svsScoresData as { season: number; stage: string; state: number; opponent: number; score: number; opponent_score: number; days: Array<{ day: number; name: string; status: string; begin_ts: number; end_ts: number; state_score: number; opponent_score: number }> } | null;
  const svsHistory = svsHistoryData as { svs?: Array<{ season: number; date: string; ts: number; opponent: number; prep: string; castle: string | null; result: string; pending: boolean; prep_score: number | null; opponent_prep_score: number | null; prep_days: Array<{ day: number; name: string; status: string; begin_ts: number; end_ts: number }> }> } | null;

  const flashStatus = useCallback((msg: string) => {
    setStatusMsg(msg);
    window.setTimeout(() => setStatusMsg(null), 2600);
  }, []);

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
    flashStatus(c.eventAdded);
    setShowAddForm(false);
  }, [c.eventAdded, flashStatus]);

  const updateEvent = useCallback((id: string, changes: Partial<Pick<UserEvent, 'name' | 'category' | 'beginTs' | 'endTs' | 'isEstimated'>>) => {
    setUserEvents((prev) => {
      const next = prev.map((e) => (e.id === id ? { ...e, ...changes } : e));
      saveUserEvents(next);
      return next;
    });
    flashStatus(c.eventUpdated);
    setEditId(null);
    setShowAddForm(false);
  }, [c.eventUpdated, flashStatus]);

  const deleteEvent = useCallback((id: string) => {
    setUserEvents((prev) => {
      const next = prev.filter((e) => e.id !== id);
      saveUserEvents(next);
      return next;
    });
    flashStatus(c.eventDeleted);
    if (editId === id) setEditId(null);
  }, [c.eventDeleted, editId, flashStatus]);

  const communityEvents: CalendarEvent[] = useMemo(() => {
    return buildCommunityEvents().map((ev) => ({
      ...ev,
      id: `community-${ev.name.replace(/[^a-zA-Z0-9]/g, '_')}-${ev.beginTs}`,
    }));
  }, []);

  const userCalendarEvents: CalendarEvent[] = useMemo(
    () =>
      userEvents.map((ev) => ({
        id: ev.id,
        name: ev.name,
        category: ev.category,
        beginTs: ev.beginTs,
        endTs: ev.endTs,
        source: 'local' as const,
        isEstimated: ev.isEstimated,
      })),
    [userEvents]
  );

  const svsEvents: CalendarEvent[] = useMemo(() => {
    if (!svsScores?.days) return [];
    return svsScores.days.map((day) => ({
      id: `svs-${svsScores.season}-day-${day.day}`,
      name: `SVS ${c.svsState} Day ${day.name}`,
      category: 'SVS',
      beginTs: day.begin_ts,
      endTs: day.end_ts,
      source: 'api' as const,
      isEstimated: false,
    }));
  }, [svsScores, c.svsState]);

  const allEvents = useMemo(
    () => [...communityEvents, ...userCalendarEvents, ...svsEvents].sort((a, b) => a.beginTs - b.beginTs),
    [communityEvents, userCalendarEvents, svsEvents]
  );

  const categories = useMemo(
    () => Array.from(new Set(allEvents.map((e) => e.category).filter(Boolean))),
    [allEvents]
  );

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLocaleLowerCase('ar');
    return allEvents.filter((e) => {
      if (categoryFilter !== 'all' && e.category !== categoryFilter) return false;
      if (q && !e.name.toLocaleLowerCase('ar').includes(q) && !e.category.toLocaleLowerCase('ar').includes(q)) return false;
      return true;
    });
  }, [allEvents, categoryFilter, searchQuery]);

  const now = Date.now() / 1000;
  const upcomingEvents = filteredEvents.filter((e) => e.beginTs > now);
  const ongoingEvents = filteredEvents.filter((e) => e.beginTs <= now && e.endTs > now);
  const endedEvents = filteredEvents.filter((e) => e.endTs <= now);

  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [currentWeek, setCurrentWeek] = useState(new Date());

  // Aligned strictly with Date.getDay() === 0 (Sunday)
  const weekdayNames = ar
    ? ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت']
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
    const d = new Date(start);
    while (d <= last || d.getDay() !== 0) {
      days.push(new Date(d));
      d.setDate(d.getDate() + 1);
      if (d > last && d.getDay() === 0) break;
    }
    return days;
  }

  function getWeekDays(date: Date): Date[] {
    const day = new Date(date);
    day.setDate(day.getDate() - day.getDay());
    const days: Date[] = [];
    for (let i = 0; i < 7; i++) {
      days.push(new Date(day));
      day.setDate(day.getDate() + 1);
    }
    return days;
  }

  const formatDay = (date: Date) => date.toLocaleDateString(ar ? 'ar-EG' : 'en-US', { day: 'numeric' });
  const formatMonthYear = (date: Date) => date.toLocaleDateString(ar ? 'ar-EG' : 'en-US', { month: 'long', year: 'numeric' });

  // Form state
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState('');
  const [formBegin, setFormBegin] = useState('');
  const [formEnd, setFormEnd] = useState('');
  const [formEstimated, setFormEstimated] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const beginTs = Math.floor(new Date(formBegin).getTime() / 1000);
    const endTs = Math.floor(new Date(formEnd).getTime() / 1000);
    if (!formName.trim() || !formCategory.trim() || !formBegin || !formEnd || !Number.isFinite(beginTs) || !Number.isFinite(endTs) || endTs <= beginTs) {
      setFormError(ar ? 'يرجى تعبئة جميع الحقول والتأكد أن وقت النهاية بعد البداية.' : 'Fill all fields and ensure end time is after start time.');
      return;
    }
    setFormError(null);
    if (editId) {
      updateEvent(editId, { name: formName.trim(), category: formCategory.trim(), beginTs, endTs, isEstimated: formEstimated });
    } else {
      addEvent({ name: formName.trim(), category: formCategory.trim(), beginTs, endTs, isEstimated: formEstimated });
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
    setFormError(null);
    setFormName(ev.name);
    setFormCategory(ev.category);
    setFormBegin(new Date(ev.beginTs * 1000).toISOString().slice(0, 16));
    setFormEnd(new Date(ev.endTs * 1000).toISOString().slice(0, 16));
    setFormEstimated(ev.isEstimated);
  };

  const viewItems: Array<{ key: 'upcoming' | 'monthly' | 'weekly' | 'ended'; label: string }> = [
    { key: 'upcoming', label: c.upcomingView },
    { key: 'monthly', label: c.monthlyView },
    { key: 'weekly', label: c.weeklyView },
    { key: 'ended', label: c.ended },
  ];

  const todayIso = new Date().toDateString();

  return (
    <Layout>
      {/* Breadcrumb */}
      <nav className="mb-4 flex items-center gap-1.5 text-xs text-[#7A8FA9]" aria-label={ar ? 'مسار التصفح' : 'Breadcrumb'}>
        <Link to="/" className="hover:text-[#F2F6FB] transition-colors">{t('home')}</Link>
        <Crumb className="w-3.5 h-3.5 text-[#5D718C]" />
        <span className="text-emerald-300 font-semibold">{c.title}</span>
      </nav>

      {/* Command Header */}
      <ArcticCard variant="cyan" hudCorners className="p-6 md:p-8 mb-6 relative overflow-hidden">
        <div
          className="absolute -top-24 -end-16 w-72 h-72 rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(52,211,153,0.14) 0%, transparent 70%)' }}
          aria-hidden
        />
        <div className="relative flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <ActionBadge tone="emerald">
                <CalendarClock className="w-3 h-3" />
                {c.kicker}
              </ActionBadge>
              <ActionBadge tone="slate" className="tabular-nums">
                #{stateId}
              </ActionBadge>
            </div>
            <h1 className="font-heading font-extrabold text-3xl md:text-4xl text-white tracking-tight">
              {c.title}
            </h1>
            <p className="text-xs md:text-sm text-[#93A5BD] max-w-2xl leading-6">{c.subtitle}</p>
            <p className="text-[11px] text-[#7A8FA9]">
              {c.calendarFreeNote} · {c.localStorageNote}
            </p>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
            <input
              type="number"
              value={stateInput}
              onChange={(e) => setStateInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') handleStateRefresh(); }}
              placeholder={c.statePlaceholder}
              aria-label={c.statePlaceholder}
              className="w-full sm:w-44 px-3 py-2.5 bg-[#070C16] border border-white/[0.1] rounded-xl text-sm text-white tabular-nums placeholder:text-[#5D718C] focus:outline-none focus:border-[#55C8D9]/60"
            />
            <button
              type="button"
              onClick={handleStateRefresh}
              disabled={stateLoading || svsLoading}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-l from-[#B8934A] to-[#D6AE63] text-[#080E18] font-bold text-xs md:text-sm hover:brightness-105 transition-all disabled:opacity-50 shrink-0"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${stateLoading || svsLoading ? 'animate-spin' : ''}`} />
              {stateLoading || svsLoading ? c.refreshing : c.refreshBtn}
            </button>
          </div>
        </div>
      </ArcticCard>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-6">
        <StatTile icon={CalendarDays} label={c.upcoming} value={upcomingEvents.length} accent="cyan" />
        <StatTile icon={Clock} label={c.ongoing} value={ongoingEvents.length} accent="emerald" />
        <StatTile icon={Sparkles} label={ar ? 'أحداثك المحلية' : 'Local Events'} value={userEvents.length} accent="gold" />
        <StatTile icon={Shield} label={ar ? 'المقاطعة' : 'State'} value={`#${stateId}`} accent="amber" />
      </div>

      {/* Live State Summary OR Calm Local Mode Notice (no scary red error banners) */}
      {stateData ? (
        <ArcticCard className="p-4 mb-5 flex flex-wrap items-center gap-3 text-xs md:text-sm">
          <ActionBadge tone="emerald">#{stateData.kid}</ActionBadge>
          <span className="font-bold text-white">{stateData.name}</span>
          <span className="text-[#93A5BD] tabular-nums">· {formatNumber(stateData.player_count ?? 0)} {ar ? 'لاعب' : 'players'}</span>
          {stateData.age_days != null && (
            <span className="text-[#93A5BD] tabular-nums">· {ar ? `${stateData.age_days} يوم` : `${stateData.age_days} days`}</span>
          )}
        </ArcticCard>
      ) : apiFailed ? (
        <ArcticCard variant="subtle" className="p-4 mb-5 flex items-start gap-3 border-[#55C8D9]/20">
          <Info className="w-4 h-4 text-[#55C8D9] shrink-0 mt-0.5" />
          <div className="text-xs leading-5">
            <p className="font-bold text-[#DCE8F5]">{c.localModeTitle}</p>
            <p className="text-[#8195B0] mt-0.5">{c.localModeDesc}</p>
          </div>
        </ArcticCard>
      ) : null}

      {statusMsg && (
        <div className="mb-4 rounded-xl bg-emerald-500/12 border border-emerald-400/30 px-4 py-2.5 text-xs font-semibold text-emerald-200 inline-flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-400" />
          {statusMsg}
        </div>
      )}

      {/* Controls: Add Event + View Switch + Search + Category Filter */}
      <ArcticCard className="p-4 md:p-5 mb-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex flex-wrap rounded-xl bg-[#070C16] border border-white/[0.08] p-1 gap-1">
            {viewItems.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setView(item.key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  view === item.key
                    ? 'bg-[#55C8D9]/18 text-[#9AE6F2] border border-[#55C8D9]/35'
                    : 'text-[#8195B0] hover:text-white border border-transparent'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              const next = !showAddForm;
              setShowAddForm(next);
              setFormError(null);
              if (next) {
                setEditId(null);
                setFormName('');
                setFormCategory('');
                setFormBegin('');
                setFormEnd('');
                setFormEstimated(true);
              }
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#D6AE63]/14 text-[#EED9A3] border border-[#D6AE63]/35 text-xs font-bold hover:bg-[#D6AE63]/22 transition-colors"
          >
            {showAddForm ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
            {showAddForm ? c.closeFormBtn : c.addEventBtn}
          </button>
        </div>

        {/* Search & Category Chips */}
        <div className="flex flex-col md:flex-row gap-3 md:items-center pt-3 border-t border-white/[0.06]">
          <div className="relative md:w-72">
            <Search className="w-4 h-4 absolute top-1/2 -translate-y-1/2 start-3 text-[#6D829E] pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={c.searchPh}
              className="w-full ps-9 pe-8 py-2 rounded-xl bg-[#070C16] border border-white/[0.08] text-xs text-white placeholder:text-[#5D718C] focus:outline-none focus:border-[#55C8D9]/60"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label={ar ? 'مسح' : 'Clear'}
                className="absolute top-1/2 -translate-y-1/2 end-2.5 text-[#7A8FA9] hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setCategoryFilter('all')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
                categoryFilter === 'all' ? 'bg-[#D6AE63] text-[#05080F] border-[#D6AE63]' : 'bg-[#070C16] text-[#93A5BD] border-white/[0.06] hover:text-white'
              }`}
            >
              {c.allCats}
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
                  categoryFilter === cat ? 'bg-[#D6AE63] text-[#05080F] border-[#D6AE63]' : 'bg-[#070C16] text-[#93A5BD] border-white/[0.06] hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Add / Edit Form */}
        {showAddForm && (
          <form onSubmit={handleSubmit} className="pt-4 border-t border-white/[0.07] space-y-3">
            {formError && (
              <p className="text-xs text-rose-300 bg-rose-500/10 border border-rose-400/25 rounded-lg px-3 py-2">{formError}</p>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block">
                <span className="block text-[11px] font-semibold text-[#93A5BD] mb-1">{c.eventName}</span>
                <input
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="Hero Rally"
                  className="w-full px-3 py-2 bg-[#070C16] border border-white/[0.1] rounded-xl text-sm text-white focus:outline-none focus:border-[#55C8D9]/60"
                />
              </label>
              <label className="block">
                <span className="block text-[11px] font-semibold text-[#93A5BD] mb-1">{c.eventCategory}</span>
                <input
                  type="text"
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value)}
                  placeholder="Rally / Monster / SVS"
                  className="w-full px-3 py-2 bg-[#070C16] border border-white/[0.1] rounded-xl text-sm text-white focus:outline-none focus:border-[#55C8D9]/60"
                />
              </label>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block">
                <span className="block text-[11px] font-semibold text-[#93A5BD] mb-1">{c.eventStart}</span>
                <input
                  type="datetime-local"
                  value={formBegin}
                  onChange={(e) => setFormBegin(e.target.value)}
                  className="w-full px-3 py-2 bg-[#070C16] border border-white/[0.1] rounded-xl text-sm text-white focus:outline-none focus:border-[#55C8D9]/60"
                />
              </label>
              <label className="block">
                <span className="block text-[11px] font-semibold text-[#93A5BD] mb-1">{c.eventEnd}</span>
                <input
                  type="datetime-local"
                  value={formEnd}
                  onChange={(e) => setFormEnd(e.target.value)}
                  className="w-full px-3 py-2 bg-[#070C16] border border-white/[0.1] rounded-xl text-sm text-white focus:outline-none focus:border-[#55C8D9]/60"
                />
              </label>
            </div>
            <label className="inline-flex items-center gap-2 text-xs text-[#C8D5E6] cursor-pointer">
              <input
                type="checkbox"
                checked={formEstimated}
                onChange={(e) => setFormEstimated(e.target.checked)}
                className="w-4 h-4 accent-[#D6AE63]"
              />
              {c.eventEstimated}
            </label>
            <div className="flex gap-2">
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-gradient-to-l from-[#B8934A] to-[#D6AE63] text-[#080E18] font-bold text-xs hover:brightness-105"
              >
                {editId ? c.updateEventBtn : c.saveEvent}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowAddForm(false);
                  setEditId(null);
                  setFormError(null);
                }}
                className="px-4 py-2 rounded-xl bg-white/[0.06] text-[#C8D5E6] text-xs font-semibold hover:bg-white/10"
              >
                {c.cancelEvent}
              </button>
            </div>
          </form>
        )}
      </ArcticCard>

      {/* Upcoming View */}
      {view === 'upcoming' && (
        <section className="mb-7 space-y-4">
          {ongoingEvents.length > 0 && (
            <div className="space-y-3">
              <SectionHeading kicker={ar ? 'نشط الآن' : 'Active Now'} title={c.ongoing} />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {ongoingEvents.map((ev) => (
                  <EventCard key={ev.id} ev={ev} c={c} lang={lang} ongoing userEvents={userEvents} onEdit={handleEdit} onDelete={deleteEvent} />
                ))}
              </div>
            </div>
          )}

          <SectionHeading
            kicker={ar ? 'الجدول القادم' : 'Schedule'}
            title={`${c.upcoming} (${upcomingEvents.length})`}
            subtitle={c.calendarEstimatedNote}
          />
          {upcomingEvents.length === 0 ? (
            <ArcticCard variant="subtle" className="p-10 text-center text-sm text-[#8195B0]">{c.noEvents}</ArcticCard>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {upcomingEvents.map((ev) => (
                <EventCard key={ev.id} ev={ev} c={c} lang={lang} userEvents={userEvents} onEdit={handleEdit} onDelete={deleteEvent} />
              ))}
            </div>
          )}
        </section>
      )}

      {/* Monthly View */}
      {view === 'monthly' && (
        <ArcticCard className="p-4 md:p-6 mb-7 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-heading font-bold text-lg text-white flex items-center gap-2">
                <CalendarIcon className="w-4 h-4 text-[#55C8D9]" />
                {formatMonthYear(currentMonth)}
              </h2>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1))}
                aria-label="previous month"
                className="p-2 rounded-lg bg-[#070C16] border border-white/[0.08] text-[#93A5BD] hover:text-white"
              >
                <PrevIcon className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1))}
                aria-label="next month"
                className="p-2 rounded-lg bg-[#070C16] border border-white/[0.08] text-[#93A5BD] hover:text-white"
              >
                <NextIcon className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-white/[0.07]">
            <div className="min-w-[600px]">
              <div className="grid grid-cols-7 bg-[#070C16] text-[10.5px] font-bold text-[#93A5BD] border-b border-white/[0.07]">
                {weekdayNames.map((w, i) => (
                  <div key={i} className="py-2.5 text-center">{w}</div>
                ))}
              </div>
              <div className="grid grid-cols-7">
                {getMonthDays(currentMonth.getFullYear(), currentMonth.getMonth()).map((day) => {
                  const dayTs = Math.floor(day.getTime() / 1000);
                  const dayEvents = eventsOnDay(filteredEvents, dayTs);
                  const isToday = day.toDateString() === todayIso;
                  const isCurrentMonth = day.getMonth() === currentMonth.getMonth();
                  return (
                    <div
                      key={day.getTime()}
                      className={`min-h-[82px] border-b border-e border-white/[0.05] p-1.5 text-[10px] ${
                        isToday ? 'bg-[#D6AE63]/14' : isCurrentMonth ? 'bg-transparent' : 'bg-[#060A13]/60 opacity-50'
                      }`}
                    >
                      <div className={`flex items-center justify-between mb-1 tabular-nums ${isToday ? 'font-extrabold text-[#EED9A3]' : 'text-[#93A5BD]'}`}>
                        <span>{formatDay(day)}</span>
                        {isToday && <span className="w-1.5 h-1.5 rounded-full bg-[#D6AE63]" aria-hidden />}
                      </div>
                      <div className="space-y-0.5">
                        {dayEvents.slice(0, 2).map((ev) => (
                          <div
                            key={ev.id}
                            title={ev.name}
                            className={`text-[9.5px] px-1.5 py-0.5 rounded truncate font-semibold ${
                              ev.source === 'local'
                                ? 'bg-emerald-500/20 text-emerald-200'
                                : ev.isEstimated
                                  ? 'bg-[#D6AE63]/18 text-[#EED9A3]'
                                  : 'bg-[#55C8D9]/20 text-[#9AE6F2]'
                            }`}
                          >
                            {ev.name}
                          </div>
                        ))}
                        {dayEvents.length > 2 && (
                          <div className="text-[9px] text-[#7A8FA9] px-1 tabular-nums">+{dayEvents.length - 2}</div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </ArcticCard>
      )}

      {/* Weekly View */}
      {view === 'weekly' && (
        <ArcticCard className="p-4 md:p-6 mb-7 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-heading font-bold text-lg text-white tabular-nums">
              {formatDay(getWeekDays(currentWeek)[0]!)} – {formatDay(getWeekDays(currentWeek)[6]!)}
            </h2>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCurrentWeek(new Date(currentWeek.getTime() - 7 * 86400 * 1000))}
                aria-label="previous week"
                className="p-2 rounded-lg bg-[#070C16] border border-white/[0.08] text-[#93A5BD] hover:text-white"
              >
                <PrevIcon className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setCurrentWeek(new Date(currentWeek.getTime() + 7 * 86400 * 1000))}
                aria-label="next week"
                className="p-2 rounded-lg bg-[#070C16] border border-white/[0.08] text-[#93A5BD] hover:text-white"
              >
                <NextIcon className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-2.5">
            {getWeekDays(currentWeek).map((day) => {
              const dayTs = Math.floor(day.getTime() / 1000);
              const dayEvents = eventsOnDay([...ongoingEvents, ...upcomingEvents], dayTs);
              const isToday = day.toDateString() === todayIso;
              return (
                <div
                  key={day.getTime()}
                  className={`rounded-xl border p-3 space-y-2 ${
                    isToday ? 'bg-[#D6AE63]/10 border-[#D6AE63]/40' : 'bg-[#070C16]/75 border-white/[0.06]'
                  }`}
                >
                  <div className={`text-xs font-bold tabular-nums flex items-center justify-between ${isToday ? 'text-[#EED9A3]' : 'text-[#93A5BD]'}`}>
                    <span>{weekdayNames[day.getDay()]}</span>
                    <span>{formatDay(day)}</span>
                  </div>
                  {dayEvents.length === 0 ? (
                    <p className="text-[10.5px] text-[#5D718C]">{c.noEvents}</p>
                  ) : (
                    <div className="space-y-1.5">
                      {dayEvents.map((ev) => (
                        <div key={ev.id} className="rounded-lg bg-[#0D1626] border border-white/[0.07] p-2 text-[11px]">
                          <p className="font-bold text-white truncate">{ev.name}</p>
                          <p className="text-[10px] text-[#55C8D9] mt-0.5 tabular-nums">{ev.category}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </ArcticCard>
      )}

      {/* Ended View */}
      {view === 'ended' && (
        <section className="mb-7 space-y-3">
          <SectionHeading kicker={ar ? 'الأحداث المنتهية' : 'Ended Events'} title={c.ended} />
          {endedEvents.length === 0 ? (
            <ArcticCard variant="subtle" className="p-8 text-center text-sm text-[#8195B0]">{c.noEvents}</ArcticCard>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {endedEvents.map((ev) => (
                <EventCard key={ev.id} ev={ev} c={c} lang={lang} userEvents={userEvents} onEdit={handleEdit} onDelete={deleteEvent} />
              ))}
            </div>
          )}
        </section>
      )}

      {/* SvS Section */}
      <ArcticCard className="p-5 md:p-6 mb-6 space-y-4">
        <SectionHeading kicker="SvS Telemetry" title={c.svsTitle} />

        {svsMatchup && (
          <div className="grid grid-cols-3 gap-3 rounded-xl bg-[#070C16]/75 border border-white/[0.07] p-4 text-center">
            <div>
              <p className="text-[10.5px] text-[#55C8D9]">{c.svsState}</p>
              <p className="font-heading font-bold text-lg text-white tabular-nums">#{svsMatchup.state.kid}</p>
            </div>
            <div>
              <p className="text-[10.5px] text-[#D6AE63]">{c.svsSeason}</p>
              <p className="font-heading font-bold text-lg text-[#EED9A3] tabular-nums">#{svsMatchup.season}</p>
              <p className="text-[10.5px] text-[#8195B0]">{svsMatchup.stage}</p>
            </div>
            <div>
              <p className="text-[10.5px] text-[#55C8D9]">{c.svsOpponent}</p>
              <p className="font-heading font-bold text-lg text-white tabular-nums">#{svsMatchup.opponent.kid}</p>
            </div>
          </div>
        )}

        {svsScores && (
          <div className="rounded-xl bg-[#070C16]/75 border border-white/[0.07] p-4 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-[#0D1626] p-3">
                <p className="text-[10.5px] text-[#55C8D9]">{c.svsState}</p>
                <p className="font-heading font-bold text-xl text-white tabular-nums">{formatNumber(svsScores.score)}</p>
              </div>
              <div className="rounded-lg bg-[#0D1626] p-3">
                <p className="text-[10.5px] text-[#D6AE63]">{c.svsOpponent}</p>
                <p className="font-heading font-bold text-xl text-white tabular-nums">{formatNumber(svsScores.opponent_score)}</p>
              </div>
            </div>
            <div className="divide-y divide-white/[0.05] text-xs">
              {svsScores.days.map((day) => (
                <div key={day.day} className="py-2 flex items-center justify-between gap-2 text-[#C8D5E6]">
                  <span>Day {day.name}</span>
                  <span className="tabular-nums" dir="ltr">{formatNumber(day.state_score)} - {formatNumber(day.opponent_score)}</span>
                  <ActionBadge tone="slate" className="text-[10px]">{day.status}</ActionBadge>
                </div>
              ))}
            </div>
          </div>
        )}

        {svsHistory?.svs && svsHistory.svs.length > 0 && (
          <div className="rounded-xl bg-[#070C16]/75 border border-white/[0.07] p-4 divide-y divide-white/[0.05] text-xs">
            {svsHistory.svs.slice(0, 5).map((s) => (
              <div key={s.ts} className="py-2 flex items-center justify-between gap-2 text-[#C8D5E6]">
                <span className="tabular-nums">{s.date}</span>
                <span>{s.prep} · {s.castle ?? '—'}</span>
              </div>
            ))}
          </div>
        )}

        {!svsMatchup && !svsScores && !svsHistory?.svs?.length && (
          <p className="text-xs text-[#8195B0]">{c.noSvS}</p>
        )}
      </ArcticCard>

      {/* Calculator Link Callout (React Router Link, no reload) */}
      <ArcticCard variant="gold" className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <span className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-[#D6AE63]/15 border border-[#D6AE63]/35 text-[#EED9A3] shrink-0">
            <Calculator className="w-5 h-5" />
          </span>
          <div>
            <p className="font-heading font-bold text-base text-white">{c.calculatorLink}</p>
            <p className="text-xs text-[#93A5BD]">{c.calculatorNote}</p>
          </div>
        </div>
        <Link
          to="/calculator"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-[#B8934A] to-[#D6AE63] px-5 py-2.5 text-xs md:text-sm font-bold text-[#080E18] hover:brightness-105 shrink-0"
        >
          {c.calculatorLink}
        </Link>
      </ArcticCard>
    </Layout>
  );
}

interface EventCardProps {
  ev: CalendarEvent;
  c: (typeof COPY)[Lang];
  lang: Lang;
  ongoing?: boolean;
  userEvents: UserEvent[];
  onEdit: (ev: UserEvent) => void;
  onDelete: (id: string) => void;
}

function EventCard({ ev, c, lang, ongoing, userEvents, onEdit, onDelete }: EventCardProps) {
  return (
    <ArcticCard className={`p-4 md:p-5 space-y-3 ${ongoing ? 'border-emerald-400/40' : ''}`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="font-heading font-bold text-base text-white truncate">{ev.name}</h3>
          <p className="text-[11px] text-[#55C8D9] mt-0.5">{ev.category}</p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <ActionBadge tone={ev.isEstimated ? 'amber' : 'emerald'} className="text-[10px] px-2 py-0">
            {ev.isEstimated ? c.sourceEstimated : c.sourceConfirmed}
          </ActionBadge>
          <ActionBadge tone={ev.source === 'local' ? 'emerald' : 'cyan'} className="text-[10px] px-2 py-0">
            {ev.source === 'community' ? c.eventSourceCommunity : ev.source === 'local' ? c.eventSourceLocal : c.eventSourceApi}
          </ActionBadge>
          {ev.source === 'local' && (
            <span className="inline-flex items-center gap-1 ms-1">
              <button
                type="button"
                aria-label={c.editEvent}
                onClick={() => {
                  const ue = userEvents.find((e) => e.id === ev.id);
                  if (ue) onEdit(ue);
                }}
                className="p-1 rounded-lg text-[#9AE6F2] hover:bg-[#55C8D9]/15"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                aria-label={c.deleteEvent}
                onClick={() => onDelete(ev.id)}
                className="p-1 rounded-lg text-rose-300 hover:bg-rose-500/15"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </span>
          )}
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-2 text-[11.5px] bg-[#070C16]/75 border border-white/[0.05] rounded-xl p-3">
        <div>
          <dt className="text-[#7A8FA9]">{c.startTime}</dt>
          <dd className="text-[#DCE8F5] font-semibold tabular-nums mt-0.5">{formatEventTime(ev.beginTs, lang)}</dd>
        </div>
        <div>
          <dt className="text-[#7A8FA9]">{c.endTime}</dt>
          <dd className="text-[#DCE8F5] font-semibold tabular-nums mt-0.5">{formatEventTime(ev.endTs, lang)}</dd>
        </div>
      </dl>

      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="text-[#8195B0] inline-flex items-center gap-1">
          <Clock className="w-3.5 h-3.5 text-[#55C8D9]" />
          {c.startsIn}
        </span>
        <span className="font-bold text-[#9AE6F2] tabular-nums">{formatTimeRemaining(ev.beginTs, ev.endTs, lang)}</span>
      </div>

      <div className="pt-2.5 border-t border-white/[0.06] space-y-1">
        <p className="text-[10px] font-bold uppercase tracking-wider text-[#D6AE63]">{c.preparationTips}</p>
        {getTipsForEvent(ev.name, lang).map((tip, i) => (
          <p key={i} className="text-[11.5px] leading-5 text-[#B6C5D8]">
            • {tip.text}
          </p>
        ))}
      </div>
    </ArcticCard>
  );
}
