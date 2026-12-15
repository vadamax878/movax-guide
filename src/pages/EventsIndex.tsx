import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { EVENTS } from '../data/events';
import Layout from '../components/layout/Layout';
import GameImage from '../components/ui/GameImage';
import { EVENT_IMAGES, EVENT_CATEGORIES } from '../data/imageMap';
import { useLang } from '../i18n';

const CATS = [
  { key: 'all', ar: 'الكل', en: 'All' },
  { key: 'alliance', ar: 'تحالف', en: 'Alliance' },
  { key: 'solo', ar: 'فردية', en: 'Solo' },
  { key: 'holiday', ar: 'عطلة / موسم', en: 'Holiday / Seasonal' },
  { key: 'rookie', ar: 'مبتدئين', en: 'Rookie' },
] as const;

export default function EventsIndex() {
  const { lang } = useLang();
  const ar = lang === 'ar';
  const [search, setSearch] = useState('');
  const [cat, setCat] = useState<string>('all');

  const filtered = useMemo(() => {
    const q = search.trim().toLocaleLowerCase('ar');
    return EVENTS.filter((e) => {
      if (cat !== 'all') {
        const libCat = EVENT_CATEGORIES[e.slug];
        if (libCat !== cat) return false;
      }
      if (!q) return true;
      return (
        e.name.toLocaleLowerCase('ar').includes(q) ||
        e.nameAr.toLocaleLowerCase('ar').includes(q) ||
        e.descriptionAr.toLocaleLowerCase('ar').includes(q) ||
        e.description.toLocaleLowerCase('ar').includes(q)
      );
    });
  }, [search, cat]);

  return (
    <Layout>
      <nav className="container mx-auto px-4 md:px-8 mb-6 flex items-center gap-1 text-white/40 text-xs sm:text-sm font-arabic">
          <Link to="/" className="hover:text-white transition-colors">{ar ? 'الرئيسية' : 'Home'}</Link>
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 19l-7-7 7-7" />
          </svg>
          <span className="text-amber-500 font-medium">{ar ? 'الفعاليات' : 'Events'}</span>
        </nav>

        <div className="mb-8">
          <h1 className="font-heading font-bold text-3xl md:text-4xl gold-text mb-2 tracking-tight">
            {ar ? 'الفعاليات والأحداث' : 'Events'}
          </h1>
          <p className="text-white/50 text-sm font-arabic">
            {ar
              ? 'شرح كل فعالية في لعبة Whiteout Survival، مع مكافآتها واستراتيجيات اللعب المثلى. صفِّ حسب التصنيف أو ابحث بالاسم.'
              : 'Every event in Whiteout Survival explained, with rewards and best strategies. Filter by category or search by name.'}
          </p>
        </div>

        <div className="glass-3d p-6 rounded-[24px] mb-8 space-y-4">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={ar ? 'ابحث باسم الفعالية (عربي أو إنجليزي)…' : 'Search event name (Arabic or English)…'}
            aria-label={ar ? 'بحث في الفعاليات' : 'Search events'}
            className="w-full md:max-w-md px-4 py-2.5 rounded-xl bg-black/40 border border-white/10 text-white text-sm focus:outline-none focus:border-amber-500"
          />
          <div className="flex flex-wrap gap-2">
            {CATS.map((c) => (
              <button
                key={c.key}
                type="button"
                onClick={() => setCat(c.key)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all ${cat === c.key ? 'gold-bg text-black' : 'border border-white/10 bg-white/5 text-white/60 hover:text-white hover:border-white/30'}`}
              >
                {ar ? c.ar : c.en}
              </button>
            ))}
          </div>
          <p className="text-[11px] text-white/40">{ar ? `${filtered.length} من ${EVENTS.length} فعالية` : `${filtered.length} of ${EVENTS.length} events`}</p>
        </div>

        {filtered.length === 0 ? (
          <div className="glass-3d p-16 rounded-[24px] text-center border border-white/5">
            <p className="text-white/50 text-lg font-arabic">{ar ? 'لا توجد نتائج تطابق البحث أو التصنيف المختار.' : 'No results match the search or selected category.'}</p>
          </div>
        ) : (
        <div className="space-y-5 md:space-y-8">
          {filtered.map((event) => {
            const libCat = EVENT_CATEGORIES[event.slug];
            const catLabel = libCat ? (CATS.find((c) => c.key === libCat) ? (ar ? CATS.find((c) => c.key === libCat)!.ar : CATS.find((c) => c.key === libCat)!.en) : libCat) : null;
            return (
            <Link
              key={event.id}
              to={`/events/${event.slug}`}
              className="glass-3d p-6 md:p-10 rounded-[24px] border border-white/5 group hover:border-amber-500/30 transition-all block"
            >
              <GameImage src={EVENT_IMAGES[event.slug]} alt={event.name} className="w-full h-40 md:h-52 object-cover rounded-2xl mb-4" />
              <div className="flex items-start justify-between mb-3 gap-3">
                <h2 className="font-heading font-bold text-xl md:text-2xl text-white group-hover:text-amber-400 transition-colors">
                  {ar ? event.nameAr : event.name}
                  <span className="block text-xs font-normal text-white/40 mt-0.5" dir="ltr">{ar ? event.name : event.nameAr}</span>
                </h2>
                <span className="flex flex-wrap gap-1.5 shrink-0">
                  {catLabel && <span className="text-xs font-bold text-[#9CC7D2] bg-white/5 border border-white/10 px-2 py-1 rounded">{catLabel}</span>}
                  <span className="text-xs font-bold text-amber-400 bg-amber-500/10 px-2 py-1 rounded">{ar ? 'فعالية' : 'Event'}</span>
                </span>
              </div>
              <p className="text-white/60 text-sm font-arabic leading-relaxed mb-4 line-clamp-3">
                {ar ? event.descriptionAr : event.description}
              </p>
              <div className="flex flex-wrap gap-2 mb-4">
                {(ar ? event.rewardsAr : event.rewards).map((r: string, i: number) => (
                  <span key={i} className="px-3 py-1 rounded bg-white/5 text-white/70 border border-white/10 text-xs sm:text-sm">
                    {r}
                  </span>
                ))}
              </div>
            </Link>
            );
          })}
        </div>
        )}
      </Layout>
  );
}
