import { Link } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import { NAV_GROUPS } from '../components/layout/Sidebar';
import { HEROES } from '../data/heroes';
import { EVENTS } from '../data/events';
import { GENERATIONS } from '../data/generations';
import GameImage from '../components/ui/GameImage';
import { EVENT_IMAGES } from '../data/imageMap';
import { useEffect, useState } from 'react';
import { useLang } from '../i18n';

const SHORTCUTS = [
  { to: '/calculator', ar: 'حاسبة التطوير', en: 'Upgrade Calculator', icon: '🧮' },
  { to: '/heroes', ar: 'قائمة الأبطال', en: 'Heroes', icon: '🦸' },
  { to: '/generations', ar: 'الأجيال 1–19', en: 'Generations 1–19', icon: '🏰' },
  { to: '/events', ar: 'الفعاليات', en: 'Events', icon: '🎯' },
  { to: '/sections/svs', ar: 'حرب الولايات SVS', en: 'SVS Wars', icon: '🏆' },
  { to: '/sections/formations', ar: 'التشكيلات والحشود', en: 'Formations', icon: '⚔️' },
  { to: '/sections/guides', ar: 'الأدلة والنصائح', en: 'Guides & Tips', icon: '📚' },
];

const linkCls =
  'lift-card block bg-[#101722] border border-white/5 hover:border-[#D6AE63]/35 rounded-2xl transition-colors';

export default function Home() {
  const { lang, t } = useLang();
  const ar = lang === 'ar';
  // Pet count only — load the big sections dataset lazily, off the initial bundle.
  const [petCount, setPetCount] = useState<number | null>(null);
  useEffect(() => {
    let alive = true;
    void import('../data/sections').then((m) => { if (alive) setPetCount(m.PETS_LIB.length); }).catch(() => undefined);
    return () => { alive = false; };
  }, []);
  const latestHeroes = [...HEROES].sort((a, b) => b.generation - a.generation).slice(0, 6);
  const latestEvents = [...EVENTS].sort((a, b) => Math.max(...b.relatedGenerations, 0) - Math.max(...a.relatedGenerations, 0)).slice(0, 6);
  // State 4701 and the Calculator get their own featured cards below — exclude them from the generic grid.
  const mainSections = NAV_GROUPS.filter((g) => g.key !== 'home' && g.key !== 'state4701' && g.key !== 'calculator');

  const stats = [
    { value: HEROES.length, label: t('heroesCount') },
    { value: EVENTS.length, label: t('eventsCount') },
    { value: GENERATIONS.length, label: t('gensCount') },
    ...(petCount != null ? [{ value: petCount, label: ar ? 'حيوانًا' : 'pets' }] : []),
  ];

  return (
    <Layout>
      {/* Welcome */}
      <section className="gold-frame relative overflow-hidden rounded-[28px] px-6 py-10 md:py-14 text-center mb-8 md:mb-10">
        <div
          className="absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-64 rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(ellipse, rgba(214,174,99,.14) 0%, rgba(214,174,99,0) 65%)' }}
          aria-hidden
        />
        <div className="relative">
          <p className="font-heading font-bold text-4xl md:text-6xl tracking-tight text-white">
            <span className="gold-premium-text">MOVAX</span> GUIDE
          </p>
          <h1 className="mt-3 text-lg md:text-2xl text-[#B9C4D1]">{t('welcomeSub')}</h1>
          <p className="mt-3 max-w-xl mx-auto text-sm md:text-base leading-7 text-[#929EAD] font-arabic">{t('welcomeText')}</p>

          <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-3xl mx-auto">
            {stats.map((s) => (
              <div key={s.label} className="bg-[#101722]/80 border border-white/5 rounded-2xl px-4 py-4">
                <div className="mx-auto mb-2 h-0.5 w-8 rounded-full bg-[#D6AE63]/60" aria-hidden />
                <p className="text-2xl md:text-[28px] font-heading font-bold text-[#EAD9A8] leading-none">{s.value}</p>
                <p className="mt-1.5 text-xs text-[#929EAD]">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* State 4701 featured center */}
      <Link
        to="/state-4701"
        className="gold-frame lift-card group block rounded-[24px] p-6 md:p-8 mb-10 md:mb-14"
        aria-label={ar ? 'مركز المقاطعة 4701 — إعداد وتطوير: خالد ابن الوليد' : 'State 4701 Center — Developed by: Khaled Ibn Al-Waleed'}
      >
        <div className="flex flex-col md:flex-row items-center gap-5 md:gap-7 text-center md:text-start">
          <div className="shrink-0 w-16 h-16 md:w-20 md:h-20 rounded-2xl bg-[#D6AE63]/10 border border-[#D6AE63]/35 shadow-[0_0_28px_-6px_rgba(214,174,99,.35)] flex items-center justify-center text-3xl md:text-4xl" aria-hidden>
            🏰
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="font-heading font-bold text-2xl md:text-3xl text-white group-hover:text-[#EAD9A8] transition-colors">
              {ar ? 'مركز المقاطعة 4701' : 'State 4701 Center'}
            </h2>
            <p className="text-sm text-[#929EAD] mt-0.5" dir={ar ? 'ltr' : 'rtl'}>{ar ? 'State 4701 Center' : 'مركز المقاطعة 4701'}</p>
            <p className="mt-3 text-sm md:text-[15px] leading-7 text-[#B9C4D1]">
              {ar ? 'مركز معلومات ومتابعة المقاطعة 4701.' : 'Information and tracking center for State 4701.'}
            </p>
            <p className="mt-3 font-bold text-[#EAD9A8] text-base md:text-lg">إعداد وتطوير: خالد ابن الوليد</p>
            <p className="text-sm text-[#D6AE63]/85 font-medium" dir="ltr">Developed by: Khaled Ibn Al-Waleed</p>
          </div>
          <span className="shrink-0 inline-flex items-center gap-2 rounded-full bg-gradient-to-l from-[#B8934A] to-[#D6AE63] text-black font-bold text-sm px-6 py-3 shadow-[0_10px_24px_-8px_rgba(214,174,99,.5)] group-hover:scale-[1.03] transition-transform">
            {ar ? 'دخول المركز' : 'Enter Center'}
            <span aria-hidden>{ar ? '←' : '→'}</span>
          </span>
        </div>
      </Link>

      {/* Upgrade Calculator featured card */}
      <Link
        to="/calculator"
        className="gold-frame lift-card group block rounded-[24px] p-6 md:p-8 mb-10 md:mb-14"
        aria-label={ar ? 'حاسبة التطوير — تكاليف المباني والأبحاث والجنود والكريستال' : 'Upgrade Calculator — building, research, troop and crystal costs'}
      >
        <div className="flex flex-col md:flex-row items-center gap-5 md:gap-7 text-center md:text-start">
          <div className="shrink-0 w-16 h-16 md:w-20 md:h-20 rounded-2xl bg-[#D6AE63]/10 border border-[#D6AE63]/35 shadow-[0_0_28px_-6px_rgba(214,174,99,.35)] flex items-center justify-center text-3xl md:text-4xl" aria-hidden>
            🧮
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="font-heading font-bold text-2xl md:text-3xl text-white group-hover:text-[#EAD9A8] transition-colors">
              {ar ? 'حاسبة التطوير' : 'Upgrade Calculator'}
            </h2>
            <p className="text-sm text-[#929EAD] mt-0.5" dir={ar ? 'ltr' : 'rtl'}>{ar ? 'Upgrade Calculator' : 'حاسبة التطوير'}</p>
            <p className="mt-3 text-sm md:text-[15px] leading-7 text-[#B9C4D1]">
              {ar
                ? 'احسب تكاليف ووقت المباني والأبحاث وتدريب الجنود والكريستال، وخطّط لعدة ترقيات في خطة واحدة مع مخزونك وعجزك.'
                : 'Calculate building, research, troop-training and crystal costs and times; plan several upgrades in one plan against your stockpile and deficit.'}
            </p>
          </div>
          <span className="shrink-0 inline-flex items-center gap-2 rounded-full bg-gradient-to-l from-[#B8934A] to-[#D6AE63] text-black font-bold text-sm px-6 py-3 shadow-[0_10px_24px_-8px_rgba(214,174,99,.5)] group-hover:scale-[1.03] transition-transform">
            {ar ? 'فتح الحاسبة' : 'Open Calculator'}
            <span aria-hidden>{ar ? '←' : '→'}</span>
          </span>
        </div>
      </Link>

      {/* Quick access */}
      <section className="mb-10">
        <h2 className="font-heading font-bold text-lg text-white mb-4">{t('quickAccess')}</h2>
        <div className="flex flex-wrap gap-2">
          {SHORTCUTS.map((s) => (
            <Link key={s.to + s.ar} to={s.to} className="lift-card inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#101722] border border-white/5 hover:border-[#D6AE63]/40 text-sm text-[#B9C4D1] hover:text-white transition-colors">
              <span aria-hidden>{s.icon}</span>{ar ? s.ar : s.en}
            </Link>
          ))}
        </div>
      </section>

      {/* Main sections */}
      <section className="mb-12">
        <h2 className="font-heading font-bold text-lg text-white mb-4">{t('sections')}</h2>
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3 md:gap-4">
          {mainSections.map((g) => (
            <Link key={g.key} to={g.to} className={`${linkCls} p-4 md:p-5 group`}>
              <span className="text-2xl md:text-3xl" aria-hidden>{g.icon}</span>
              <p className="mt-3 font-bold text-white group-hover:text-[#EAD9A8] transition-colors text-sm md:text-base">{t(g.labelKey)}</p>
              <p className="mt-1 text-[11px] text-[#68788c]">{g.subs.length ? `${g.subs.length} ${ar ? 'أقسام فرعية' : 'subsections'}` : ''}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Latest content */}
      <section className="grid md:grid-cols-2 gap-6">
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-heading font-bold text-lg text-white">{ar ? 'أحدث الأبطال' : 'Latest heroes'}</h2>
            <Link to="/heroes" className="text-xs text-[#7FB0BE] hover:underline">{t('viewAll')}</Link>
          </div>
          <div className="space-y-2">
            {latestHeroes.map((h) => (
              <Link key={h.slug} to={`/heroes/${h.slug}`} className="lift-card flex items-center justify-between gap-3 bg-[#101722] border border-white/5 hover:border-[#D6AE63]/35 rounded-xl px-4 py-2.5 transition-colors">
                <span className="text-sm text-white">{ar ? h.nameAr : h.name}</span>
                <span className="text-[11px] text-[#929EAD]">{ar ? `الجيل ${h.generation}` : `Gen ${h.generation}`} · <span dir="ltr">{h.name}</span></span>
              </Link>
            ))}
          </div>
        </div>
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-heading font-bold text-lg text-white">{ar ? 'أحدث الفعاليات' : 'Latest events'}</h2>
            <Link to="/events" className="text-xs text-[#7FB0BE] hover:underline">{t('viewAll')}</Link>
          </div>
          <div className="space-y-2">
            {latestEvents.map((e) => (
              <Link key={e.slug} to={`/events/${e.slug}`} className="lift-card flex items-center justify-between gap-3 bg-[#101722] border border-white/5 hover:border-[#D6AE63]/35 rounded-xl px-4 py-2.5 transition-colors">
                <span className="flex items-center gap-2.5 min-w-0"><GameImage src={EVENT_IMAGES[e.slug]} alt="" className="w-16 h-10 shrink-0 rounded-md object-cover" /><span className="text-sm text-white truncate">{ar ? e.nameAr : e.name}</span></span>
                <span className="text-[11px] text-[#929EAD]" dir="ltr">{e.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </Layout>
  );
}
