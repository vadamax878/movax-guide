// MOVAX GUIDE — Daily Event Assistant.
// Free, local-only daily assistant. Shows today's events, tasks, suitable
// activities, SVS alerts, and a shareable alliance summary. No API dependency.

import { useCallback, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { EVENTS } from '../data/events';
import { EVENT_IMAGES } from '../data/imageMap';
import GameImage from '../components/ui/GameImage';
import { useLang } from '../i18n';
import Layout from '../components/layout/Layout';

const DAILY_STORAGE_KEY = 'movax-daily-assistant';

interface DailyTask {
  id: string;
  text: string;
  textAr: string;
  category: 'event' | 'resource' | 'combat' | 'development';
  done: boolean;
}

const DEFAULT_TASKS: DailyTask[] = [
  { id: 'collect-free', text: 'Collect free rewards', textAr: 'اجمع المكافآت المجانية', category: 'event', done: false },
  { id: 'use-energy', text: 'Use chief stamina before cap', textAr: 'استخدم طاقة الحاكم قبل الوصول للحد الأقصى', category: 'development', done: false },
  { id: 'clear-clinic', text: 'Heal wounded troops', textAr: 'عالج الجنود الجرحى', category: 'combat', done: false },
  { id: 'gather-resources', text: 'Gather from map tiles', textAr: 'اجمع الموارد من بلاطات الخريطة', category: 'resource', done: false },
  { id: 'join-rally', text: 'Join alliance rallies', textAr: 'انضم لحشود التحالف', category: 'event', done: false },
  { id: 'save-speedups', text: 'Save speedups for SVS', textAr: 'وفر التسريعات لـ SVS', category: 'development', done: false },
];

export default function DailyAssistant() {
  const { lang, t } = useLang();
  const ar = lang === 'ar';

  const [tasks, setTasks] = useState<DailyTask[]>(() => {
    try {
      const raw = localStorage.getItem(DAILY_STORAGE_KEY);
      if (!raw) return DEFAULT_TASKS;
      const parsed = JSON.parse(raw) as DailyTask[];
      if (Array.isArray(parsed) && parsed.length) return parsed;
      return DEFAULT_TASKS;
    } catch {
      return DEFAULT_TASKS;
    }
  });
  const [showSummary, setShowSummary] = useState<boolean>(false);

  const today = useMemo(() => {
    const now = new Date();
    return now.toISOString().slice(0, 10);
  }, []);

  const todayEvents = useMemo(() => {
    return EVENTS.filter(e => e.relatedGenerations.includes(1));
  }, []);

  const suitableActivities = useMemo(() => {
    return [
      { id: 'bear', title: t('dontMiss'), titleAr: t('dontMiss'), text: 'Bear Trap rally — join with top damage heroes', textAr: 'حشد صيد الدببة — انضم بأفضل أبطال الضرر', category: 'combat' },
      { id: 'resources', title: t('resourcesToGather'), titleAr: t('resourcesToGather'), text: 'Gather meat, wood, coal, iron from high-level tiles', textAr: 'اجمع اللحوم والخشب والفحم والحديد من بلاطات عالية المستوى', category: 'resource' },
      { id: 'free', title: t('freeRewards'), titleAr: t('freeRewards'), text: 'Daily login rewards and free packs', textAr: 'مكافآت تسجيل الدخول اليومية والحزم المجانية', category: 'event' },
    ];
  }, []);

  const dontSpend = useMemo(() => [
    { id: 'gems', title: t('dontSpendNow'), titleAr: t('dontSpendNow'), text: 'Don\'t spend gems on regular Lucky Wheel spins', textAr: 'لا تنفق المertas على لفات العجلة العادية', category: 'development' },
    { id: 'speedups', title: t('saveForUpcoming'), titleAr: t('saveForUpcoming'), text: 'Save speedups for upcoming SVS day', textAr: 'وفر التسريعات ليوم SVS القادم', category: 'development' },
  ], []);

  const bestValue = useMemo(() => [
    { id: 'f2p', title: t('bestValueTasks'), titleAr: t('bestValueTasks'), text: 'Focus on free heroes: Molly, Jeronimo shards from events', textAr: 'ركّز على الأبطال المجانيين: مولي، شظايا جيرونيمو من الأحداث', category: 'event' },
  ], []);

  const saveTasks = useCallback(() => {
    try {
      localStorage.setItem(DAILY_STORAGE_KEY, JSON.stringify(tasks));
    } catch { /* ignore */ }
  }, [tasks]);

  const toggleTask = useCallback((id: string) => {
    setTasks(prev => {
      const next = prev.map(t => (t.id === id ? { ...t, done: !t.done } : t));
      saveTasks();
      return next;
    });
  }, [saveTasks]);

  const markAllComplete = useCallback(() => {
    setTasks(prev => {
      const next = prev.map(t => ({ ...t, done: true }));
      saveTasks();
      return next;
    });
  }, [saveTasks]);

  const resetTasks = useCallback(() => {
    setTasks(DEFAULT_TASKS);
    saveTasks();
  }, [saveTasks]);

  const doneCount = tasks.filter(t => t.done).length;
  const totalCount = tasks.length;

  const summary = useMemo(() => {
    const done = tasks.filter(t => t.done).map(t => ar ? t.textAr : t.text);
    const pending = tasks.filter(t => !t.done).map(t => ar ? t.textAr : t.text);
    const evList = todayEvents.slice(0, 5).map(e => ar ? e.nameAr : e.name).join(', ');
    return [
      `MOVAX GUIDE — ${ar ? 'ملخص اليوم' : 'Daily Summary'} (${today})`,
      '',
      ar ? 'الأحداث اليوم:' : "Today's events:",
      evList || ar ? 'لا أحداث مجدولة' : 'No events scheduled',
      '',
      ar ? 'المهام المكتملة:' : 'Completed tasks:',
      ...done.map(t => `✓ ${t}`),
      '',
      ar ? 'المهام المتبقية:' : 'Pending tasks:',
      ...pending.map(t => `○ ${t}`),
      '',
      ar ? 'لا تنسى:' : "Don't miss:",
      ...suitableActivities.map(a => `⚠ ${ar ? a.textAr : a.text}`),
      '',
      ar ? 'ما لا تُصَرفه الآن:' : "What not to spend now:",
      ...dontSpend.map(d => `✗ ${ar ? d.textAr : d.text}`),
      '',
      ar ? 'أفضل المهام للقيمة:' : 'Best value tasks:',
      ...bestValue.map(b => `★ ${ar ? b.textAr : b.text}`),
    ].join('\n');
  }, [tasks, todayEvents, suitableActivities, dontSpend, bestValue, today, ar]);

  const copySummary = useCallback(() => {
    navigator.clipboard.writeText(summary);
  }, [summary]);

  return (
    <Layout>
      <nav className="container mx-auto px-4 md:px-8 mb-6 flex items-center gap-1 text-white/40 text-xs sm:text-sm font-arabic">
        <Link to="/" className="hover:text-white transition-colors">{ar ? 'الرئيسية' : 'Home'}</Link>
        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 19l-7-7 7-7" />
        </svg>
        <span className="text-amber-500 font-medium">{t('dailyAssistant')}</span>
      </nav>

      <section className="mb-8">
        <h1 className="font-heading font-bold text-3xl md:text-4xl gold-text mb-2 tracking-tight">
          {t('dailyAssistant')}
        </h1>
        <p className="text-white/50 text-sm font-arabic">
          {ar
            ? 'مساعدك اليومي للفعاليات والمهام. حدد المهام كمنجزة، واحفظ التقدم، وانسخ الملخص للتحالف.'
            : 'Your daily assistant for events and tasks. Mark tasks complete, save progress, and copy the summary for your alliance.'}
        </p>
      </section>

      <div className="glass-3d p-6 md:p-8 rounded-[24px] mb-8 space-y-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-bold text-white text-lg">{t('todayEvents')}</h2>
            <p className="text-[#929EAD] text-xs font-arabic">{today}</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={markAllComplete}
              className="text-[10px] px-2 py-1 rounded bg-white/5 text-white/60 border border-white/10 hover:text-white hover:border-white/30"
            >
              {ar ? 'تحديد الكل مكتمل' : 'Mark All Complete'}
            </button>
            <button
              onClick={resetTasks}
              className="text-[10px] px-2 py-1 rounded bg-white/5 text-white/60 border border-white/10 hover:text-white hover:border-white/30"
            >
              {ar ? 'إعادة التعيين' : 'Reset'}
            </button>
          </div>
        </div>

        <div className="space-y-2">
          {todayEvents.map(ev => {
            const img = EVENT_IMAGES[ev.slug];
            return (
              <div key={ev.slug} className="flex items-center gap-3 bg-[#101722] border border-white/5 rounded-xl p-3">
                {img && <GameImage src={img} alt={ev.name} className="w-10 h-10 rounded-lg object-cover" />}
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-white text-sm">{ar ? ev.nameAr : ev.name}</div>
                  <div className="text-[10px] text-[#929EAD] font-arabic">{ev.descriptionAr || ev.description}</div>
                </div>
                <span className="text-[10px] text-[#D6AE63] font-bold">{ar ? 'حالي' : 'Active'}</span>
              </div>
            );
          })}
          {todayEvents.length === 0 && (
            <p className="text-[#929EAD] text-sm text-center py-4">{ar ? 'لا أحداث مجدولة اليوم' : 'No events scheduled today'}</p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <ActivityCard
            title={t('suitableActivities')}
            icon="⚠"
            items={suitableActivities.map(a => ({ text: ar ? a.textAr : a.text, category: a.category }))}
          />
          <ActivityCard
            title={t('dontSpendNow')}
            icon="✗"
            items={dontSpend.map(d => ({ text: ar ? d.textAr : d.text, category: d.category }))}
          />
          <ActivityCard
            title={t('bestValueTasks')}
            icon="★"
            items={bestValue.map(b => ({ text: ar ? b.textAr : b.text, category: b.category }))}
          />
        </div>

        <div className="bg-[#151F2D]/40 border border-white/5 rounded-xl p-4">
          <h2 className="font-bold text-white text-lg mb-3">{t('dailyTasks')}</h2>
          <div className="space-y-2">
            {tasks.map(task => (
              <div key={task.id} className="flex items-center justify-between gap-3 bg-[#101722] border border-white/5 rounded-lg p-3">
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={task.done}
                    onChange={() => toggleTask(task.id)}
                    className="rounded bg-[#101722] border-white/10 text-[#D6AE63] focus:ring-[#D6AE63]"
                  />
                  <span className={`text-sm ${task.done ? 'line-through text-[#68788c]' : 'text-white'}`}>
                    {ar ? task.textAr : task.text}
                  </span>
                </div>
                <span className={`text-[10px] ${task.category === 'event' ? 'text-blue-400' : task.category === 'resource' ? 'text-green-400' : task.category === 'combat' ? 'text-red-400' : 'text-purple-400'}`}>
                  {task.category}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-[#1A3B1A]/20 border border-[#4A7C4A]/30 rounded-xl p-4">
          <h2 className="font-bold text-[#4ADE80] text-lg mb-3">{t('dailySummary')}</h2>
          <div className="flex items-center justify-between gap-3 mb-3">
            <span className="text-[#4ADE80] font-bold">{doneCount}</span>
            <span className="text-[#929EAD] text-xs">/
            <span className="text-white">{totalCount}</span>
            </span>
            <div className="w-full bg-[#101722] h-1.5 rounded overflow-hidden">
              <div className="bg-[#4ADE80] h-full" style={{ width: `${(doneCount / totalCount) * 100}%` }} />
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={copySummary}
              className="flex-1 px-3 py-2 bg-[#D6AE63] text-black font-bold rounded-lg hover:bg-[#EAD9A8] transition-colors text-sm"
            >
              {t('copySummary')}
            </button>
            <button
              onClick={() => setShowSummary(!showSummary)}
              className="px-3 py-2 border border-white/10 bg-white/5 text-white/60 rounded-lg hover:text-white hover:border-white/30 transition-colors text-sm"
            >
              {showSummary ? 'إخفاء' : 'عرض'}
            </button>
          </div>
          {showSummary && (
            <div className="mt-3 p-3 bg-[#101722] border border-white/5 rounded-lg text-[10px] text-[#B9C4D1] font-arabic overflow-x-auto whitespace-pre">
              {summary}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}

interface ActivityCardProps {
  title: string;
  icon: string;
  items: Array<{ text: string; category: string }>;
}

function ActivityCard({ title, icon, items }: ActivityCardProps) {
  return (
    <div className="bg-[#101722] border border-white/5 rounded-xl p-4">
      <div className="text-[10px] font-bold text-[#929EAD] uppercase tracking-wider mb-2">
        {icon} {title}
      </div>
      <ul className="text-sm text-[#B9C4D1] space-y-1 font-arabic list-disc pl-4">
        {items.map((item, i) => (
          <li key={i}>{item.text}</li>
        ))}
      </ul>
    </div>
  );
}
