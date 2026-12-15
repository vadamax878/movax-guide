import { Link } from 'react-router-dom';
import { useMemo, useRef, useState, useEffect } from 'react';
import { HEROES } from '../../data/heroes';
import { EVENTS } from '../../data/events';
import { GENERATIONS } from '../../data/generations';
import { useLang } from '../../i18n';

// sections.ts (422 items, 290 research, …) is loaded lazily on first search
// focus so it stays out of the initial bundle. Type-only import = no runtime cost.
type SectionsModule = typeof import('../../data/sections');

const COMMUNITY_SLOT_AR: Record<string, string> = {
  Cap: 'قبعة', Watch: 'ساعة يد', Coat: 'معطف', Pants: 'سروال', Ring: 'خاتم', Weapon: 'سلاح',
  Goggles: 'نظارات', Gloves: 'قفازات', Belt: 'حزام', Boots: 'حذاء',
};

const SECTION_TOPICS: Array<{ to: string; ar: string; en: string }> = [
  { to: '/sections/hero-skills', ar: 'مهارات الأبطال', en: 'Hero Skills' },
  { to: '/sections/hero-stats', ar: 'إحصائيات الأبطال', en: 'Hero Stats' },
  { to: '/sections/hero-uses', ar: 'استخدامات الأبطال', en: 'Hero Uses' },
  { to: '/sections/formations', ar: 'التشكيلات والحشود', en: 'Formations & Rallies' },
  { to: '/sections/events-alliance', ar: 'فعاليات التحالف', en: 'Alliance Events' },
  { to: '/sections/events-solo', ar: 'الفعاليات الفردية', en: 'Solo Events' },
  { to: '/sections/events-seasonal', ar: 'فعاليات المواسم والعطلات', en: 'Seasonal & Holiday Events' },
  { to: '/sections/events-svs', ar: 'فعاليات SVS', en: 'SVS Events' },
  { to: '/sections/events-tips', ar: 'شرح الفعاليات والنصائح', en: 'Event Guides & Tips' },
  { to: '/sections/pets', ar: 'الحيوانات الأليفة — المهارات والتطوير', en: 'Pets — Skills & Growth' },
  { to: '/sections/pets-guide', ar: 'أفضل استخدامات الحيوانات الأليفة', en: 'Best Pet Uses' },
  { to: '/sections/buildings', ar: 'المباني ومتطلبات التطوير', en: 'Buildings & Requirements' },
  { to: '/sections/research', ar: 'الأبحاث والتقنيات', en: 'Research & Technologies' },
  { to: '/sections/troops', ar: 'الجيش — الأنواع والمستويات', en: 'Army — Types & Levels' },
  { to: '/sections/chief', ar: 'الحاكم والعتاد والتمائم', en: 'Chief, Gear & Charms' },
  { to: '/sections/experts', ar: 'الخبراء', en: 'Experts' },
  { to: '/sections/resources', ar: 'الموارد والعملات والعناصر', en: 'Resources, Currencies & Items' },
  { to: '/sections/svs', ar: 'حرب الولايات SVS', en: 'SVS — State vs State' },
  { to: '/sections/guides', ar: 'الأدلة والنصائح الشائعة', en: 'Guides & Common Tips' },
  { to: '/state-4701', ar: 'مركز المقاطعة 4701', en: 'State 4701 Center' },
  { to: '/calculator', ar: 'حاسبة التطوير', en: 'Upgrade Calculator' },
  { to: '/calculator', ar: 'حاسبة المباني والأبحاث والكريستال', en: 'Building, Research & Crystal Calculator' },
];

interface TopbarProps {
  collapsed: boolean;
  onToggleSidebar: () => void;
  onOpenMobile: () => void;
}

export default function Topbar({ collapsed, onToggleSidebar, onOpenMobile }: TopbarProps) {
  const { lang, setLang, t } = useLang();
  const [query, setQuery] = useState('');
  const [searchFocus, setSearchFocus] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [libData, setLibData] = useState<SectionsModule | null>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  const settingsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) setSearchFocus(false);
      if (settingsRef.current && !settingsRef.current.contains(e.target as Node)) setSettingsOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('ar');
    if (!q) return [];
    type R = { to: string; title: string; sub: string; section: string };
    const heroes = HEROES.filter((h) => h.name.toLocaleLowerCase('ar').includes(q) || h.nameAr.toLocaleLowerCase('ar').includes(q))
      .slice(0, 5).map((h): R => ({ to: `/heroes/${h.slug}`, title: lang === 'ar' ? h.nameAr : h.name, sub: h.name, section: t('heroes') }));
    const events = EVENTS.filter((e) => e.name.toLocaleLowerCase('ar').includes(q) || e.nameAr.toLocaleLowerCase('ar').includes(q) || e.descriptionAr.toLocaleLowerCase('ar').includes(q))
      .slice(0, 5).map((e): R => ({ to: `/events/${e.slug}`, title: lang === 'ar' ? e.nameAr : e.name, sub: e.name, section: t('events') }));
    const gens = GENERATIONS.filter((g) => String(g.number) === q || g.topHeroName.toLocaleLowerCase('ar').includes(q) || g.topHeroNameAr.toLocaleLowerCase('ar').includes(q))
      .slice(0, 3).map((g): R => ({ to: `/generations/${g.number}`, title: `${t('generations')} ${g.number}`, sub: g.topHeroName, section: t('generations') }));
    const matchLib = (name: string, arName?: string | null) =>
      name.toLocaleLowerCase('ar').includes(q) || (arName ?? '').toLocaleLowerCase('ar').includes(q);
    const sec = (items: ReadonlyArray<{ name: string; arName?: string | null }>, to: string, section: string, limit = 2) =>
      items.filter((i) => matchLib(i.name, i.arName)).slice(0, limit)
        .map((i): R => ({ to, title: lang === 'ar' ? (i.arName ?? i.name) : i.name, sub: i.name, section }));
    const slots = libData ? [...libData.CHIEF_GEAR_SLOTS, ...libData.CHARM_SLOTS, ...libData.HERO_GEAR_SLOTS]
      .filter((s) => matchLib(s.name, COMMUNITY_SLOT_AR[s.name]))
      .slice(0, 3)
      .map((s): R => ({ to: '/sections/chief', title: lang === 'ar' ? (COMMUNITY_SLOT_AR[s.name] ?? s.name) : s.name, sub: s.name, section: t('chief') })) : [];
    const topics: R[] = SECTION_TOPICS
      .filter((s) => matchLib(s.en, s.ar))
      .slice(0, 3)
      .map((s) => ({ to: s.to, title: lang === 'ar' ? s.ar : s.en, sub: s.en !== s.ar ? s.en : '', section: lang === 'ar' ? 'أقسام الموسوعة' : 'Encyclopedia sections' }));
    const sections: R[] = libData ? [
      ...sec(libData.PETS_LIB, '/sections/pets', t('pets')),
      ...sec(libData.BUILDINGS_LIB, '/sections/buildings', lang === 'ar' ? 'المباني' : 'Buildings'),
      ...sec(libData.EXPERTS_LIB, '/sections/experts', lang === 'ar' ? 'الخبراء' : 'Experts'),
      ...sec(libData.ITEMS_LIB, '/sections/resources', t('resources')),
      ...sec(libData.RESEARCH_LIB, '/sections/research', lang === 'ar' ? 'الأبحاث' : 'Research'),
      ...sec(libData.TROOPS_LIB, '/sections/troops', t('army')),
      ...slots,
    ] : [];
    return [...heroes, ...events, ...gens, ...topics, ...sections];
  }, [query, lang, t, libData]);

  return (
    <header className="sticky top-0 z-40 h-16 bg-[#080B12]/90 backdrop-blur-md border-b border-white/5">
      <div className="h-full px-4 md:px-6 flex items-center gap-3">
        <button type="button" onClick={onToggleSidebar} aria-label={collapsed ? t('expandSidebar') : t('collapseSidebar')}
          className="hidden md:inline-flex p-2 rounded-lg text-[#B9C4D1] hover:bg-white/5 hover:text-white">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
        <button type="button" onClick={onOpenMobile} aria-label={t('openMenu')}
          className="md:hidden p-2 rounded-lg text-[#B9C4D1] hover:bg-white/5 hover:text-white">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M4 6h16M4 12h16m-7 6h7" />
          </svg>
        </button>

        {/* Global search */}
        <div ref={searchRef} className="relative flex-1 max-w-xl">
          <svg className="w-4 h-4 absolute top-1/2 -translate-y-1/2 start-3 text-[#929EAD] pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => {
              setSearchFocus(true);
              if (!libData) void import('../../data/sections').then(setLibData).catch(() => undefined);
            }}
            placeholder={t('searchPlaceholder')}
            aria-label={t('searchPlaceholder')}
            className="w-full ps-9 pe-3 py-2 bg-[#101722] border border-white/10 rounded-xl text-sm text-white placeholder:text-[#68788c] focus:outline-none focus:border-[#D6AE63]/70"
          />
          {searchFocus && query.trim() && (
            <div className="absolute top-full mt-2 inset-x-0 bg-[#101722] border border-white/10 rounded-xl shadow-2xl overflow-hidden max-h-80 overflow-y-auto z-50">
              {results.length ? results.map((r) => (
                <Link key={r.to + r.title} to={r.to} onClick={() => { setSearchFocus(false); setQuery(''); }}
                  className="flex items-center justify-between gap-3 px-4 py-2.5 hover:bg-white/5 border-b border-white/5 last:border-0">
                  <span className="min-w-0">
                    <span className="block text-sm text-white truncate">{r.title}</span>
                    <span className="block text-[10px] text-[#7FB0BE]">{r.section}</span>
                  </span>
                  <span className="text-[11px] text-[#929EAD] shrink-0" dir="ltr">{r.sub}</span>
                </Link>
              )) : <p className="px-4 py-3 text-sm text-[#929EAD]">{t('noResults')}</p>}
            </div>
          )}
        </div>

        <div className="ms-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
            className="px-3 py-1.5 rounded-lg border border-white/10 text-sm text-[#B9C4D1] hover:text-white hover:border-[#D6AE63]/60"
            aria-label={t('language')}
          >
            {lang === 'ar' ? 'EN' : 'العربية'}
          </button>

          <div ref={settingsRef} className="relative">
            <button
              type="button"
              onClick={() => setSettingsOpen(!settingsOpen)}
              aria-label={t('settings')} aria-expanded={settingsOpen}
              className="p-2 rounded-lg text-[#B9C4D1] hover:bg-white/5 hover:text-white"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.6}
                  d="M10.3 4.3a1.7 1.7 0 013.4 0 1.7 1.7 0 002.1 1.2 1.7 1.7 0 012.9 1.7 1.7 1.7 0 002.4.7 1.7 1.7 0 011.7 2.9 1.7 1.7 0 001.2 2.1 1.7 1.7 0 010 3.4 1.7 1.7 0 00-1.2 2.1 1.7 1.7 0 01-1.7 2.9 1.7 1.7 0 00-2.4.7 1.7 1.7 0 01-2.9 1.7 1.7 1.7 0 00-2.1 1.2 1.7 1.7 0 01-3.4 0 1.7 1.7 0 00-2.1-1.2 1.7 1.7 0 01-2.9-1.7 1.7 1.7 0 00-2.4-.7 1.7 1.7 0 01-1.7-2.9 1.7 1.7 0 00-1.2-2.1 1.7 1.7 0 010-3.4 1.7 1.7 0 001.2-2.1 1.7 1.7 0 011.7-2.9 1.7 1.7 0 002.4-.7 1.7 1.7 0 012.9-1.7z" />
                <circle cx="12" cy="12" r="3" strokeWidth={1.6} />
              </svg>
            </button>
            {settingsOpen && (
              <div className="absolute end-0 top-full mt-2 w-60 bg-[#101722] border border-white/10 rounded-xl shadow-2xl p-3 z-50 space-y-2">
                <p className="text-xs font-bold text-[#929EAD]">{t('settings')}</p>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm text-white">{t('language')}</span>
                  <span className="flex gap-1">
                    <button type="button" onClick={() => setLang('ar')} className={`px-2 py-1 rounded-md text-xs ${lang === 'ar' ? 'bg-[#7FB0BE] text-[#08111a] font-bold' : 'border border-white/15 text-[#B9C4D1]'}`}>العربية</button>
                    <button type="button" onClick={() => setLang('en')} className={`px-2 py-1 rounded-md text-xs ${lang === 'en' ? 'bg-[#7FB0BE] text-[#08111a] font-bold' : 'border border-white/15 text-[#B9C4D1]'}`}>EN</button>
                  </span>
                </div>
                <button type="button" onClick={onToggleSidebar} className="hidden md:block w-full text-start text-sm text-[#B9C4D1] hover:text-white py-1">
                  {collapsed ? t('expandSidebar') : t('collapseSidebar')}
                </button>
                <Link to="/about-ratings" onClick={() => setSettingsOpen(false)} className="block text-sm text-[#B9C4D1] hover:text-white py-1">{t('ratings')}</Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
