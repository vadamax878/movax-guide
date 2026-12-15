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
  { to: '/heroes', ar: 'قائمة الأبطال', en: 'Heroes', icon: '🦸' },
  { to: '/generations', ar: 'الأجيال 1–19', en: 'Generations 1–19', icon: '🏰' },
  { to: '/events', ar: 'الفعاليات', en: 'Events', icon: '🎯' },
  { to: '/sections/svs', ar: 'حرب الولايات SVS', en: 'SVS Wars', icon: '🏆' },
  { to: '/sections/formations', ar: 'التشكيلات والحشود', en: 'Formations', icon: '⚔️' },
  { to: '/sections/guides', ar: 'الأدلة والنصائح', en: 'Guides & Tips', icon: '📚' },
];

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
  const mainSections = NAV_GROUPS.filter((g) => g.key !== 'home');

  return (
    <Layout>
      {/* Welcome */}
      <section className="text-center py-8 md:py-14">
        <p className="font-heading font-bold text-4xl md:text-6xl tracking-tight text-white">
          <span className="text-[#7FB0BE]">MOVAX</span> GUIDE
        </p>
        <h1 className="mt-3 text-lg md:text-2xl text-[#B9C4D1] font-arabic">{t('welcomeSub')}</h1>
        <p className="mt-3 max-w-xl mx-auto text-sm md:text-base leading-7 text-[#929EAD] font-arabic">{t('welcomeText')}</p>

        <div className="mt-6 flex flex-wrap justify-center gap-2 text-xs md:text-sm">
          <span className="px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-[#B9C4D1]">{HEROES.length} {t('heroesCount')}</span>
          <span className="px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-[#B9C4D1]">{EVENTS.length} {t('eventsCount')}</span>
          <span className="px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-[#B9C4D1]">{GENERATIONS.length} {t('gensCount')}</span>
          {petCount != null && <span className="px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-[#B9C4D1]">{petCount} {ar ? 'حيوانًا' : 'pets'}</span>}
        </div>
      </section>

      {/* Quick access */}
      <section className="mb-10">
        <h2 className="font-heading font-bold text-lg text-white mb-4">{t('quickAccess')}</h2>
        <div className="flex flex-wrap gap-2">
          {SHORTCUTS.map((s) => (
            <Link key={s.to + s.ar} to={s.to} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#101722] border border-white/5 hover:border-[#7FB0BE]/50 text-sm text-[#B9C4D1] hover:text-white transition-colors">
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
            <Link key={g.key} to={g.to} className="bg-[#101722] border border-white/5 rounded-2xl p-4 md:p-5 hover:border-[#7FB0BE]/40 transition-colors group">
              <span className="text-2xl md:text-3xl" aria-hidden>{g.icon}</span>
              <p className="mt-3 font-bold text-white group-hover:text-[#9CC7D2] text-sm md:text-base">{t(g.labelKey)}</p>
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
              <Link key={h.slug} to={`/heroes/${h.slug}`} className="flex items-center justify-between gap-3 bg-[#101722] border border-white/5 rounded-xl px-4 py-2.5 hover:border-[#7FB0BE]/40">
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
              <Link key={e.slug} to={`/events/${e.slug}`} className="flex items-center justify-between gap-3 bg-[#101722] border border-white/5 rounded-xl px-4 py-2.5 hover:border-[#7FB0BE]/40">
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
